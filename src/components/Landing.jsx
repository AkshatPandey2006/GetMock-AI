import { useState, useEffect } from 'react';
import { Play, Mic, Plus, Check, ArrowUpRight, Volume2, Waves, Cpu, ChevronRight, RotateCcw } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { Orb, Bars, Ticks } from './ui';

const DEMO = 'https://www.youtube.com/watch?v=v5XQAeYzch4';
const GITHUB = 'https://github.com/AkshatPandey2006/GetMock-AI';
const LINKEDIN = 'https://www.linkedin.com/in/akshatpandey2006/';

const NAV = [['What you get', 'product'], ['The session', 'how'], ['Inside a turn', 'inside'], ['Endpoints', 'api'], ['Parts', 'stack'], ['Questions', 'faq']];
const STRIP = ['React 18', 'Vite', 'Tailwind CSS', 'Whisper', 'Llama 3.1', 'MediaRecorder', 'Web Speech API', 'Vercel Functions'];

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

const STATE_CODE = `// controls lock while the app is busy
disabledRef.current = processing || isSpeaking;

// Space toggles recording, unless focus is in a field
const onKey = (e) => {
  if (e.code !== 'Space' || e.repeat) return;
  if (['INPUT', 'TEXTAREA', 'BUTTON'].includes(e.target?.tagName)) return;
  e.preventDefault();
  if (!disabledRef.current) toggleRef.current?.();
};`;

const CTX_CODE = `const prefs = [];
if (role.trim()) prefs.push('Target role: ' + role.trim());
if (level === 'tough') prefs.push('Difficulty: tough. Probe for specifics, push back on vague answers.');

// the resume stays first; preferences are appended as a labelled block
const context = prefs.length
  ? resume.text + '\\n\\n[Candidate preferences]\\n' + prefs.join('\\n')
  : resume.text;

onStart(context);   // this string is the resumeText sent with every /api/chat call`;

const VOICE_CODE = `const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
const recorder = new MediaRecorder(stream);

recorder.onstop = async () => {
  stream.getTracks().forEach((t) => t.stop());          // release the mic
  const form = new FormData();
  form.append('audio', new Blob(chunks, { type: 'audio/wav' }), 'user_voice.wav');

  const res = await fetch('/api/transcribe', { method: 'POST', body: form });
  const { text } = await res.json();
  if (text?.trim()) sendMessage(text.trim());           // otherwise: "could not hear anything"
};`;

const CLOCK_CODE = `// wall clock, so a throttled background tab cannot stretch the session
const endAt = Date.now() + 600 * 1000;
setInterval(() => {
  const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
  if (left === 0) finish(messagesRef.current);
}, 500);

// the interviewer can also wrap up
if (reply.toLowerCase().includes('concludes our interview'))
  setTimeout(() => finish([...history, aiMsg]), 4000);

const finish = (history) => {
  if (finishedRef.current) return;      // idempotent
  finishedRef.current = true;
  synth?.cancel();
  onEnd(history);                       // App requests the report exactly once
};`;

const REPORT_JSON = `{
  "hiring_verdict": "Lean Hire",
  "overall_score": 72,
  "detailed_metrics": {
    "<skill_area>": 0-100
  },
  "strengths": ["..."],
  "areas_for_improvement": ["..."]
}`;

const REPORT_MAP = [
  ['hiring_verdict', 'Sets the chip colour. Negative words (no, not, reject, fail) win first, then strong, then lean or borderline, then hire.'],
  ['overall_score', 'Drawn as a large number and a segmented bar. 10 or less is read as out of 10, anything higher as out of 100.'],
  ['detailed_metrics', 'One bar per key, labelled as returned. Green from 75, amber from 50, red below.'],
  ['strengths, areas_for_improvement', 'Two numbered lists. An empty list shows "Nothing returned" instead of breaking.'],
];

const FAILURES = [
  ['Microphone blocked', 'A message names the browser permission', 'Allow the mic, then press Answer again'],
  ['Nothing heard', 'The transcript comes back empty and no turn is added', 'Answer again'],
  ['Not a PDF, or over 4 MB', 'Rejected in the browser before any upload', 'Export a smaller PDF'],
  ['Scanned PDF with no text', 'The upload returns no text', 'Export a text-based PDF'],
  ['Chat request fails', 'An error under the question, with Retry', 'Retry replays the exact last request'],
  ['Report request fails', 'A "Report failed" screen', 'Try again, or start over'],
];

