<div align="center">

# 🎙️ Panelist

**Voice mock interviews, built from your resume.**
Free. No accounts. No installs.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20Panelist-C8FF2E?style=for-the-badge&labelColor=0B0D0E)](https://get-mock-ai.vercel.app/)

</div>

---

## 🚀 Overview

Panelist is a practice tool for the first-round screen. It reads your resume, picks out the projects and claims that are easiest to bluff, and interviews you about them **out loud**. Follow-up questions adapt to what you actually said, and when the session ends you get a verdict, an overall score, per-skill scores and concrete fixes.

The whole session is owned by one React client. The server is four stateless functions: request in, response out, nothing stored. Your microphone audio is transcribed with Whisper, the next question is written by Llama 3.1, and the browser reads it aloud with the Web Speech API, so there is no text-to-speech service to run.

## ✨ Features

- **Resume-grounded questions**: the interviewer reads your PDF and asks about specifics, not generic prompts
- **Fully voice-driven**: press `Space` to start and stop recording, hear the follow-up spoken back, replay any question
- **Follow-ups that follow you**: the full history is sent every turn, so a vague answer gets a sharper next question
- **Standard or tough mode**: tough mode instructs the model to probe for specifics and push back on vague answers
- **Live transcript** beside the session, with per-turn state shown as it happens
- **Scored report**: hiring verdict, overall score, skill bars, strengths and gaps. Copy it as text or save it as a PDF
- **End early**: stop after your first answer and the report is built from the turns so far
- **Light and dark themes**, keyboard-first controls, and a visible recovery path for every failure

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Client | React 18, Vite, Tailwind CSS (theme tokens as CSS variables), lucide-react |
| Voice in | `MediaRecorder` (browser capture), Whisper (speech to text) |
| Voice out | Web Speech API (`speechSynthesis`) |
| Intelligence | Llama 3.1 via `groq-sdk` for question generation and scoring |
| Server | Vercel Functions, Express, multer (multipart), pdf-parse |
| Hosting | Vercel (static client and four serverless endpoints) |

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph B["Browser (owns all session state)"]
        UI["React UI & state machine"]
        MR["MediaRecorder"]
        TTS["speechSynthesis"]
    end

    subgraph F["Vercel Functions (stateless)"]
        U["/api/upload-resume"]
        T["/api/transcribe"]
        C["/api/chat"]
        FB["/api/feedback"]
    end

    W["Whisper"]
    L["Llama 3.1"]

    UI -- "PDF" --> U
    MR -- "audio" --> T
    T --> W
    UI -- "history + resume" --> C
    C --> L
    UI -- "history + resume" --> FB
    FB --> L
    C -- "reply" --> TTS
```

There are no session ids and no cookies. The browser holds the history and resends it on every call, so any request can be retried on its own.

### One answer, two round trips

```mermaid
sequenceDiagram
    participant U as Browser
    participant E as Edge function
    participant W as Whisper
    participant M as Llama 3.1

    U->>E: POST /api/transcribe (audio, multipart)
    E->>W: audio
    W-->>E: transcript
    E-->>U: { text }
    U->>E: POST /api/chat (history + resumeText)
    E->>M: prompt
    M-->>E: next question
    E-->>U: { reply }
    U->>U: speechSynthesis.speak(reply)
```

### Client state machine

The interview screen is a small state machine. Two flags, `processing` and `isSpeaking`, lock the controls, which is why you cannot talk over the interviewer or double-submit an answer. The status line is derived from those flags and never stored separately.

```mermaid
stateDiagram-v2
    [*] --> YourTurn
    YourTurn --> Recording: Space / Answer
    Recording --> Transcribing: Space / Submit
    Transcribing --> Thinking: transcript received
    Transcribing --> YourTurn: empty transcript
    Thinking --> Speaking: reply received
    Speaking --> YourTurn: speech finished
```

### Session exit

A session can end three ways. All three funnel through one guarded function, so the report is requested exactly once no matter which fires first.

```mermaid
flowchart LR
    A["Clock hits 0:00<br/>(wall time, checked every 500 ms)"] --> F
    B["Interviewer signs off<br/>reply contains 'concludes our interview'<br/>then a 4 s pause"] --> F
    C["You press End<br/>needs at least one answer"] --> F
    F["finish(history)<br/>ref guard: runs once"] --> R["POST /api/feedback"]
    R --> S["Report screen"]
```

**Under the hood:**

- **Context assembly**: your resume text is the grounding document. Target role and difficulty are appended once, as a labelled `[Candidate preferences]` block, so they travel with the resume instead of needing their own field
- **Wall-clock timer**: the 10 minute cap is computed from `Date.now()`, so a throttled background tab cannot stretch the session
- **Refs mirror state**: timers and async callbacks read refs, never stale closures
- **Mic hygiene**: media tracks are stopped the moment recording ends, so the browser's recording indicator turns off
- **Idempotent exit**: `finish()` is guarded by a ref, and `synth.cancel()` runs before the report is requested

## 📡 API Reference

Every route is a `POST`. The server keeps no state between calls.

| Endpoint | Input | Output | Notes |
|---|---|---|---|
| `/api/upload-resume` | multipart `resume` (PDF) | `{ text }` | Empty text is treated as failure, which is how scanned PDFs are caught |
| `/api/transcribe` | multipart `audio` (wav) | `{ text }` | An empty transcript never becomes a turn |
| `/api/chat` | `{ history, resumeText }` | `{ reply }` | First call sends an empty history and the model opens the interview |
| `/api/feedback` | `{ history, resumeText }` | report JSON | Called once, when the session ends |

Any failure returns a non-2xx status with an `{ error }` body.

**Example: next question**

```bash
curl -X POST "$APP_URL/api/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "history": [
      { "sender": "ai",   "text": "Walk me through the payments latency work." },
      { "sender": "user", "text": "I added a Redis cache in front of the ledger." }
    ],
    "resumeText": "..."
  }'
