import { useState, useEffect, useRef } from 'react';
import { Mic, Send, Volume2, SkipForward, FileText, X } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { Orb } from './ui';

const TOTAL_TURNS = 12;
const SESSION_SECONDS = 600;

export default function InterviewChat({ resumeText, onEnd }) {
  const [messages, setMessages] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(SESSION_SECONDS);
  const [processing, setProcessing] = useState(false);
  const [phase, setPhase] = useState('');
  const [error, setError] = useState('');
  const [recSeconds, setRecSeconds] = useState(0);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const synth = window.speechSynthesis;
  const messagesEndRef = useRef(null);

  // Refs keep the latest values available inside async callbacks and timers
  const messagesRef = useRef([]);
  const onEndRef = useRef(onEnd);
  const lastRequestRef = useRef(null);
  const startedRef = useRef(false);
  const finishedRef = useRef(false);
  const toggleRef = useRef(null);
  const disabledRef = useRef(false);

  messagesRef.current = messages;
  onEndRef.current = onEnd;

  // Ends the session exactly once, whether by timer, the AI wrapping up, or the user.
  const finish = (history) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    synth?.cancel();
    onEndRef.current(history);
  };

  useEffect(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      requestReply([], true);
    }
    return () => {
      synth?.cancel();
      if (mediaRecorderRef.current) mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Wall-clock based, so background-tab throttling can't stretch the session
  useEffect(() => {
    const endAt = Date.now() + SESSION_SECONDS * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setTimeLeft(left);
      if (left === 0) { clearInterval(timer); finish(messagesRef.current); }
    }, 500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isListening) return;
    setRecSeconds(0);
    const t = setInterval(() => setRecSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [isListening]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, processing, showTranscript]);

  // Space toggles recording
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== 'Space' || e.repeat) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      e.preventDefault();
      if (!disabledRef.current) toggleRef.current?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const speakText = (text) => {
    if (!text || !synth) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    synth.speak(utterance);
  };

  const skipSpeech = () => { synth?.cancel(); setIsSpeaking(false); };

  const toggleListening = async () => {
    if (isListening) {
      mediaRecorderRef.current.stop();
      setIsListening(false);
      setPhase('Transcribing');
      setProcessing(true);
    } else {
      try {
        setError('');
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];
        mediaRecorderRef.current.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
        mediaRecorderRef.current.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
          const formData = new FormData();
          formData.append('audio', audioBlob, 'user_voice.wav');
          try {
            const res = await fetch('/api/transcribe', { method: 'POST', body: formData });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || `Transcription failed (${res.status})`);
            if (data.text && data.text.trim()) {
              sendMessage(data.text.trim());
            } else {
              setError('We could not hear anything. Please try answering again.');
              setProcessing(false);
            }
          } catch (err) {
            console.error('Transcription error:', err);
            setError(err.message || 'Transcription failed. Please try again.');
            setProcessing(false);
          }
        };
        mediaRecorderRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Microphone access denied:', err);
        setError('Microphone access was denied. Allow it in your browser and try again.');
      }
    }
  };
  toggleRef.current = toggleListening;

  // Asks the server for the interviewer's next line, given the conversation so far.
  const requestReply = async (history, isSystem = false) => {
    setProcessing(true);
    setPhase('Thinking');
    setError('');
    lastRequestRef.current = { history, isSystem };
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history, resumeText }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.reply) {
        throw new Error(data.error || `Server error (${response.status})`);
      }
      const aiMsg = { sender: 'ai', text: data.reply };
      setMessages((prev) => (isSystem ? [aiMsg] : [...prev, aiMsg]));
      speakText(data.reply);
      if (data.reply.toLowerCase().includes('concludes our interview')) {
        setTimeout(() => { finish([...history, aiMsg]); }, 4000);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setError(err.message || 'Something went wrong getting the next question.');
    } finally {
      setProcessing(false);
    }
  };

  const sendMessage = (text) => {
    if (!text) return;
    const history = [...messagesRef.current, { sender: 'user', text }];
    setMessages(history);
    requestReply(history);
  };

  const retry = () => {
    if (lastRequestRef.current) {
      requestReply(lastRequestRef.current.history, lastRequestRef.current.isSystem);
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const lastAi = [...messages].reverse().find((m) => m.sender === 'ai');
  const turn = Math.min(messages.filter((m) => m.sender === 'ai').length, TOTAL_TURNS);
  const canEnd = messages.some((m) => m.sender === 'user');
  const live = isListening || isSpeaking;
  const status = isListening ? 'Recording' : processing ? phase || 'Thinking' : isSpeaking ? 'Interviewer speaking' : 'Your turn';
  disabledRef.current = processing || isSpeaking;

  return (
    <div className="flex h-[100dvh] flex-col bg-base">
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 px-4 md:px-6">
        <Logo />
        <div className="hidden items-center gap-3 rounded-full border border-line bg-surface px-4 py-2 md:flex" aria-label={`Question ${turn} of ${TOTAL_TURNS}`}>
          <div className="flex gap-1">
            {Array.from({ length: TOTAL_TURNS }).map((_, i) => (
              <span key={i} className={`h-1.5 w-5 rounded-full ${i < turn ? 'bg-accent' : 'bg-fg/15'}`} />
            ))}
          </div>
          <span className="text-xs text-mute">Question {turn} of {TOTAL_TURNS}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full border border-line-strong bg-surface px-3 py-1.5 font-mono text-sm ${timeLeft <= 60 ? 'text-warn' : 'text-fg'}`}>{formatTime(timeLeft)}</span>
          <button onClick={() => setShowTranscript((v) => !v)} className="btn btn-ghost !px-2.5 !py-2 lg:hidden" aria-label="Toggle transcript"><FileText size={15} /></button>
          {confirmEnd ? (
            <div className="flex items-center gap-1.5">
              <button onClick={() => finish(messagesRef.current)} className="btn btn-primary !py-2">Get report</button>
              <button onClick={() => setConfirmEnd(false)} className="btn btn-ghost !px-2.5 !py-2" aria-label="Cancel"><X size={15} /></button>
            </div>
          ) : (
            <button onClick={() => setConfirmEnd(true)} disabled={!canEnd} className="btn btn-ghost !py-2" title={canEnd ? 'End now and get your report' : 'Answer at least one question first'}>End</button>
          )}
          <ThemeToggle />
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[1fr_400px]">
        <main className="flex min-h-0 flex-col px-5 py-6 md:px-12">
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center">
            <div className="flex items-center gap-3">
              <Orb size={34} live={live || processing} />
              <div>
                <div role="status" className="text-sm font-medium leading-none">{status}</div>
                {isListening && <div className="mt-1.5 font-mono text-xs text-bad">{formatTime(recSeconds)}</div>}
              </div>
            </div>

            <div className="mt-7 min-h-[10rem]">
              {lastAi ? (
                <p key={lastAi.text} className="animate-rise font-display text-[28px] font-semibold leading-[1.18] tracking-[-0.025em] md:text-[44px]">{lastAi.text}</p>
              ) : (
                <div className="space-y-3" aria-label="Preparing your first question">
                  {[92, 78, 40].map((w) => <div key={w} className="h-7 animate-blink rounded-lg bg-fg/10" style={{ width: `${w}%` }} />)}
                </div>
              )}
            </div>

            {lastAi && (
              <div className="mt-5 flex gap-2">
                <button onClick={() => speakText(lastAi.text)} disabled={isListening || processing || isSpeaking} className="btn btn-ghost !px-3.5 !py-1.5 !text-xs"><Volume2 size={13} /> Replay</button>
                {isSpeaking && <button onClick={skipSpeech} className="btn btn-ghost !px-3.5 !py-1.5 !text-xs"><SkipForward size={13} /> Skip voice</button>}
              </div>
            )}

            <div className="mt-10 flex h-10 items-center gap-[3px]" aria-hidden="true">
              {Array.from({ length: 56 }).map((_, i) => (
                <span key={i} className={`h-full w-[3px] origin-center rounded-full ${live ? `animate-bar ${isListening ? 'bg-bad' : 'bg-accent'}` : 'scale-y-[.12] bg-fg/15'}`}
                  style={{ animationDelay: `${(i * 79) % 900}ms`, animationDuration: `${0.9 + (i % 5) * 0.17}s` }} />
              ))}
            </div>

            {error && (
              <p role="alert" className="mt-5 max-w-xl text-sm text-bad">
                {error}{' '}
                {lastRequestRef.current && !processing && !isListening && (
                  <button onClick={retry} className="font-medium underline hover:text-fg">Retry</button>
                )}
              </p>
            )}
          </div>

          <div className="flex flex-col items-center gap-3 pb-2 pt-6">
            <button
              onClick={toggleListening}
              disabled={processing || isSpeaking}
              aria-label={isListening ? 'Submit answer' : 'Answer'}
              className={`relative grid h-[76px] w-[76px] place-items-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-40 ${isListening ? 'bg-bad text-white' : 'bg-accent text-on-accent hover:scale-105'}`}
            >
              {isListening && <span className="absolute inset-0 animate-ring rounded-full bg-bad/40" />}
              {isListening ? <Send size={24} className="relative" /> : <Mic size={26} className="relative" />}
            </button>
            <p className="text-sm font-medium">{isListening ? 'Submit answer' : 'Answer'}</p>
            <p className="text-xs text-mute">Press <span className="kbd">Space</span> to {isListening ? 'submit' : 'start recording'}</p>
          </div>
        </main>

        <aside className={`${showTranscript ? 'fixed inset-x-0 bottom-0 top-16 z-30 flex bg-base' : 'hidden'} min-h-0 flex-col bg-surface lg:static lg:z-auto lg:m-4 lg:ml-0 lg:flex lg:rounded-3xl lg:border lg:border-line`}>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-sm font-medium">Transcript</h2>
            <span className="text-xs text-mute">{messages.length} {messages.length === 1 ? 'message' : 'messages'}</span>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {messages.length === 0 && <p className="text-sm text-mute">The conversation will appear here.</p>}
            {messages.map((m, i) => (
              <div key={i} className={m.sender === 'ai' ? 'mr-6' : 'ml-6'}>
                <div className={`mb-1 text-[11px] font-medium text-mute ${m.sender === 'ai' ? '' : 'text-right'}`}>{m.sender === 'ai' ? 'Interviewer' : 'You'}</div>
                <p className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.sender === 'ai' ? 'rounded-tl-md bg-raised' : 'rounded-tr-md bg-accent text-on-accent'}`}>{m.text}</p>
              </div>
            ))}
            {processing && <p className="animate-blink text-xs text-mute">{phase || 'Thinking'}…</p>}
            <div ref={messagesEndRef} />
          </div>
        </aside>
      </div>
    </div>
  );
}