const API = [
  {
    path: '/api/upload-resume', title: 'Resume to text',
    req: `curl -X POST "$APP_URL/api/upload-resume" \\
  -F "resume=@resume.pdf"`,
    res: `{
  "text": "Jane Doe\\nBackend Engineer\\n..."
}`,
    notes: 'Multipart upload, PDF only. The browser rejects non-PDFs and files over 4 MB before this call. An empty text field is treated as a failure, which is how scans are caught.',
  },
  {
    path: '/api/transcribe', title: 'Speech to text',
    req: `curl -X POST "$APP_URL/api/transcribe" \\
  -F "audio=@user_voice.wav"`,
    res: `{
  "text": "I profiled the service, then ruled out the cache..."
}`,
    notes: 'One recorded answer in, one transcript out. Whisper does the transcription. An empty transcript is shown as "could not hear anything" and never becomes a turn.',
  },
  {
    path: '/api/chat', title: 'Next question',
    req: `curl -X POST "$APP_URL/api/chat" \\
  -H "Content-Type: application/json" \\
  -d '{
    "history": [
      { "sender": "ai",   "text": "Walk me through the payments latency work." },
      { "sender": "user", "text": "I added a Redis cache in front of the ledger." }
    ],
    "resumeText": "..."
  }'`,
    res: `{
  "reply": "Why Redis over an in-process cache?"
}`,
    notes: 'The first call sends an empty history and the model opens the interview. When the interviewer is done it says the interview concludes, and the client ends the session.',
  },
  {
    path: '/api/feedback', title: 'Scored report',
    req: `curl -X POST "$APP_URL/api/feedback" \\
  -H "Content-Type: application/json" \\
  -d '{ "history": [ ... ], "resumeText": "..." }'`,
    res: `{
  "hiring_verdict": "Lean Hire",
  "overall_score": 72,
  "detailed_metrics": { "depth": 82, "clarity": 64, "ownership": 48 },
  "strengths": ["Specific numbers on the latency work"],
  "areas_for_improvement": ["Explain trade-offs, not only choices"]
}`,
    notes: 'Called once, when the session ends. Any failure returns a non-2xx status with an { error } body, and the UI offers a retry.',
  },
];

const STEPS = [
  ['Upload your resume', 'A PDF goes to the server, which extracts the text. You review exactly what was read before anything starts.', 'POST /api/upload-resume'],
  ['Answer out loud', 'Press Answer, speak, press Submit. Whisper transcribes, Llama 3.1 picks the next question, and your browser reads it aloud.', 'POST /api/transcribe, /api/chat'],
  ['Read your report', 'The transcript and resume go back to the model for a verdict, an overall score, skill scores and concrete fixes.', 'POST /api/feedback'],
];

const STACK = [
  ['Client', 'Owns the session', [['React 18 and Vite', 'Component state, fast dev loop'], ['Tailwind CSS', 'Theme tokens as CSS variables'], ['lucide-react', 'Icons']]],
  ['Voice', 'In and out of the browser', [['MediaRecorder', 'Captures microphone audio'], ['Whisper', 'Speech to text'], ['Web Speech API', 'Speaks the questions']]],
  ['Intelligence', 'Questions and grading', [['Llama 3.1', 'Question generation and scoring'], ['Resume-grounded prompts', 'Context comes from your PDF'], ['Structured JSON', 'A typed shape the UI renders']]],
  ['Server', 'Stateless endpoints', [['Vercel Functions', 'Four endpoints, nothing persists'], ['Express and multer', 'Routing and multipart uploads'], ['pdf-parse and groq-sdk', 'Resume text, model calls']]],
];

const DECISIONS = [
  ['Browser speech, not neural text-to-speech', 'It is free, instant and needs no extra service.', 'Voice quality depends on your operating system and browser.'],
  ['Stateless server, stateful client', 'Nothing is stored, so there is nothing to leak.', 'The full history is resent every turn, and a refresh ends the session.'],
  ['A fixed shape: 12 turns, 10 minutes', 'It feels like a real screen, and sessions stay comparable.', 'There is no free-form length yet.'],
  ['A language-model graded report', 'It is fast, and the rubric is consistent from session to session.', 'It is a coach, not an oracle. Read scores as relative signals.'],
];

const CASES = [
  ['Campus placements', 'Practice explaining your projects to someone who has read them, before the real panel does.'],
  ['Switching stacks', 'Find out whether your story about the move holds up when it is questioned out loud.'],
  ['The night before an onsite', 'Shake off the rust. Ten minutes, one report, a short list of fixes.'],
];

const FAQ = [
  ['Is my resume stored?', 'Panelist has no database and does not save your resume or transcript. Your resume text and answers are sent to the model provider to generate questions and the report, so leave out anything you would not want processed.'],
  ['Which browsers work best?', 'Chrome and Edge. You need microphone permission, audio recording and speech synthesis. Available voices vary by operating system.'],
  ['Why does it say my PDF is unreadable?', 'The PDF needs selectable text. If you cannot highlight words in it, it is probably a scan. Export a fresh PDF from your original document.'],
  ['Why should I wear headphones?', 'The interviewer speaks through your speakers. Without headphones, your microphone can pick that up during your next answer.'],
  ['Can I stop early?', 'Yes. Use End after your first answer and the report is generated from the turns so far.'],
  ['How is the report generated?', 'A language model reads the full transcript alongside your resume and returns a verdict, an overall score, skill scores, strengths and gaps. Treat it as coaching, not a prediction.'],
  ['What does it cost?', 'Nothing. It is free to use.'],
];

/* ------------------------------------------------------------------ */
/*  Shared pieces                                                      */
/* ------------------------------------------------------------------ */

const barTone = (v) => (v >= 75 ? 'bg-good' : v >= 50 ? 'bg-warn' : 'bg-bad');

