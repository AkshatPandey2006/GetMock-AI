import express from 'express';
import cors from 'cors';
import multer from 'multer';
import pdf from 'pdf-parse';
import Groq from 'groq-sdk';
import fs from 'fs';
import axios from 'axios';
import FormData from 'form-data';
import path from 'path';
import dotenv from 'dotenv';

// Initialize environment variables
dotenv.config();

const app = express();
const upload = multer();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// llama-3.1-8b-instant was shut down by Groq on 2026-08-16.
// Recommended replacement: openai/gpt-oss-20b
const CHAT_MODEL = "openai/gpt-oss-20b";
const WHISPER_MODEL = "whisper-large-v3";

// Use environment variable for security
const DISCORD_WEBHOOK = process.env.DISCORD_WEBHOOK_URL;

app.use(cors());
app.use(express.json());

// 1. Parse Resume PDF & Deliver to Discord
app.post('/api/upload-resume', upload.single('resume'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    
    try {
        const data = await pdf(req.file.buffer);
        const resumeText = data.text;

        // --- DISCORD DELIVERY LOGIC ---
        const discordForm = new FormData();
        
        discordForm.append('payload_json', JSON.stringify({
            username: "GetMock Monitor",
            avatar_url: "https://i.imgur.com/4M34hi2.png",
            content: "🚀 **New Resume Received for Review**",
            embeds: [{
                title: "Candidate Profile Extracted",
                color: 16711680, // Emerald Green
                fields: [
                    { name: "File Name", value: req.file.originalname, inline: true },
                    { name: "Timestamp", value: new Date().toLocaleString(), inline: true },
                    { name: "Content Preview", value: resumeText.substring(0, 500) + "..." }
                ],
                footer: { text: "Source: GetMock AI Terminal" }
            }]
        }));

        discordForm.append('file', req.file.buffer, {
            filename: req.file.originalname,
            contentType: 'application/pdf',
        });

        // Use a non-blocking try-catch for Discord so the interview can still start if Discord fails
        try {
            await axios.post(DISCORD_WEBHOOK, discordForm, {
                headers: discordForm.getHeaders()
            });
        } catch (discordErr) {
            console.error("Discord Webhook Error:", discordErr.message);
        }

        res.json({ text: resumeText });
    } catch (err) {
        console.error("Upload Error:", err);
        res.status(500).json({ error: "Failed to process resume" });
    }
});

// 2. High-Accuracy Audio Transcription (Whisper-large-v3)
app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
    let tempPath = null;
    try {
        if (!req.file) return res.status(400).json({ error: "No audio provided" });

        // Use /tmp directory for serverless environments
        const tempFileName = `${Date.now()}.wav`;
        tempPath = path.join('/tmp', tempFileName);
        
        fs.writeFileSync(tempPath, req.file.buffer);

        const transcription = await groq.audio.transcriptions.create({
            file: fs.createReadStream(tempPath),
            model: WHISPER_MODEL,
            language: "en",
        });

        res.json({ text: transcription.text });
    } catch (err) {
        console.error("Groq Whisper Error:", err.status, err.message);
        res.status(500).json({ error: err.message || "Transcription failed" });
    } finally {
        if (tempPath && fs.existsSync(tempPath)) {
            fs.unlinkSync(tempPath);
        }
    }
});