# { "reply": "Why Redis over an in-process cache?" }
```

### Report contract

The feedback endpoint returns one JSON object, and the report screen maps each field directly to UI. There is no second transformation layer to drift out of sync.

```json
{
  "hiring_verdict": "Lean Hire",
  "overall_score": 72,
  "detailed_metrics": { "depth": 82, "clarity": 64, "ownership": 48 },
  "strengths": ["Specific numbers on the latency work"],
  "areas_for_improvement": ["Explain trade-offs, not only choices"]
}
```

| Field | How it is rendered |
|---|---|
| `hiring_verdict` | Sets the chip colour. Negative words (no, not, reject, fail) win first, then strong, then lean or borderline, then hire |
| `overall_score` | Large number plus a segmented bar. 10 or less is read as out of 10, anything higher as out of 100 |
| `detailed_metrics` | One bar per key, labelled as returned. Green from 75, amber from 50, red below |
| `strengths`, `areas_for_improvement` | Two numbered lists. An empty list shows "Nothing returned" instead of breaking |

## 🛡 Failure Handling

Every network or permission failure has a visible message and a way out. None of them silently end the session.

| What goes wrong | What you see | What to do |
|---|---|---|
| Microphone blocked | A message naming the browser permission | Allow the mic, press Answer again |
| Nothing heard | Empty transcript, no turn added | Answer again |
| Not a PDF, or over 4 MB | Rejected in the browser before any upload | Export a smaller PDF |
| Scanned PDF with no text | The upload returns no text | Export a text-based PDF |
| Chat request fails | Error under the question, with Retry | Retry replays the exact last request |
| Report request fails | "Report failed" screen | Try again, or start over |

## 🔒 Privacy & Limits

- No database. Your resume and transcript are **not saved** by Panelist
- Resume text and answers **are sent to the model provider** to generate questions and the report, so leave out anything you would not want processed
- Audio is posted as multipart for transcription and is not written to storage
- Session shape: **12 questions**, **10 minute** hard cap, **4 MB** PDF limit

## 📁 Project Structure

> Adjust to match your repository layout.

```
GetMock-AI/
├── api/
│   ├── upload-resume.js   # PDF -> text (multer + pdf-parse)
│   ├── transcribe.js      # audio -> text (Whisper)
│   ├── chat.js            # next question (Llama 3.1)
│   └── feedback.js        # scored report (Llama 3.1, JSON)
├── src/
│   ├── App.jsx            # Landing -> Setup -> Interview -> Report
│   ├── Landing.jsx        # Marketing page and API explorer
│   ├── Setup.jsx          # Resume review, role and difficulty
│   ├── InterviewChat.jsx  # Recording, speech, timer, single exit
│   ├── Logo.jsx
│   ├── ThemeToggle.jsx
│   └── ui.jsx             # Orb, Bars, Ticks
└── package.json
```

## ⚡ Getting Started

**Prerequisites:** Node.js 18+, npm, a Chromium-based browser with a microphone, and a Groq API key.

```bash
# 1. Clone
git clone https://github.com/AkshatPandey2006/GetMock-AI.git
cd GetMock-AI

