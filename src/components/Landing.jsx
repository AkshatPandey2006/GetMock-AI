import { useState, useEffect } from 'react';
import { Play, Mic, Plus, Check, ArrowUpRight, Waves, Cpu, Volume2, ChevronRight, RotateCcw } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { Orb, Bars, Ticks } from './ui';

const DEMO = 'https://www.youtube.com/watch?v=v5XQAeYzch4';
const GITHUB = 'https://github.com/AkshatPandey2006/GetMock-AI';
const LINKEDIN = 'https://www.linkedin.com/in/akshatpandey2006/';

const NAV = [['Product', 'product'], ['How it works', 'how'], ['Engineering', 'engineering'], ['API', 'api'], ['Stack', 'stack'], ['FAQ', 'faq']];
const STRIP = ['React', 'Vite', 'Tailwind CSS', 'Whisper', 'Llama 3.1', 'MediaRecorder', 'Web Speech API', 'Vercel Functions'];

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */

function Ring({ pct, size = 80, stroke = 8, color = 'rgb(var(--accent))', children }) {
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--fg) / 0.1)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

const barTone = (v) => (v >= 75 ? 'bg-good' : v >= 50 ? 'bg-warn' : 'bg-bad');

function Section({ id, title, sub, children, className = '' }) {
  return (
    <section id={id} className={className}>
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <div className="grid gap-6 md:grid-cols-[1.25fr_1fr] md:items-end md:gap-16">
          <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.035em] md:text-[56px]">{title}</h2>
          {sub && <p className="text-lg leading-relaxed text-mute">{sub}</p>}
        </div>
        <div className="mt-16 md:mt-20">{children}</div>
      </div>
    </section>
  );
}

