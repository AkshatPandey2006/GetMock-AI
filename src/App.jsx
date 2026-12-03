import { useState } from 'react';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import FileUpload from './components/FileUpload';
import InterviewChat from './components/InterviewChat';
import FeedbackReport from './components/FeedbackReport';

const STEPS = [['upload', 'Resume'], ['interview', 'Interview'], ['feedback', 'Report']];

export default function App() {
  const [stage, setStage] = useState('landing');
  const [resumeText, setResumeText] = useState('');
  const [feedbackData, setFeedbackData] = useState(null);

  const handleBack = () => { setStage('landing'); setFeedbackData(null); };
  const handleUploadSuccess = (text) => { setResumeText(text); setStage('interview'); };

  const handleInterviewEnd = async (history) => {
    setStage('feedback');
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history, resumeText }),
      });
      setFeedbackData(await response.json());
    } catch (error) {
      console.error('Feedback error:', error);
    }
  };

  if (stage === 'landing') return <Landing onStart={() => setStage('upload')} />;
  if (stage === 'interview') return <InterviewChat resumeText={resumeText} onEnd={handleInterviewEnd} />;

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <button onClick={handleBack} className="flex items-center gap-2 text-sm text-mute hover:text-ink">
          <ArrowLeft size={15} /> Exit
        </button>
        <nav className="flex gap-6 text-sm">
          {STEPS.map(([id, label]) => (
            <span key={id} className={stage === id ? 'border-b border-ink pb-1 font-medium' : 'pb-1 text-mute'}>{label}</span>
          ))}
        </nav>
        <span className="font-display text-xl">GetMock</span>
      </header>
      <main className="mx-auto max-w-6xl px-6 pb-24">
        {stage === 'upload' && <FileUpload onUpload={handleUploadSuccess} />}
        {stage === 'feedback' && <FeedbackReport data={feedbackData} />}
      </main>
    </div>
  );
}

function Landing({ onStart }) {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-2xl">GetMock</span>
        <button onClick={onStart} className="btn btn-solid !py-2">Start interview</button>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-28 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
        <div className="animate-rise">
          <h1 className="font-display text-[56px] font-normal leading-[1.02] tracking-[-0.025em] md:text-[84px]">
            An interviewer that has read your resume.
          </h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-mute">
            Upload your resume and answer out loud. GetMock questions you on your own projects for twelve turns, then scores you the way a hiring committee would. Free to use.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button onClick={onStart} className="btn btn-solid">Start your interview <ArrowRight size={16} /></button>
            <a href="https://www.youtube.com/watch?v=v5XQAeYzch4" target="_blank" rel="noopener noreferrer" className="btn btn-line">
              <Play size={14} /> Watch the demo
            </a>
          </div>
        </div>

        {/* The memorable thing: a still from the interview room */}
        <div className="rounded-xl bg-deep p-8 text-[#E7EFEA] shadow-[0_40px_80px_-30px_rgba(8,20,15,0.6)] md:p-10" aria-hidden="true">
          <div className="flex justify-between text-sm text-[#7E9189]">
            <span>Question 4 of 12</span><span>7:42</span>
          </div>
          <p className="mt-16 font-display text-[28px] leading-[1.25] md:text-[34px]">
            You cut p95 latency by 40% on the payments service. What did you measure, and what did you rule out first?
          </p>
          <div className="mt-14 flex h-10 items-center gap-[3px]">
            {Array.from({ length: 40 }).map((_, i) => (
              <span key={i} className="h-full w-[3px] origin-center animate-bar rounded-full bg-mint"
                style={{ animationDelay: `${(i * 83) % 900}ms`, animationDuration: `${0.9 + (i % 5) * 0.17}s` }} />
            ))}
          </div>
          <p className="mt-4 text-sm text-mint">Listening</p>
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-3">
          {[
            ['1', 'Upload your resume', 'We read your PDF and pick out the projects, stack and claims worth probing.'],
            ['2', 'Answer by voice', 'Speak your answers. Whisper transcribes them and Llama 3.1 decides the next question.'],
            ['3', 'Read your report', 'A verdict, scores across skill areas, your strengths and the gaps to close before the real thing.'],
          ].map(([n, t, d]) => (
            <div key={n}>
              <div className="font-display text-4xl text-forest">{n}</div>
              <h3 className="mt-4 text-lg font-semibold">{t}</h3>
              <p className="mt-2 max-w-xs leading-relaxed text-mute">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-12 text-sm text-mute">
        <span>GetMock, built by Akshat Pandey</span>
        <div className="flex gap-6">
          <a className="hover:text-ink" href="https://github.com/AkshatPandey2006/GetMock-AI">GitHub</a>
          <a className="hover:text-ink" href="https://www.linkedin.com/in/akshatpandey2006/">LinkedIn</a>
        </div>
      </footer>
    </div>
  );
}