import { useState, useRef } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import Landing from './components/Landing';
import FileUpload from './components/FileUpload';
import Setup from './components/Setup';
import InterviewChat from './components/InterviewChat';
import FeedbackReport from './components/FeedbackReport';
import Logo from './components/Logo';
import ThemeToggle from './components/ThemeToggle';

const STEPS = [['upload', 'Resume'], ['setup', 'Setup'], ['interview', 'Interview'], ['feedback', 'Report']];

export default function App() {
  const [stage, setStage] = useState('landing');
  const [resume, setResume] = useState({ text: '', name: '' });
  const [context, setContext] = useState('');
  const [transcript, setTranscript] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [feedbackError, setFeedbackError] = useState('');
  const endedRef = useRef(false);

  const reset = (to = 'landing') => {
    endedRef.current = false;
    setFeedback(null);
    setFeedbackError('');
    setTranscript([]);
    setStage(to);
  };

  const loadFeedback = async (history, ctx) => {
    setFeedback(null);
    setFeedbackError('');
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history, resumeText: ctx }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.hiring_verdict) throw new Error(data.error || `Report failed (${res.status})`);
      setFeedback(data);
    } catch (err) {
      console.error('Feedback error:', err);
      setFeedbackError(err.message || 'Could not generate the report.');
    }
  };

  const handleUpload = (r) => { setResume(r); setStage('setup'); };

  const handleStart = (ctx) => {
    endedRef.current = false;
    setContext(ctx);
    setStage('interview');
  };

  const handleInterviewEnd = (history) => {
    if (endedRef.current) return;
    endedRef.current = true;
    setTranscript(history);
    setStage('feedback');
    loadFeedback(history, context);
  };

  if (stage === 'landing') return <Landing onStart={() => setStage('upload')} />;
  if (stage === 'interview') return <InterviewChat resumeText={context} onEnd={handleInterviewEnd} />;

  const current = STEPS.findIndex(([id]) => id === stage);

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-3 z-20 px-3 sm:px-6">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full border border-line bg-surface/85 pl-5 pr-2 backdrop-blur-xl">
          <button onClick={() => reset()} aria-label="Back to home"><Logo /></button>

          <ol className="hidden items-center sm:flex" aria-label="Progress">
            {STEPS.map(([id, label], i) => (
              <li key={id} className="flex items-center" aria-current={i === current ? 'step' : undefined}>
                <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-semibold ${i < current ? 'bg-accent text-on-accent' : i === current ? 'bg-accent/10 text-accent ring-1 ring-accent' : 'text-mute ring-1 ring-line-strong'}`}>
                  {i < current ? <Check size={12} /> : i + 1}
                </span>
                <span className={`ml-2 text-xs ${i === current ? 'font-medium text-fg' : 'text-mute'}`}>{label}</span>
                {i < STEPS.length - 1 && <span className="mx-3 h-px w-6 bg-line-strong" />}
              </li>
            ))}
          </ol>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <button onClick={() => reset()} className="btn btn-ghost !py-2"><ArrowLeft size={14} /> Exit</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24">
        {stage === 'upload' && <FileUpload onUpload={handleUpload} />}
        {stage === 'setup' && <Setup resume={resume} onBack={() => setStage('upload')} onStart={handleStart} />}
        {stage === 'feedback' && (
          <FeedbackReport
            data={feedback}
            error={feedbackError}
            transcript={transcript}
            onRetry={() => loadFeedback(transcript, context)}
            onRestart={() => reset('upload')}
          />
        )}
      </main>
    </div>
  );
}