function CodeBlock({ file, children }) {
  const lines = children.split('\n');
  return (
    <div className="code-surface overflow-hidden rounded-2xl border">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
        <i className="h-2 w-2 rounded-full bg-white/20" /><i className="h-2 w-2 rounded-full bg-white/20" /><i className="h-2 w-2 rounded-full bg-white/20" />
        <span className="ml-2 font-mono text-[11px] text-white/45">{file}</span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.75]">
        <code>
          {lines.map((l, i) => (
            <div key={i} className="flex">
              <span className="mr-5 w-5 shrink-0 select-none text-right text-white/25">{i + 1}</span>
              <span className={l.trim().startsWith('//') ? 'text-white/45' : ''}>{l || ' '}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Nav + hero                                                         */
/* ------------------------------------------------------------------ */

function Nav({ onStart }) {
  return (
    <header className="fixed inset-x-0 top-3 z-40 px-3 sm:px-6">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full border border-line bg-surface/85 pl-5 pr-2 backdrop-blur-xl">
        <a href="#top" aria-label="Panelist home"><Logo /></a>
        <nav className="hidden items-center gap-1 text-sm text-mute lg:flex">
          {NAV.map(([l, id]) => (
            <a key={id} href={`#${id}`} className="rounded-full px-3 py-1.5 transition hover:bg-fg/5 hover:text-fg">{l}</a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="btn btn-ghost hidden !py-2 sm:inline-flex">GitHub</a>
          <button onClick={onStart} className="btn btn-primary !py-2">Start free</button>
        </div>
      </div>
    </header>
  );
}

/* The one orchestrated moment: the pen marks a claim, the panelist asks about it, then the mic opens. */
function HeroStage() {
  return (
    <div className="relative" aria-hidden="true">
      <div className="overflow-hidden rounded-[28px] border border-line bg-surface shadow-float">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-2.5 text-sm font-medium"><Orb size={22} live /> Panelist is speaking</div>
          <div className="flex items-center gap-4 text-sm text-mute">
            <span>Question 5 of 12</span>
            <span className="font-mono text-fg">7:42</span>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <div className="rounded-xl bg-white p-4 text-[#14162B] ring-1 ring-black/5 sm:p-5">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6B7088]"><span>resume.pdf</span><span>page 1 of 1</span></div>
            <div className="mt-3 space-y-2.5">
              <div className="h-1.5 w-2/5 rounded bg-[#14162B]/15" />
              <div className="h-1.5 w-4/5 rounded bg-[#14162B]/10" />
              <p className="pt-1 text-[13.5px] leading-6">
                <span className="marker marker-anim">Cut p95 latency by 40% on the payments service</span> (Go, Redis).
              </p>
              <div className="h-1.5 w-3/5 rounded bg-[#14162B]/10" />
            </div>
          </div>

          <div className="ml-auto mt-5 max-w-[90%] animate-rise rounded-2xl rounded-tr-md bg-accent p-4 text-[15px] font-medium leading-snug text-on-accent [animation-delay:1.3s]">
            You cut p95 latency by 40% on the payments service. What did you measure, and what did you rule out first?
          </div>

          <div className="mt-6 flex animate-rise items-center gap-4 [animation-delay:2s]">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-fg text-surface"><Mic size={20} /></span>
            <Bars n={32} className="h-8 flex-1" />
            <span className="kbd">Space</span>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-7 -left-3 hidden animate-rise items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-float [animation-delay:2.6s] md:flex">
        <Ring pct={72} size={56} stroke={6} color="rgb(var(--warn))"><span className="font-display text-lg font-semibold">72</span></Ring>
        <div>
          <div className="text-xs text-mute">Your report, at the end</div>
          <div className="mt-0.5 text-sm font-semibold text-warn">Lean Hire</div>
        </div>
      </div>
    </div>
  );
}

function Hero({ onStart }) {
  return (
    <section id="top" className="relative pt-32 md:pt-44">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 pb-28 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div>
          <h1 className="font-display text-[48px] font-semibold leading-[0.98] tracking-[-0.045em] md:text-[78px]">
            Rehearse the interview you&rsquo;re actually going to get.
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-mute">
            Panelist reads your resume, questions you out loud on your own projects for twelve turns, then scores you the way a hiring committee would. It runs in your browser.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button onClick={onStart} className="btn btn-primary !px-6 !py-3.5 !text-base"><Mic size={17} /> Start an interview</button>
            <a href={DEMO} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !px-6 !py-3.5 !text-base"><Play size={14} /> Watch the demo</a>
          </div>
          <p className="mt-5 text-sm text-mute">Free and open source. No account. About ten minutes, and you will need a microphone.</p>
        </div>
        <HeroStage />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Product                                                            */
/* ------------------------------------------------------------------ */

function Row({ title, body, points, flip, children }) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-24">
      <div className={flip ? 'lg:order-2' : ''}>
        <h3 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.03em] md:text-[40px]">{title}</h3>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-mute">{body}</p>
        <ul className="mt-6 space-y-2.5 text-[15px]">
          {points.map((p) => (
            <li key={p} className="flex gap-3"><Check size={16} className="mt-1 shrink-0 text-accent" />{p}</li>
          ))}
        </ul>
      </div>
      <div className={`rounded-[28px] bg-raised p-6 md:p-10 ${flip ? 'lg:order-1' : ''}`} aria-hidden="true">{children}</div>
    </div>
  );
}

function VisResume() {
  return (
    <div className="grid items-center gap-5 sm:grid-cols-[1fr_1fr]">
      <div className="rounded-xl bg-white p-4 text-[#14162B] ring-1 ring-black/5">
        <div className="h-1.5 w-1/3 rounded bg-[#14162B]/15" />
        <div className="mt-2.5 h-1.5 w-3/4 rounded bg-[#14162B]/10" />
        <p className="mt-3 text-[12.5px] leading-6"><span className="marker">Reduced p95 latency 40% (Go, Redis)</span></p>
        <div className="mt-2 h-1.5 w-1/2 rounded bg-[#14162B]/10" />
        <p className="mt-3 text-[12.5px] leading-6"><span className="marker">Led the move to an event queue</span></p>
        <div className="mt-2 h-1.5 w-2/3 rounded bg-[#14162B]/10" />
      </div>
      <div className="space-y-3">
        <div className="rounded-2xl rounded-bl-md bg-accent p-3.5 text-sm font-medium leading-snug text-on-accent">What did you measure, and what did you rule out first?</div>
        <div className="rounded-2xl rounded-bl-md border border-line bg-surface p-3.5 text-sm leading-snug">Why a queue instead of a scheduled job?</div>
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
          <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/10 text-accent"><Icon size={16} /></span>
            <div>
              <div className="text-sm font-medium leading-none">{t}</div>
              <div className="mt-1 text-xs text-mute">{s}</div>
            </div>
            {i === 0 && <Bars n={14} className="ml-auto h-5" />}
          </div>
          {i < nodes.length - 1 && <div className="ml-[26px] h-3 w-px bg-line-strong" />}
        </div>
      ))}
    </div>
  );
}

function VisThread() {
  return (
    <div className="space-y-3 text-sm">
      <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-line bg-surface px-4 py-2.5">Describe the cache layer.</div>
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md bg-fg px-4 py-2.5 text-surface">We used Redis for speed.</div>
      <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-accent px-4 py-2.5 font-medium text-on-accent">Why Redis over an in-process cache?</div>
      <p className="pl-1 text-xs text-mute">A vague answer gets a sharper question.</p>
    </div>
  );
}

function VisReport() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-center gap-5">
        <Ring pct={72} size={92} stroke={9} color="rgb(var(--warn))"><span className="font-display text-3xl font-semibold">72</span></Ring>
        <div>
          <div className="text-sm text-mute">Hiring verdict</div>
          <div className="mt-1.5 inline-block rounded-full border border-warn/40 bg-warn/10 px-3 py-1 text-sm font-medium text-warn">Lean Hire</div>
        </div>
      </div>
      <div className="mt-6 space-y-3.5">
        {[['Depth', 82], ['Clarity', 64], ['Ownership', 48]].map(([k, v]) => (
          <div key={k}>
            <div className="flex justify-between text-xs text-mute"><span>{k}</span><span className="font-mono">{v}%</span></div>
            <div className="mt-1.5 h-1.5 rounded-full bg-fg/10"><div className={`h-full rounded-full ${barTone(v)}`} style={{ width: `${v}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Engineering                                                        */
/* ------------------------------------------------------------------ */

function Sequence() {
  const lanes = [['Browser', 90], ['Edge function', 310], ['Whisper', 530], ['Llama 3.1', 700]];
  // [fromX, toX, y, label, dashed (a return), accent (a call from the browser)]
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
      <svg viewBox="0 0 790 470" className="mx-auto min-w-[720px] text-mute" role="img" aria-label="Sequence diagram of one answer. The browser posts audio to an edge function, which asks Whisper for a transcript, then the browser posts the history to the chat endpoint, where Llama 3.1 writes the next question, and the browser speaks it.">
        <defs>
          <marker id="seq-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor" /></marker>
          <marker id="seq-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className="fill-accent" /></marker>
        </defs>
        {lanes.map(([name, x]) => (
          <g key={name}>
            <rect x={x - 62} y="14" width="124" height="34" rx="17" className="fill-surface stroke-line-strong" />
            <text x={x} y="36" textAnchor="middle" className="fill-fg font-sans" fontSize="12.5" fontWeight="500">{name}</text>
            <line x1={x} x2={x} y1="52" y2="440" className="stroke-line-strong" strokeDasharray="3 5" />
          </g>
        ))}
        {msgs.map(([a, b, y, label, dashed, acc], i) => (
          <g key={i}>
            <line x1={a} y1={y} x2={b + (b > a ? -2 : 2)} y2={y} strokeWidth="1.6" strokeDasharray={dashed ? '4 4' : undefined} className={acc ? 'stroke-accent' : 'stroke-mute'} markerEnd={`url(#${acc ? 'seq-b' : 'seq-a'})`} />
            <text x={(a + b) / 2} y={y - 8} textAnchor="middle" className={`font-mono ${acc ? 'fill-fg' : 'fill-mute'}`} fontSize="11">{label}</text>
          </g>
        ))}
        <rect x="14" y="418" width="212" height="30" rx="15" className="fill-accent/10 stroke-accent/40" />
        <text x="120" y="437" textAnchor="middle" className="fill-accent font-mono" fontSize="11">7 speechSynthesis.speak(reply)</text>
      </svg>
    </div>
  );
}

function StateFlow() {
  const S = [
    ['Your turn', 'Press Space or Answer', 'bg-accent'],
    ['Recording', 'Press Space again to submit', 'bg-bad'],
    ['Transcribing', 'POST /api/transcribe', 'bg-warn'],
    ['Thinking', 'POST /api/chat', 'bg-warn'],
    ['Speaking', 'The reply is read aloud', 'bg-accent'],
  ];
  return (
    <div className="card p-5">
      <ol className="flex flex-wrap items-center gap-2">
        {S.map(([n, d, dot], i) => (
          <li key={n} className="flex items-center gap-2">
            <div className="rounded-xl bg-raised px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-medium"><span className={`h-2 w-2 rounded-full ${dot}`} />{n}</div>
              <div className="mt-1 text-xs text-mute">{d}</div>
            </div>
            {i < S.length - 1 ? <ChevronRight size={16} className="text-mute" /> : <RotateCcw size={15} className="text-mute" />}
          </li>
        ))}
      </ol>
    </div>
  );
}

function ExitDiagram() {
  const triggers = [
    ['The clock hits 0:00', 'Wall time, checked every 500 ms'],
    ['The interviewer signs off', 'Reply contains "concludes our interview", then a 4 s pause'],
    ['You press End', 'Needs at least one answer'],
  ];
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center">
      <div className="space-y-2 md:w-72">
        {triggers.map(([t, d]) => (
          <div key={t} className="card px-4 py-3">
            <div className="text-sm font-medium">{t}</div>
            <div className="mt-0.5 text-xs text-mute">{d}</div>
          </div>
        ))}
      </div>
      <ChevronRight className="hidden shrink-0 text-mute md:block" size={20} />
      <div className="rounded-2xl bg-accent px-5 py-4 text-on-accent">
        <div className="font-mono text-sm font-medium">finish(history)</div>
        <div className="mt-1 text-xs opacity-80">A ref guard makes it run once</div>
      </div>
      <ChevronRight className="hidden shrink-0 text-mute md:block" size={20} />
      <div className="card px-5 py-4">
        <div className="font-mono text-sm">POST /api/feedback</div>
        <div className="mt-1 text-xs text-mute">Then the report screen</div>
      </div>
    </div>
  );
}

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
  ['overall_score', 'Drawn as a ring. A score of 10 or less is read as out of 10, anything higher as out of 100.'],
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

const ENG = [
  {
    id: 'lifecycle',
    title: 'Request lifecycle',
    lede: 'One answer costs two round trips: transcribe, then chat. The browser holds all the state and the functions are plain request-in, response-out, so any call can be retried on its own.',
    visual: <Sequence />,
    notes: [
      'There are no session ids or cookies. The full history[] rides in every /api/chat body.',
      'Audio is posted as multipart and is not written to a database.',
      'The first chat call sends an empty history, and the model opens the interview.',
    ],
  },
  {
    id: 'state',
    title: 'Client state machine',
    lede: 'The interview screen is a small state machine. Two flags, processing and speaking, lock the controls, which is why you cannot talk over the interviewer or double-submit an answer.',
    visual: (
      <div className="space-y-5">
        <StateFlow />
        <CodeBlock file="InterviewChat.jsx, excerpt">{STATE_CODE}</CodeBlock>
      </div>
    ),
    notes: [
      'The status line is derived from the flags. It is never stored separately.',
      'Refs mirror the latest values, so timers and async callbacks never read stale state.',
      'Replay and Skip voice are only enabled when they cannot collide with recording.',
    ],
  },
  {
    id: 'context',
    title: 'Context assembly',
    lede: 'Your resume text is the grounding document. Setup appends optional preferences to it once, before the session starts, so target role and difficulty travel with the resume instead of needing their own field.',
    visual: <CodeBlock file="Setup.jsx, excerpt">{CTX_CODE}</CodeBlock>,
    notes: [
      'You see the extracted text before anything starts, so a bad parse is caught early.',
      'Tough mode is a prompt instruction, not a different model or endpoint.',
      'Very short resumes trigger a warning, because generic input gives generic questions.',
    ],
  },
  {
    id: 'voice',
    title: 'Voice pipeline',
    lede: 'Capture happens in the browser, transcription on the server, and speech output back in the browser. Panelist runs no text-to-speech service of its own.',
    visual: <CodeBlock file="InterviewChat.jsx, excerpt">{VOICE_CODE}</CodeBlock>,
    notes: [
      'Mic tracks are stopped the moment recording ends, so the browser indicator turns off.',
      'An empty transcript becomes a prompt to try again, not a blank turn in the history.',
      'The interviewer speaks through your speakers, so headphones keep it out of your next answer.',
    ],
  },
  {
    id: 'exit',
    title: 'Session clock and the single exit',
    lede: 'A session can end three ways. All three funnel through one guarded function, so the report is requested exactly once no matter which fires first.',
    visual: (
      <div className="space-y-5">
        <ExitDiagram />
        <CodeBlock file="InterviewChat.jsx, excerpt">{CLOCK_CODE}</CodeBlock>
      </div>
    ),
    notes: [
      'Wall-clock time means switching tabs cannot buy you extra minutes.',
      'The four-second pause after sign-off lets the last line finish being spoken.',
      'Ending early still produces a report, built from the turns so far.',
    ],
  },
  {
    id: 'report',
    title: 'Report contract',
    lede: 'The feedback endpoint returns one JSON object, and the report screen maps each field straight to a piece of UI. There is no second transformation layer to drift out of sync.',
    visual: (
      <div className="grid gap-5 lg:grid-cols-2">
        <CodeBlock file="POST /api/feedback, response">{REPORT_JSON}</CodeBlock>
        <dl className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {REPORT_MAP.map(([k, v]) => (
            <div key={k} className="p-4">
              <dt className="font-mono text-xs text-accent">{k}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-mute">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    ),
    notes: [
      'Scores are relative coaching signals from a language model, not a prediction.',
      'The score scale is detected, so a model that answers out of 10 still renders correctly.',
      'The report prints in light mode and can be copied as plain text.',
    ],
  },
  {
    id: 'failure',
    title: 'Failure handling',
    lede: 'Every network or permission failure has a visible message and a way out. None of them silently end the session.',
    visual: (
      <div className="card overflow-hidden">
        <div className="hidden grid-cols-[1fr_1.3fr_1.2fr] gap-6 border-b border-line bg-raised px-5 py-3 text-xs font-medium text-mute md:grid">
          <span>What goes wrong</span><span>What you see</span><span>What to do</span>
        </div>
        <div className="divide-y divide-line">
          {FAILURES.map(([a, b, c]) => (
            <div key={a} className="grid gap-1 px-5 py-4 text-sm md:grid-cols-[1fr_1.3fr_1.2fr] md:gap-6">
              <span className="font-medium">{a}</span>
              <span className="text-mute">{b}</span>
              <span className="text-mute">{c}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    notes: [],
  },
];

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

function Engineering() {
  const active = useSpy(ENG.map((a) => a.id));
  return (
    <div className="grid gap-12 lg:grid-cols-[200px_1fr] lg:gap-16">
      <aside className="hidden lg:block">
        <div className="sticky top-28">
          <p className="text-sm font-medium">On this page</p>
          <ul className="mt-4 border-l border-line">
            {ENG.map((a) => (
              <li key={a.id}>
                <a href={`#${a.id}`} className={`-ml-px block border-l py-1.5 pl-4 text-sm transition ${active === a.id ? 'border-accent font-medium text-fg' : 'border-transparent text-mute hover:text-fg'}`}>{a.title}</a>
              </li>
            ))}
          </ul>
          <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-1 text-sm text-accent hover:underline">Read the source <ArrowUpRight size={14} /></a>
        </div>
      </aside>

      <div className="min-w-0 divide-y divide-line">
        {ENG.map((a, i) => (
          <article key={a.id} id={a.id} className={`scroll-mt-28 ${i === 0 ? 'pb-16' : 'py-16'}`}>
            <h3 className="font-display text-3xl font-semibold tracking-[-0.03em] md:text-4xl">{a.title}</h3>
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
/*  API explorer                                                       */
/* ------------------------------------------------------------------ */

const API = [
  {
    path: '/api/upload-resume',
    title: 'Resume to text',
    req: `curl -X POST "$APP_URL/api/upload-resume" \\
  -F "resume=@resume.pdf"`,
    res: `{
  "text": "Experience\\nBackend engineer, Acme\\nCut p95 latency by 40%..."
}`,
    notes: 'Multipart upload, PDF only, up to 4 MB. A scanned PDF has no text layer, so nothing comes back and the UI asks for a text-based export.',
  },
  {
    path: '/api/transcribe',
    title: 'Speech to text',
    req: `curl -X POST "$APP_URL/api/transcribe" \\
  -F "audio=@user_voice.wav"`,
    res: `{
  "text": "We cached idempotency keys and rate-limit counters, with a 24 hour TTL."
}`,
    notes: 'Whisper does the transcription. Empty text is not an error, and the UI turns it into a "could not hear anything" prompt.',
  },
  {
    path: '/api/chat',
    title: 'Next interviewer line',
    req: `curl -X POST "$APP_URL/api/chat" \\
  -H "Content-Type: application/json" \\
  -d '{
    "history": [
      { "sender": "ai",   "text": "Walk me through the Redis caching layer." },
      { "sender": "user", "text": "We cached idempotency keys and rate-limit counters." }
    ],
    "resumeText": "..."
  }'`,
    res: `{
  "reply": "What happens on a cache miss during a retry storm?"
}`,
    notes: 'The first call sends an empty history. When the interviewer is done it says the interview concludes, and the client ends the session.',
  },
  {
    path: '/api/feedback',
    title: 'Scored report',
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

function ApiExplorer() {
  const [i, setI] = useState(0);
  const e = API[i];
  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      <div role="tablist" aria-label="Endpoints" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {API.map((x, idx) => (
          <button
            key={x.path}
            role="tab"
            aria-selected={i === idx}
            onClick={() => setI(idx)}
            className={`shrink-0 rounded-2xl border p-4 text-left transition lg:shrink ${i === idx ? 'border-accent bg-accent/5' : 'border-line bg-surface hover:border-line-strong'}`}
          >
            <span className="rounded bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent">POST</span>
            <span className="ml-2 font-mono text-xs">{x.path}</span>
            <div className="mt-2 text-sm text-mute">{x.title}</div>
          </button>
        ))}
      </div>

      <div className="code-surface min-w-0 overflow-hidden rounded-2xl border shadow-float" key={e.path}>
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white/70">POST</span>
          <span className="font-mono text-xs text-white/80">{e.path}</span>
          <span className="ml-auto rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">200 OK</span>
        </div>
        <div className="grid gap-px bg-white/10 md:grid-cols-2">
          <div className="min-w-0 bg-[#0c0e1d] p-5">
            <p className="mb-3 text-xs text-white/45">Request</p>
            <pre className="overflow-x-auto font-mono text-[12px] leading-[1.7]"><code>{e.req}</code></pre>
          </div>
          <div className="min-w-0 bg-[#0c0e1d] p-5">
            <p className="mb-3 text-xs text-white/45">Response</p>
            <pre className="overflow-x-auto font-mono text-[12px] leading-[1.7] text-emerald-200/90"><code>{e.res}</code></pre>
          </div>
        </div>
        <p className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-white/60">{e.notes}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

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
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Landing({ onStart }) {
  return (
    <div className="min-h-screen">
      <Nav onStart={onStart} />
      <Hero onStart={onStart} />

      <div className="border-y border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-9 gap-y-3 px-6 py-6 text-sm text-mute">
          <span className="font-medium text-fg">Built with</span>
          {STRIP.map((s) => <span key={s}>{s}</span>)}
        </div>
      </div>

      <Section id="product" title="A real interview loop, minus the scheduling." sub="Everything a first-round screen does, tuned for practice: specific questions, spoken answers, honest scoring.">
        <div className="space-y-24 md:space-y-36">
          <Row title="Questions from your own resume" body="The interviewer picks out your projects, stack choices and claims, then asks about the parts that are easiest to bluff." points={['Reads the PDF you upload', 'Asks about specifics, not generic prompts', 'Harder when your resume is more detailed']}>
            <VisResume />
          </Row>
          <Row flip title="Speak your answers, hear the follow-up" body="Practice the thing you will actually do. You talk, the interviewer talks back, and the transcript builds beside you." points={['Press Space to start and stop', 'A live transcript, and a replay for any question', 'Nothing is recorded or kept']}>
            <VisVoice />
          </Row>
          <Row title="Follow-ups that follow you" body="The whole conversation is sent each turn, so a vague answer gets a sharper next question instead of the next item on a list." points={['Full history on every turn', 'Standard or tough mode', 'Tough mode pushes back on vague answers']}>
            <VisThread />
          </Row>
          <Row flip title="A report with a verdict" body="When the session ends you get an overall score, a per-skill breakdown, what worked and the gaps to close." points={['Copy it as text or save it as a PDF', 'End early and you still get a report', 'Scores are coaching signals, not predictions']}>
            <VisReport />
          </Row>
        </div>

        <div className="mt-28 grid gap-10 border-t border-line pt-12 md:grid-cols-3">
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight">Real pressure</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-mute">Twelve questions and a ten-minute clock. End early and you still get a report.</p>
            <div className="mt-5 flex items-center gap-4" aria-hidden="true"><Ticks done={7} /><span className="font-mono text-sm text-warn">0:58</span></div>
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight">No account, no database</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-mute">Panelist keeps nothing between sessions. Your resume and transcript live in the page until you close it.</p>
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight">Also included</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-mute">A mic check before you start, a short-resume warning, retry on every error, and a print-ready report in light mode.</p>
          </div>
        </div>
      </Section>

      <section className="border-y border-line bg-surface">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-y-10 px-6 py-16 md:grid-cols-4">
          {[['12', 'questions per session'], ['10:00', 'hard time cap'], ['4', 'API endpoints'], ['0', 'records stored']].map(([n, l], i) => (
            <div key={l} className={`md:px-8 ${i > 0 ? 'md:border-l md:border-line' : 'md:pl-0'}`}>
              <dt className="font-display text-6xl font-semibold tracking-[-0.04em]">{n}</dt>
              <dd className="mt-2 text-sm text-mute">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Section id="how" title="From PDF to verdict in ten minutes.">
        <ol className="grid gap-12 md:grid-cols-3 md:gap-8">
          {STEPS.map(([t, d, tag], i) => (
            <li key={t} className="relative md:pt-10">
              <span className="absolute left-0 top-0 hidden h-px w-full bg-line-strong md:block" />
              <span className="absolute -top-[5px] left-0 hidden h-[11px] w-[11px] rounded-full bg-accent md:block" />
              <span className="font-display text-sm font-semibold text-accent">Step {i + 1}</span>
              <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em]">{t}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-mute">{d}</p>
              <code className="mt-5 inline-block rounded-md bg-raised px-2 py-1 font-mono text-[11px] text-mute">{tag}</code>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="engineering" className="border-y border-line bg-surface" title="How it works under the hood." sub="One React client owns the session. Four stateless functions do the heavy lifting. These are the parts worth knowing about, with the real code behind each.">
        <Engineering />
      </Section>

      <Section id="api" title="A small, explicit API." sub="Four POST endpoints. Pick one to see a request and the response it returns.">
        <ApiExplorer />
      </Section>

      <Section id="stack" className="border-t border-line bg-surface" title="Modern tools, no black boxes." sub="Few dependencies. The interesting parts are written by hand so every behavior can be explained.">
        <div className="divide-y divide-line border-y border-line">
          {STACK.map(([layer, blurb, items]) => (
            <div key={layer} className="grid gap-6 py-8 md:grid-cols-[220px_1fr]">
              <div>
                <h3 className="font-display text-xl font-semibold tracking-tight">{layer}</h3>
                <p className="mt-1 text-sm text-mute">{blurb}</p>
              </div>
              <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-3">
                {items.map(([n, d]) => (
                  <div key={n}>
                    <dt className="text-sm font-medium">{n}</dt>
                    <dd className="mt-0.5 text-sm text-mute">{d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Section>

      <Section id="decisions" title="Honest tradeoffs, on purpose." sub="Every system is a set of choices. Here are the ones that shaped Panelist, and what each one costs.">
        <div className="divide-y divide-line border-y border-line">
          {DECISIONS.map(([t, gain, cost]) => (
            <div key={t} className="grid gap-4 py-8 md:grid-cols-[1.1fr_1fr_1fr] md:gap-10">
              <h3 className="font-display text-xl font-semibold tracking-tight">{t}</h3>
              <p className="text-[15px] leading-relaxed text-mute"><span className="mb-1 block text-sm font-medium text-good">What you get</span>{gain}</p>
              <p className="text-[15px] leading-relaxed text-mute"><span className="mb-1 block text-sm font-medium text-warn">What it costs</span>{cost}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="use-cases" className="border-t border-line bg-surface" title="Made for people with a date on the calendar.">
        <div className="grid gap-10 md:grid-cols-3">
          {CASES.map(([t, d]) => (
            <div key={t} className="border-t-2 border-fg pt-5">
              <h3 className="font-display text-xl font-semibold tracking-tight">{t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-mute">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="faq" title="Common questions.">
        <div className="grid gap-x-16 md:grid-cols-2 md:items-start">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-t border-line py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-raised text-mute transition group-open:rotate-45 group-open:bg-accent group-open:text-on-accent"><Plus size={14} /></span>
              </summary>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-mute">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid items-end gap-10 rounded-[32px] bg-accent px-8 py-16 text-on-accent md:grid-cols-[1.5fr_1fr] md:px-16 md:py-24">
          <div>
            <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.04em] md:text-6xl">Your next interview starts with this one.</h2>
            <p className="mt-5 max-w-md text-lg opacity-80">Upload a PDF, grab headphones, and give it ten minutes.</p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <button onClick={onStart} className="btn !bg-on-accent !px-6 !py-3.5 !text-base !text-accent hover:!brightness-110"><Mic size={17} /> Start an interview</button>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="btn !border !border-on-accent/40 !px-6 !py-3.5 !text-base hover:!border-on-accent">View source <ArrowUpRight size={15} /></a>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-mute">Voice mock interviews built from your resume.</p>
          </div>
          <div>
            <p className="text-sm font-medium">Product</p>
            <ul className="mt-4 space-y-2 text-sm text-mute">
              {NAV.map(([l, id]) => <li key={id}><a href={`#${id}`} className="hover:text-fg">{l}</a></li>)}
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium">Project</p>
            <ul className="mt-4 space-y-2 text-sm text-mute">
              <li><a href={GITHUB} target="_blank" rel="noopener noreferrer" className="hover:text-fg">GitHub</a></li>
              <li><a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="hover:text-fg">Built by Akshat Pandey</a></li>
              <li><a href={DEMO} target="_blank" rel="noopener noreferrer" className="hover:text-fg">Demo video</a></li>
            </ul>
          </div>
        </div>
        <div className="overflow-hidden px-4" aria-hidden="true">
          <div className="select-none text-center font-display text-[22vw] font-semibold leading-[0.82] tracking-[-0.06em] text-transparent md:text-[200px]" style={{ WebkitTextStroke: '1.5px rgb(var(--fg) / 0.12)' }}>Panelist</div>
        </div>
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 border-t border-line px-6 py-6 text-xs text-mute">
          <span>&copy; 2026 Panelist. Built by Akshat Pandey.</span>
          <span>Free and open source</span>
        </div>
      </footer>
    </div>
  );
}