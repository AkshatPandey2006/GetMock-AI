import { useState, useEffect, useRef } from 'react';
import { Mic, Send } from 'lucide-react';

export default function InterviewChat({ resumeText, onEnd }) {
  const [messages, setMessages] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  const [processing, setProcessing] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const synth = window.speechSynthesis;
  const messagesEndRef = useRef(null);

  useEffect(() => {
    sendMessage('START', true);
    return () => {
      synth.cancel();
      if (mediaRecorderRef.current) mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) { clearInterval(timer); onEnd(messages); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [messages, onEnd]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, processing]);

  const speakText = (text) => {
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    synth.speak(utterance);
  };

  const toggleListening = async () => {
    if (isListening) {
      mediaRecorderRef.current.stop();
      setIsListening(false);
      setProcessing(true);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];
        mediaRecorderRef.current.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
        mediaRecorderRef.current.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
          const formData = new FormData();
          formData.append('audio', audioBlob, 'user_voice.wav');
          try {
            const res = await fetch('/api/transcribe', { method: 'POST', body: formData });
            const data = await res.json();
            if (data.text) sendMessage(data.text); else setProcessing(false);
          } catch (err) {
            console.error('Transcription error:', err);
            setProcessing(false);
          }
        };
        mediaRecorderRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Microphone access denied:', err);
      }
    }
  };

  const sendMessage = async (text, isSystem = false) => {
    if (!text) return;
    const newMsg = { sender: 'user', text };
    if (!isSystem) setMessages((prev) => [...prev, newMsg]);
    setProcessing(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: isSystem ? [] : [...messages, newMsg], resumeText, message: text }),
      });
      const data = await response.json();
      const aiMsg = { sender: 'ai', text: data.reply };
      setMessages((prev) => (isSystem ? [aiMsg] : [...prev, aiMsg]));
      speakText(data.reply);
      if (data.reply.toLowerCase().includes('concludes our interview')) {
        setTimeout(() => { onEnd([...messages, newMsg, aiMsg]); }, 4000);
      }
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setProcessing(false);
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const lastAi = [...messages].reverse().find((m) => m.sender === 'ai');
  const turn = Math.min(messages.filter((m) => m.sender === 'ai').length, 12);
  const status = isListening ? 'Listening' : processing ? 'Thinking' : isSpeaking ? 'Interviewer speaking' : 'Your turn';
  const live = isListening || isSpeaking;

  return (
    <div className="grid min-h-screen bg-deep text-[#E7EFEA] lg:grid-cols-[1fr_360px]">
      <section className="flex flex-col px-6 py-6 md:px-14">
        <div className="flex items-center justify-between text-sm text-[#7E9189]">
          <span className="font-display text-xl text-[#E7EFEA]">GetMock</span>
          <span>Question {turn} of 12</span>
          <span className="text-base text-[#E7EFEA]">{formatTime(timeLeft)}</span>
        </div>

        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center py-16">
          <p key={lastAi?.text} className="min-h-[9rem] animate-rise font-display text-[32px] leading-[1.25] md:text-[44px]">
            {lastAi ? lastAi.text : ''}
          </p>
          <div className="mt-12 flex h-10 items-center gap-[3px]" aria-hidden="true">
            {Array.from({ length: 48 }).map((_, i) => (
              <span key={i} className={`h-full w-[3px] origin-center rounded-full ${live ? 'animate-bar bg-mint' : 'scale-y-[.12] bg-[#2C3F37]'}`}
                style={{ animationDelay: `${(i * 79) % 900}ms`, animationDuration: `${0.9 + (i % 5) * 0.17}s` }} />
            ))}
          </div>
          <p role="status" className={`mt-4 text-sm ${live ? 'text-mint' : 'text-[#7E9189]'}`}>{status}</p>
        </div>

        <div className="flex justify-center pb-6">
          <button onClick={toggleListening} disabled={processing || isSpeaking}
            className={`btn !px-8 !py-4 !text-base ${isListening ? 'bg-mint text-deep hover:bg-white' : 'bg-[#E7EFEA] text-deep hover:bg-white'}`}>
            {isListening ? <><Send size={18} /> Submit answer</> : <><Mic size={18} /> Answer</>}
          </button>
        </div>
      </section>

      <aside className="hidden max-h-screen flex-col border-l border-white/10 lg:flex">
        <h2 className="px-6 py-6 text-sm text-[#7E9189]">Transcript</h2>
        <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-8">
          {messages.map((m, i) => (
            <div key={i}>
              <div className="text-xs text-[#7E9189]">{m.sender === 'ai' ? 'Interviewer' : 'You'}</div>
              <p className={`mt-1 text-sm leading-relaxed ${m.sender === 'ai' ? 'text-[#E7EFEA]' : 'text-[#B7C6BE]'}`}>{m.text}</p>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </aside>
    </div>
  );
}