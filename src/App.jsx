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
      <header className="no-print sticky top-0 z-20 border-b border-line bg-base/90 backdrop-blur">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-4 sm:px-6">
          <button onClick={() => reset()} aria-label="Back to home"><Logo size={22} /></button>

          <ol className="hidden h-12 items-stretch sm:flex" aria-label="Progress">
            {STEPS.map(([id, label], i) => (
              <li
                key={id}
                aria-current={i === current ? 'step' : undefined}
                className={`flex items-center gap-2 border-b-2 px-4 font-mono text-xs ${i === current ? 'border-accent text-fg' : i < current ? 'border-transparent text-fg' : 'border-transparent text-mute'}`}
              >
                <span className={i === current ? 'text-accent' : ''}>{String(i + 1).padStart(2, '0')}</span>
                {label}
                {i < current && <Check size={12} className="text-accent" />}
              </li>
            ))}
          </ol>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => reset()} className="btn btn-ghost !py-2"><ArrowLeft size={14} /> Exit</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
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