# 2. Install
npm install

# 3. Configure
echo "GROQ_API_KEY=your_key_here" > .env

# 4. Run
npm run dev
```

Open the local URL Vite prints. To exercise the serverless endpoints locally, run the project with `vercel dev`.

## ☁️ Deployment

Deploy to **Vercel**: import the repository, add `GROQ_API_KEY` as an environment variable, and deploy. The client is served as static assets and each endpoint runs as a Vercel Function.

## ⚖️ Design Tradeoffs

| Choice | What you get | What it costs |
|---|---|---|
| Browser speech, not neural TTS | Free, instant, no extra service | Voice quality depends on your OS and browser |
| Stateless server, stateful client | Nothing stored, so nothing to leak | Full history resent every turn, and a refresh ends the session |
| Fixed shape: 12 turns, 10 minutes | Feels like a real screen, sessions stay comparable | No free-form length yet |
| LLM-graded report | Fast, with a consistent rubric | A coach, not an oracle. Read scores as relative signals |

## 🌐 Browser Support

Chrome and Edge work best. You need microphone permission, audio recording and speech synthesis. Available voices vary by operating system. **Wear headphones**: the interviewer speaks through your speakers, and without them your microphone can pick it up during your next answer.

## 🗺 Roadmap

- [ ] Configurable session length and question count
- [ ] Role-specific question banks
- [ ] Optional neural text-to-speech
- [ ] Session history and progress tracking (opt-in)
- [ ] Automated tests for the report parser and session state machine

## 🤝 Contributing

Contributions are welcome.

1. **Fork** the repo and create a branch: `git checkout -b feat/your-feature`
2. Make your changes and run the linter
3. Test a full session: upload, answer at least twice, end early, read the report
4. Commit with [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`)
5. Open a **Pull Request** with a clear description (add a screenshot for UI changes)

**Guidelines**

- Keep endpoints stateless: no sessions, no storage
- Every failure path needs a visible message and a way out
- Route all session exits through the guarded `finish()` function
- Discuss new dependencies in an issue first

Found a bug or have an idea? [Open an issue](https://github.com/AkshatPandey2006/GetMock-AI/issues).

## ❓ FAQ

**Is my resume stored?** No. There is no database. Your text and answers are sent to the model provider to generate questions and the report.

**Why does it say my PDF is unreadable?** The PDF needs selectable text. If you cannot highlight words in it, it is probably a scan. Export a fresh PDF from the original document.

**Can I stop early?** Yes. Use End after your first answer and the report is generated from the turns so far.

**How is the report generated?** A language model reads the transcript alongside your resume. Treat it as coaching, not a prediction.

**What does it cost?** Nothing. It is free to use.

## 📄 License

Licensed under the **MIT License**. See [LICENSE](./LICENSE). Copyright © 2026 Akshat Pandey.

## 👤 Author

**Akshat Pandey**

- 🌐 Portfolio: [akshatpandeyportfolio.netlify.app](https://akshatpandeyportfolio.netlify.app/)
- 💼 LinkedIn: [akshatpandey2006](https://www.linkedin.com/in/akshatpandey2006/)
- 💻 GitHub: [@AkshatPandey2006](https://github.com/AkshatPandey2006)

<div align="center">

If Panelist helped you prepare, consider giving it a ⭐

</div>