function Section({ id, title, sub, children, className = '' }) {
  return (
    <section id={id} className={`border-b border-line ${className}`}>
      <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <div className="grid gap-5 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-16">
          <h2 className="font-display text-5xl font-extrabold leading-[0.92] tracking-tight md:text-7xl">{title}</h2>
          {sub && <p className="text-lg leading-relaxed text-mute">{sub}</p>}
        </div>
        <div className="mt-14 md:mt-16">{children}</div>
      </div>
    </section>
  );
}

function CodeBlock({ file, children }) {
  const lines = children.split('\n');
  return (
    <div className="code-surface overflow-hidden rounded border">
      <div className="border-b border-white/10 px-4 py-2.5 font-mono text-[11px] text-white/50">{file}</div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.75]">
        <code>
          {lines.map((l, i) => (
            <div key={i} className="flex">
              <span className="mr-4 w-5 shrink-0 select-none text-right text-white/25">{i + 1}</span>
              <span className={l.trim().startsWith('//') ? 'text-white/45' : ''}>{l || ' '}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

function useSpy(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-20% 0px -70% 0px' },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return active;
}

/* ------------------------------------------------------------------ */
/*  Nav and hero                                                       */
/* ------------------------------------------------------------------ */

function Nav({ onStart }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-base/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <a href="#top" aria-label="Panelist home"><Logo /></a>
        <nav className="hidden items-center gap-1 text-sm text-mute lg:flex">
          {NAV.map(([l, id]) => <a key={id} href={`#${id}`} className="px-3 py-2 transition hover:text-fg">{l}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="btn btn-ghost hidden !py-2 sm:inline-flex">Source</a>
          <button onClick={onStart} className="btn btn-primary !py-2">Start free</button>
        </div>
      </div>
    </header>
  );
}

/* A faithful miniature of the real interview screen: the product is the hero. */
function ProductWindow() {
  return (
    <div className="relative" aria-hidden="true">
      <div className="overflow-hidden rounded border border-line-strong bg-surface shadow-[0_50px_120px_-40px_rgba(0,0,0,0.85)]">
        <div className="flex h-11 items-center justify-between border-b border-line px-4">
          <div className="flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-fg/20" /><i className="h-2 w-2 rounded-full bg-fg/20" /><i className="h-2 w-2 rounded-full bg-fg/20" />
            <span className="ml-3 font-mono text-[11px] text-mute">panelist / interview</span>
          </div>
          <div className="flex items-center gap-3"><Ticks done={5} /><span className="border border-line-strong px-2 py-0.5 font-mono text-xs">7:42</span></div>
        </div>

        <div className="grid md:grid-cols-[1fr_220px]">
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3 font-mono text-xs"><Orb size={20} live /> Interviewer speaking</div>
            <p className="mt-6 font-display text-[30px] font-bold leading-[1.02] tracking-tight sm:text-[42px]">
              You cut p95 latency by 40%. What did you measure, and what did you rule out first?
            </p>
            <Bars n={48} className="mt-7 h-8" />
            <div className="mt-7 flex items-center gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded bg-accent text-on-accent"><Mic size={22} /></span>
              <div>
                <div className="text-sm font-semibold">Answer</div>
                <div className="mt-0.5 text-xs text-mute">Press <span className="kbd">Space</span> to start recording</div>
              </div>
            </div>
          </div>

          <div className="hidden border-l border-line bg-base/50 p-4 md:block">
            <div className="mb-3 flex justify-between text-xs"><span className="font-semibold">Transcript</span><span className="font-mono text-mute">4 messages</span></div>
            <div className="space-y-3 text-[12px] leading-snug">
              <div className="mr-4"><div className="mb-1 font-mono text-[10px] text-mute">Interviewer</div><p className="bg-raised p-2.5">Walk me through the payments latency work.</p></div>
              <div className="ml-4"><div className="mb-1 text-right font-mono text-[10px] text-mute">You</div><p className="bg-accent p-2.5 text-on-accent">I added a Redis cache in front of the ledger.</p></div>
              <div className="mr-4"><div className="mb-1 font-mono text-[10px] text-mute">Interviewer</div><p className="bg-raised p-2.5">Why Redis over an in-process cache?</p></div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-10 -left-6 hidden w-[270px] animate-rise bg-white p-4 text-[#14171A] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.8)] [animation-delay:.5s] lg:block">
        <div className="flex justify-between font-mono text-[10px] text-[#5C6663]"><span>resume.pdf</span><span>page 1 of 1</span></div>
        <div className="mt-3 space-y-2">
          <div className="h-1.5 w-2/5 bg-[#14171A]/20" />
          <p className="text-[12.5px] leading-5"><span className="marker marker-anim">Cut p95 latency by 40% on the payments service</span> (Go, Redis).</p>
          <div className="h-1.5 w-3/5 bg-[#14171A]/10" />
        </div>
      </div>

      <div className="absolute -right-4 -top-8 hidden animate-rise items-center gap-4 border border-line-strong bg-surface p-4 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.8)] [animation-delay:1.1s] md:flex">
        <div className="font-display text-6xl font-extrabold leading-[0.8] tracking-tight text-warn">72</div>
        <div>
          <div className="font-mono text-[11px] text-mute">Report at the end</div>
          <div className="mt-1 text-sm font-semibold text-warn">Lean Hire</div>
        </div>
      </div>
    </div>
  );
}

function Hero({ onStart }) {
  return (
    <section id="top" className="overflow-x-clip border-b border-line pt-14">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 pb-28 pt-16 md:px-8 md:pt-24 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <div>
          <p className="inline-flex items-center gap-2 border border-line-strong px-3 py-1.5 font-mono text-xs text-mute"><span className="h-1.5 w-1.5 bg-accent" /> Free, open source, runs in your browser</p>
          <h1 className="mt-7 font-display text-[64px] font-extrabold leading-[0.88] tracking-tight md:text-[96px]">Rehearse the interview you&rsquo;re actually going to get.</h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-mute">
            Upload your resume. Panelist questions you out loud on your own projects for twelve turns, then scores you the way a hiring committee would.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button onClick={onStart} className="btn btn-primary !px-6 !py-4"><Mic size={16} /> Start an interview</button>
            <a href={DEMO} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !px-6 !py-4"><Play size={14} /> Watch the demo</a>
          </div>
          <p className="mt-5 text-sm text-mute">No account. About ten minutes. You will need a microphone.</p>
        </div>
        <ProductWindow />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Product                                                            */
/* ------------------------------------------------------------------ */

function Feature({ title, body, points, children }) {
  return (
    <div className="flex flex-col bg-surface">
      <div className="border-b border-line bg-raised/40 p-6 md:p-8" aria-hidden="true">{children}</div>
      <div className="p-6 md:p-8">
        <h3 className="font-display text-3xl font-bold leading-[1] tracking-tight">{title}</h3>
        <p className="mt-3 max-w-md leading-relaxed text-mute">{body}</p>
        <ul className="mt-5 space-y-2 text-[15px]">
          {points.map((p) => <li key={p} className="flex gap-3"><Check size={15} className="mt-1 shrink-0 text-accent" />{p}</li>)}
        </ul>
      </div>
    </div>
  );
}

function VisResume() {
  return (
    <div className="grid items-center gap-4 sm:grid-cols-2">
      <div className="bg-white p-4 text-[#14171A]">
        <div className="h-1.5 w-1/3 bg-[#14171A]/20" />
        <p className="mt-3 text-[12.5px] leading-6"><span className="marker">Reduced p95 latency 40% (Go, Redis)</span></p>
        <div className="mt-2 h-1.5 w-1/2 bg-[#14171A]/10" />
        <p className="mt-3 text-[12.5px] leading-6"><span className="marker">Led the move to an event queue</span></p>
        <div className="mt-2 h-1.5 w-2/3 bg-[#14171A]/10" />
      </div>
      <div className="space-y-2.5 text-sm">
        <div className="bg-accent p-3 font-medium leading-snug text-on-accent">What did you measure, and what did you rule out first?</div>
        <div className="border border-line bg-surface p-3 leading-snug">Why a queue instead of a scheduled job?</div>
      </div>
    </div>
  );
}

function VisVoice() {
  const nodes = [[Mic, 'Your microphone', 'MediaRecorder'], [Waves, 'Whisper', 'speech to text'], [Cpu, 'Llama 3.1', 'writes the next question'], [Volume2, 'Your speakers', 'SpeechSynthesis']];
  return (
    <div>
      {nodes.map(([Icon, t, s], i) => (
        <div key={t}>
          <div className="flex items-center gap-3 border border-line bg-surface p-2.5">
            <span className="grid h-8 w-8 place-items-center bg-accent/15 text-accent"><Icon size={15} /></span>
            <div><div className="text-sm font-semibold leading-none">{t}</div><div className="mt-1 font-mono text-[11px] text-mute">{s}</div></div>
            {i === 0 && <Bars n={12} className="ml-auto h-5" />}
          </div>
          {i < nodes.length - 1 && <div className="ml-[22px] h-2.5 w-px bg-line-strong" />}
        </div>
      ))}
    </div>
  );
}

function VisThread() {
  return (
    <div className="space-y-2.5 text-sm">
      <div className="max-w-[85%] border border-line bg-surface px-4 py-2.5">Describe the cache layer.</div>
      <div className="ml-auto max-w-[85%] bg-fg px-4 py-2.5 text-base">We used Redis for speed.</div>
      <div className="max-w-[85%] bg-accent px-4 py-2.5 font-medium text-on-accent">Why Redis over an in-process cache?</div>
      <p className="font-mono text-[11px] text-mute">A vague answer gets a sharper question.</p>
    </div>
  );
}

function VisReport() {
  return (
    <div className="border border-line bg-surface p-5">
      <div className="flex items-end gap-4">
        <div className="font-display text-7xl font-extrabold leading-[0.8] tracking-tight text-warn">72</div>
        <div><div className="font-mono text-[11px] text-mute">Hiring verdict</div><div className="mt-1.5 inline-block border border-warn/50 bg-warn/10 px-2.5 py-1 font-mono text-xs text-warn">Lean Hire</div></div>
      </div>
      <div className="mt-5 space-y-3">
        {[['Depth', 82], ['Clarity', 64], ['Ownership', 48]].map(([k, v]) => (
          <div key={k}>
            <div className="flex justify-between font-mono text-[11px] text-mute"><span>{k}</span><span>{v}%</span></div>
            <div className="mt-1.5 h-1.5 bg-fg/10"><div className={`h-full ${barTone(v)}`} style={{ width: `${v}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Inside a turn                                                      */
/* ------------------------------------------------------------------ */

function Sequence() {
  const lanes = [['Browser', 90], ['Edge function', 310], ['Whisper', 530], ['Llama 3.1', 700]];
  const msgs = [
    [90, 310, 124, '1 POST /transcribe · audio', false, true],
    [310, 530, 160, '2 audio', false, false],
    [530, 310, 196, '3 transcript', true, false],
    [310, 90, 232, '{ text }', true, false],
    [90, 310, 280, '4 POST /chat · history+resume', false, true],
    [310, 700, 316, '5 prompt', false, false],
    [700, 310, 352, '6 next question', true, false],
    [310, 90, 388, '{ reply }', true, false],
  ];
  return (
    <div className="card overflow-x-auto p-4 md:p-6">
      <svg viewBox="0 0 790 470" className="mx-auto min-w-[720px] text-mute" role="img" aria-label="Sequence diagram of one answer. The browser posts audio to an edge function, which asks Whisper for a transcript. The browser then posts the history to the chat endpoint, where Llama 3.1 writes the next question, and the browser speaks it.">
        <defs>
          <marker id="seq-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor" /></marker>
          <marker id="seq-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className="fill-accent" /></marker>
        </defs>
        {lanes.map(([name, x]) => (
          <g key={name}>
            <rect x={x - 62} y="14" width="124" height="34" rx="2" className="fill-raised stroke-line-strong" />
            <text x={x} y="36" textAnchor="middle" className="fill-fg font-sans" fontSize="12.5" fontWeight="600">{name}</text>
            <line x1={x} x2={x} y1="52" y2="440" className="stroke-line-strong" strokeDasharray="3 5" />
          </g>
        ))}
        {msgs.map(([a, b, y, label, dashed, acc], i) => (
          <g key={i}>
            <line x1={a} y1={y} x2={b + (b > a ? -2 : 2)} y2={y} strokeWidth="1.6" strokeDasharray={dashed ? '4 4' : undefined} className={acc ? 'stroke-accent' : 'stroke-mute'} markerEnd={`url(#${acc ? 'seq-b' : 'seq-a'})`} />
            <text x={(a + b) / 2} y={y - 8} textAnchor="middle" className={`font-mono ${acc ? 'fill-fg' : 'fill-mute'}`} fontSize="11">{label}</text>
          </g>
        ))}
        <rect x="14" y="418" width="230" height="30" rx="2" className="fill-accent/10 stroke-accent/50" />
        <text x="129" y="437" textAnchor="middle" className="fill-accent font-mono" fontSize="11">7 speechSynthesis.speak(reply)</text>
      </svg>
    </div>
  );
}

function StateFlow() {
  const S = [['Your turn', 'Press Space or Answer', 'bg-accent'], ['Recording', 'Press Space again to submit', 'bg-bad'], ['Transcribing', 'POST /api/transcribe', 'bg-warn'], ['Thinking', 'POST /api/chat', 'bg-warn'], ['Speaking', 'The reply is read aloud', 'bg-accent']];
  return (
    <ol className="flex flex-wrap items-center gap-2">
      {S.map(([n, d, dot], i) => (
        <li key={n} className="flex items-center gap-2">
          <div className="border border-line bg-surface px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold"><span className={`h-2 w-2 ${dot}`} />{n}</div>
            <div className="mt-1 font-mono text-[11px] text-mute">{d}</div>
          </div>
          {i < S.length - 1 ? <ChevronRight size={16} className="text-mute" /> : <RotateCcw size={15} className="text-mute" />}
        </li>
      ))}
    </ol>
  );
}

function ExitDiagram() {
  const triggers = [['The clock hits 0:00', 'Wall time, checked every 500 ms'], ['The interviewer signs off', 'Reply contains "concludes our interview", then a 4 s pause'], ['You press End', 'Needs at least one answer']];
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center">
      <div className="space-y-2 md:w-80">
        {triggers.map(([t, d]) => (
          <div key={t} className="card px-4 py-3"><div className="text-sm font-semibold">{t}</div><div className="mt-0.5 font-mono text-[11px] text-mute">{d}</div></div>
        ))}
      </div>
      <ChevronRight className="hidden shrink-0 text-mute md:block" size={20} />
      <div className="bg-accent px-5 py-4 text-on-accent"><div className="font-mono text-sm font-semibold">finish(history)</div><div className="mt-1 text-xs opacity-80">A ref guard makes it run once</div></div>
      <ChevronRight className="hidden shrink-0 text-mute md:block" size={20} />
      <div className="card px-5 py-4"><div className="font-mono text-sm">POST /api/feedback</div><div className="mt-1 text-xs text-mute">Then the report screen</div></div>
    </div>
  );
}

const INSIDE = [
  {
    id: 'lifecycle', title: 'Request lifecycle',
    lede: 'One answer costs two round trips: transcribe, then chat. The browser holds all the state and the functions are plain request-in, response-out, so any call can be retried on its own.',
    visual: <Sequence />,
    notes: ['There are no session ids or cookies. The full history[] rides in every /api/chat body.', 'Audio is posted as multipart and is not written to a database.', 'The first chat call sends an empty history, and the model opens the interview.'],
  },
  {
    id: 'state', title: 'Client state machine',
    lede: 'The interview screen is a small state machine. Two flags, processing and speaking, lock the controls, which is why you cannot talk over the interviewer or double-submit an answer.',
    visual: <div className="space-y-5"><StateFlow /><CodeBlock file="InterviewChat.jsx, excerpt">{STATE_CODE}</CodeBlock></div>,
    notes: ['The status line is derived from the flags. It is never stored separately.', 'Refs mirror the latest values, so timers and async callbacks never read stale state.', 'Replay and Skip voice are only enabled when they cannot collide with recording.'],
  },
  {
    id: 'context', title: 'Context assembly',
    lede: 'Your resume text is the grounding document. Setup appends optional preferences to it once, before the session starts, so target role and difficulty travel with the resume instead of needing their own field.',
    visual: <CodeBlock file="Setup.jsx, excerpt">{CTX_CODE}</CodeBlock>,
    notes: ['You see the extracted text before anything starts, so a bad parse is caught early.', 'Tough mode is a prompt instruction, not a different model or endpoint.', 'Very short resumes trigger a warning, because generic input gives generic questions.'],
  },
  {
    id: 'voice', title: 'Voice pipeline',
    lede: 'Capture happens in the browser, transcription on the server, and speech output back in the browser. Panelist runs no text-to-speech service of its own.',
    visual: <CodeBlock file="InterviewChat.jsx, excerpt">{VOICE_CODE}</CodeBlock>,
    notes: ['Mic tracks are stopped the moment recording ends, so the browser indicator turns off.', 'An empty transcript becomes a prompt to try again, not a blank turn in the history.', 'The interviewer speaks through your speakers, so headphones keep it out of your next answer.'],
  },
  {
    id: 'exit', title: 'Session clock and the single exit',
    lede: 'A session can end three ways. All three funnel through one guarded function, so the report is requested exactly once no matter which fires first.',
    visual: <div className="space-y-5"><ExitDiagram /><CodeBlock file="InterviewChat.jsx, excerpt">{CLOCK_CODE}</CodeBlock></div>,
    notes: ['Wall-clock time means switching tabs cannot buy you extra minutes.', 'The four-second pause after sign-off lets the last line finish being spoken.', 'Ending early still produces a report, built from the turns so far.'],
  },
  {
    id: 'report', title: 'Report contract',
    lede: 'The feedback endpoint returns one JSON object, and the report screen maps each field straight to a piece of UI. There is no second transformation layer to drift out of sync.',
    visual: (
      <div className="grid gap-5 lg:grid-cols-2">
        <CodeBlock file="POST /api/feedback, response">{REPORT_JSON}</CodeBlock>
        <dl className="divide-y divide-line border border-line bg-surface">
          {REPORT_MAP.map(([k, v]) => (
            <div key={k} className="p-4"><dt className="font-mono text-xs text-accent">{k}</dt><dd className="mt-1.5 text-sm leading-relaxed text-mute">{v}</dd></div>
          ))}
        </dl>
      </div>
    ),
    notes: ['Scores are relative coaching signals from a language model, not a prediction.', 'The score scale is detected, so a model that answers out of 10 still renders correctly.', 'The report prints in light mode and can be copied as plain text.'],
  },
  {
    id: 'failure', title: 'Failure handling',
    lede: 'Every network or permission failure has a visible message and a way out. None of them silently end the session.',
    visual: (
      <div className="card overflow-hidden">
        <div className="hidden grid-cols-[1fr_1.3fr_1.2fr] gap-6 border-b border-line bg-raised px-5 py-3 font-mono text-xs text-mute md:grid"><span>What goes wrong</span><span>What you see</span><span>What to do</span></div>
        <div className="divide-y divide-line">
          {FAILURES.map(([a, b, c]) => (
            <div key={a} className="grid gap-1 px-5 py-4 text-sm md:grid-cols-[1fr_1.3fr_1.2fr] md:gap-6"><span className="font-semibold">{a}</span><span className="text-mute">{b}</span><span className="text-mute">{c}</span></div>
          ))}
        </div>
      </div>
    ),
    notes: [],
  },
];

function Inside() {
  const active = useSpy(INSIDE.map((a) => a.id));
  return (
    <div className="grid gap-12 lg:grid-cols-[210px_1fr] lg:gap-16">
      <aside className="hidden lg:block">
        <div className="sticky top-24">
          <p className="text-sm font-semibold">On this page</p>
          <ul className="mt-4 border-l border-line">
            {INSIDE.map((a) => (
              <li key={a.id}>
                <a href={`#${a.id}`} className={`-ml-px block border-l-2 py-1.5 pl-4 text-sm transition ${active === a.id ? 'border-accent font-semibold text-fg' : 'border-transparent text-mute hover:text-fg'}`}>{a.title}</a>
              </li>
            ))}
          </ul>
          <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-1 text-sm text-accent hover:underline">Read the source <ArrowUpRight size={14} /></a>
        </div>
      </aside>
      <div className="min-w-0 divide-y divide-line">
        {INSIDE.map((a, i) => (
          <article key={a.id} id={a.id} className={`scroll-mt-24 ${i === 0 ? 'pb-16' : 'py-16'}`}>
            <h3 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">{a.title}</h3>
            <p className="mt-3 max-w-2xl leading-relaxed text-mute">{a.lede}</p>
            <div className="mt-8">{a.visual}</div>
            {a.notes.length > 0 && (
              <ul className="mt-8 space-y-3 border-l-2 border-accent pl-5">
                {a.notes.map((n) => <li key={n} className="max-w-2xl text-sm leading-relaxed text-mute">{n}</li>)}
              </ul>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Endpoints                                                          */
/* ------------------------------------------------------------------ */

function ApiExplorer() {
  const [i, setI] = useState(0);
  const e = API[i];
  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      <div role="tablist" aria-label="Endpoints" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {API.map((x, idx) => (
          <button key={x.path} role="tab" aria-selected={i === idx} onClick={() => setI(idx)}
            className={`shrink-0 border p-4 text-left transition lg:shrink ${i === idx ? 'border-accent bg-accent/10' : 'border-line bg-surface hover:border-line-strong'}`}>
            <span className="bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent">POST</span>
            <span className="ml-2 font-mono text-xs">{x.path}</span>
            <div className="mt-2 text-sm text-mute">{x.title}</div>
          </button>
        ))}
      </div>
      <div className="code-surface min-w-0 overflow-hidden rounded border" key={e.path}>
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white/70">POST</span>
          <span className="font-mono text-xs text-white/80">{e.path}</span>
          <span className="ml-auto bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">200 OK</span>
        </div>
        <div className="grid gap-px bg-white/10 md:grid-cols-2">
          <div className="min-w-0 bg-[#070909] p-5"><p className="mb-3 font-mono text-xs text-white/45">Request</p><pre className="overflow-x-auto font-mono text-[12px] leading-[1.7]"><code>{e.req}</code></pre></div>
          <div className="min-w-0 bg-[#070909] p-5"><p className="mb-3 font-mono text-xs text-white/45">Response</p><pre className="overflow-x-auto font-mono text-[12px] leading-[1.7] text-emerald-200/90"><code>{e.res}</code></pre></div>
        </div>
        <p className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-white/60">{e.notes}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Landing({ onStart }) {
  return (
    <div className="min-h-screen">
      <Nav onStart={onStart} />
      <Hero onStart={onStart} />

      <div className="border-b border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-9 gap-y-3 px-5 py-6 text-sm text-mute md:px-8">
          <span className="font-semibold text-fg">Built with</span>
          {STRIP.map((s) => <span key={s} className="font-mono text-xs">{s}</span>)}
        </div>
      </div>

      <Section id="product" title="A real interview loop, minus the scheduling." sub="Everything a first-round screen does, tuned for practice: specific questions, spoken answers, honest scoring.">
        <div className="grid gap-px border border-line bg-line lg:grid-cols-2">
          <Feature title="Questions from your own resume" body="The interviewer picks out your projects, stack choices and claims, then asks about the parts that are easiest to bluff." points={['Reads the PDF you upload', 'Asks about specifics, not generic prompts', 'Harder when your resume is more detailed']}><VisResume /></Feature>
          <Feature title="Speak your answers, hear the follow-up" body="Practice the thing you will actually do. You talk, the interviewer talks back, and the transcript builds beside you." points={['Press Space to start and stop', 'A live transcript, and a replay for any question', 'Nothing is recorded or kept']}><VisVoice /></Feature>
          <Feature title="Follow-ups that follow you" body="The whole conversation is sent each turn, so a vague answer gets a sharper next question instead of the next item on a list." points={['Full history on every turn', 'Standard or tough mode', 'Tough mode pushes back on vague answers']}><VisThread /></Feature>
          <Feature title="A report with a verdict" body="When the session ends you get an overall score, a per-skill breakdown, what worked and the gaps to close." points={['Copy it as text or save it as a PDF', 'End early and you still get a report', 'Scores are coaching signals, not predictions']}><VisReport /></Feature>
        </div>
      </Section>

      <section className="border-b border-line bg-surface">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-y-10 px-5 py-14 md:grid-cols-4 md:px-8">
          {[['12', 'questions per session'], ['10:00', 'hard time cap'], ['4', 'API endpoints'], ['0', 'records stored']].map(([n, l], i) => (
            <div key={l} className={`md:px-8 ${i > 0 ? 'md:border-l md:border-line' : 'md:pl-0'}`}>
              <dt className="font-display text-7xl font-extrabold leading-[0.9] tracking-tight">{n}</dt>
              <dd className="mt-2 text-sm text-mute">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Section id="how" title="From PDF to verdict in ten minutes.">
        <ol className="grid gap-px border border-line bg-line md:grid-cols-3">
          {STEPS.map(([t, d, tag], i) => (
            <li key={t} className="bg-surface p-8">
              <span className="font-display text-7xl font-extrabold leading-[0.8] tracking-tight text-accent">{i + 1}</span>
              <h3 className="mt-6 font-display text-3xl font-bold tracking-tight">{t}</h3>
              <p className="mt-3 leading-relaxed text-mute">{d}</p>
              <code className="mt-5 inline-block bg-raised px-2 py-1 font-mono text-[11px] text-mute">{tag}</code>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="inside" className="bg-surface" title="Inside a turn." sub="One React client owns the session. Four stateless functions do the heavy lifting. These are the parts worth knowing about, with the real code behind each.">
        <Inside />
      </Section>

      <Section id="api" title="Four endpoints. That is the whole server." sub="Every route is a POST. Pick one to see a request and the response it returns.">
        <ApiExplorer />
      </Section>

      <Section id="stack" className="bg-surface" title="Few parts, none of them hidden." sub="Few dependencies. The interesting parts are written by hand so every behavior can be explained.">
        <div className="divide-y divide-line border-y border-line">
          {STACK.map(([layer, blurb, items]) => (
            <div key={layer} className="grid gap-6 py-8 md:grid-cols-[220px_1fr]">
              <div><h3 className="font-display text-3xl font-bold tracking-tight">{layer}</h3><p className="mt-1 text-sm text-mute">{blurb}</p></div>
              <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-3">
                {items.map(([n, d]) => (
                  <div key={n}><dt className="text-sm font-semibold">{n}</dt><dd className="mt-0.5 text-sm text-mute">{d}</dd></div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Section>

      <Section id="tradeoffs" title="What each choice costs." sub="Every system is a set of choices. Here are the ones that shaped Panelist, and what each one gives up.">
        <div className="divide-y divide-line border-y border-line">
          {DECISIONS.map(([t, gain, cost]) => (
            <div key={t} className="grid gap-4 py-8 md:grid-cols-[1.1fr_1fr_1fr] md:gap-10">
              <h3 className="font-display text-2xl font-bold leading-tight tracking-tight">{t}</h3>
              <p className="leading-relaxed text-mute"><span className="mb-1 block font-mono text-xs text-good">You get</span>{gain}</p>
              <p className="leading-relaxed text-mute"><span className="mb-1 block font-mono text-xs text-warn">It costs</span>{cost}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="cases" className="bg-surface" title="Made for people with a date on the calendar.">
        <div className="grid gap-px border border-line bg-line md:grid-cols-3">
          {CASES.map(([t, d]) => (
            <div key={t} className="bg-base p-8"><h3 className="font-display text-3xl font-bold tracking-tight">{t}</h3><p className="mt-3 leading-relaxed text-mute">{d}</p></div>
          ))}
        </div>
      </Section>

      <Section id="faq" title="Common questions.">
        <div className="grid gap-x-16 md:grid-cols-2 md:items-start">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-t border-line py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <span className="grid h-7 w-7 shrink-0 place-items-center border border-line-strong text-mute transition group-open:rotate-45 group-open:border-accent group-open:bg-accent group-open:text-on-accent"><Plus size={14} /></span>
              </summary>
              <p className="mt-3 max-w-md leading-relaxed text-mute">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="bg-accent text-on-accent">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-20 md:flex-row md:items-end md:justify-between md:px-8 md:py-28">
          <div>
            <h2 className="max-w-3xl font-display text-6xl font-extrabold leading-[0.88] tracking-tight md:text-[104px]">Your next interview starts with this one.</h2>
            <p className="mt-6 max-w-md text-lg opacity-80">Upload a PDF, grab headphones, and give it ten minutes.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={onStart} className="btn !bg-[#0B0D0E] !px-6 !py-4 !text-[#C8FF2E] hover:!brightness-125"><Mic size={16} /> Start an interview</button>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="btn !border !border-current !px-6 !py-4">View source <ArrowUpRight size={14} /></a>
          </div>
        </div>
      </section>

      <footer>
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_1fr_1fr] md:px-8">
          <div><Logo /><p className="mt-4 max-w-xs text-sm text-mute">Voice mock interviews built from your resume.</p></div>
          <div>
            <p className="text-sm font-semibold">Product</p>
            <ul className="mt-4 space-y-2 text-sm text-mute">{NAV.map(([l, id]) => <li key={id}><a href={`#${id}`} className="hover:text-fg">{l}</a></li>)}</ul>
          </div>
          <div>
            <p className="text-sm font-semibold">Project</p>
            <ul className="mt-4 space-y-2 text-sm text-mute">
              <li><a href={GITHUB} target="_blank" rel="noopener noreferrer" className="hover:text-fg">GitHub</a></li>
              <li><a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="hover:text-fg">Built by Akshat Pandey</a></li>
              <li><a href={DEMO} target="_blank" rel="noopener noreferrer" className="hover:text-fg">Demo video</a></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 border-t border-line px-5 py-6 font-mono text-xs text-mute md:px-8">
          <span>&copy; 2026 Panelist. Built by Akshat Pandey.</span>
          <span>Free and open source</span>
        </div>
      </footer>
    </div>
  );
}