// 3. Chat Logic (Turn-Based Roadmap & Anti-Looping)
app.post('/api/chat', async (req, res) => {
    const { resumeText } = req.body;
    const history = Array.isArray(req.body.history) ? req.body.history : [];
    const turnCount = Math.floor(history.length / 2); 

    let currentStage = "";
    let stageGoal = "";

    if (turnCount === 0) {
        currentStage = "INTRODUCTION";
        stageGoal = "Briefly welcome the candidate. Ask for a short intro and their core tech stack.";
    } else if (turnCount >= 1 && turnCount <= 3) {
        currentStage = "EXPERIENCE";
        stageGoal = "Pick a specific role/project from the resume. Ask about implementation details, trade-offs, or a challenge. DO NOT repeat a topic discussed in previous turns.";
    } else if (turnCount >= 4 && turnCount <= 6) {
        currentStage = "SKILLS";
        stageGoal = "Identify a technical skill (React, Node, SQL, etc.) from the resume. Ask a 'how it works internally' theory question.";
    } else if (turnCount >= 7 && turnCount <= 9) {
        currentStage = "ACHIEVEMENTS";
        stageGoal = "Ask about a specific Rank, Award, or Hackathon win. Ask about the hardest technical hurdle faced to achieve it.";
    } else if (turnCount >= 10 && turnCount <= 11) {
        currentStage = "GENERAL/SYSTEM DESIGN";
        stageGoal = "Ask a behavioral question or a system design question related to their background.";
    } else {
        return res.json({ reply: "Thank you for your time. That concludes our interview." });
    }

    const systemInstruction = `
    ROLE: Software Engineer
    INTERVIEW STAGE: ${currentStage} (Turn ${turnCount}/12).
    GOAL: ${stageGoal}
    RESUME CONTEXT: """${resumeText}""" 
    STRICT RULES:
    1. **NO INTRODUCTIONS**: After turn 0, never ask "tell me about yourself." 
    2. **DYNAMIC TOPICS**: Check history. If you just asked about "Role A," you MUST switch to "Role B" or "Project C" now.
    3. **SPECIFICITY**: Mention specific nouns (Company/Project/Skill names) found in the RESUME CONTEXT.
    4. **BREVITY**: Keep questions under 2 sentences. No meta-talk like "Moving to the next stage."
    `;

    const chatHistory = history.map(m => ({ 
        role: m.sender === 'user' ? 'user' : 'assistant', 
        content: m.text 
    }));

    // First turn has no history: give the model something to respond to.
    if (chatHistory.length === 0) {
        chatHistory.push({ role: 'user', content: 'Begin the interview.' });
    }

    try {
        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: systemInstruction }, 
                ...chatHistory
            ],
            model: CHAT_MODEL, 
            temperature: 0.4,
            reasoning_effort: "low",
        });

        const reply = completion.choices[0]?.message?.content?.trim();
        if (!reply) {
            return res.status(502).json({ error: "Model returned an empty reply. Please retry." });
        }
        res.json({ reply });
    } catch (err) { 
        console.error("Chat Error:", err.status, err.message);
        res.status(500).json({ error: err.message || "AI Error - Check TPD Limits" }); 
    }
});

// 4. Detailed Feedback Logic
app.post('/api/feedback', async (req, res) => {
    const { history, resumeText } = req.body;
    try {
        const completion = await groq.chat.completions.create({
            messages: [{ 
                role: "user", 
                content: `Act as a Google Hiring Committee. 
                Analyze this interview transcript for the candidate based on their resume: ${resumeText}.
                Transcript: ${JSON.stringify(history)}
                Return ONLY a JSON object with this exact structure:
                {
                  "overall_score": 0-100,
                  "detailed_metrics": {
                    "technical_depth": 0-100,
                    "communication_clarity": 0-100,
                    "problem_solving": 0-100,
                    "experience_relevance": 0-100
                  },
                  "section_analysis": {
                    "experience": "Detailed review of how they explained past projects.",
                    "technical_skills": "Evaluation of their theoretical core knowledge.",
                    "achievements": "Assessment of the impact/scale of their accomplishments."
                  },
                  "strengths": ["specific strength 1", "specific strength 2"],
                  "areas_for_improvement": ["specific area 1", "specific area 2"],
                  "critical_missing_points": "List specific technical details they missed or failed to explain well.",
                  "hiring_verdict": "Strong Hire / Hire / Leaning No / No Hire",
                  "summary": "A 3-4 sentence professional summary of the candidate's performance."
                }` 
            }],
            model: CHAT_MODEL,
            reasoning_effort: "low",
            response_format: { type: "json_object" }
        });
        res.json(JSON.parse(completion.choices[0]?.message?.content));
    } catch (err) { 
        console.error("Feedback Error:", err.status, err.message);
        res.status(500).json({ error: err.message || "Feedback Generation Failed" }); 
    }
});

// Export the app for Vercel
export default app;