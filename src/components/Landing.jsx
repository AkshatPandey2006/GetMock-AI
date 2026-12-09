import { useState, useEffect } from 'react';
import { Mic, Play, ArrowUpRight, Check } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { Bars } from './ui';

const DEMO = 'https://www.youtube.com/watch?v=v5XQAeYzch4';
const GITHUB = 'https://github.com/AkshatPandey2006/GetMock-AI';
const LINKEDIN = 'https://www.linkedin.com/in/akshatpandey2006/';

/* ------------------------------------------------------------------ */
/*  Code samples (excerpts from the real components)                   */
/* ------------------------------------------------------------------ */

const UPLOAD_CODE = `const form = new FormData();
form.append('resume', file);

const res = await fetch('/api/upload-resume', { method: 'POST', body: form });
const data = await res.json().catch(() => ({}));
if (!res.ok || !data.text?.trim()) throw new Error('empty');   // scans land here
onUpload({ text: data.text, name: file.name });`;

const CTX_CODE = `const prefs = [];
if (role.trim()) prefs.push('Target role: ' + role.trim());
if (level === 'tough') prefs.push('Difficulty: tough. Probe for specifics, push back on vague answers.');

// the resume stays first; preferences are appended as a labelled block
const context = prefs.length
  ? resume.text + '\\n\\n[Candidate preferences]\\n' + prefs.join('\\n')
  : resume.text;

onStart(context);   // this string is the resumeText sent with every /api/chat call`;

const OPEN_CODE = `const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ history, resumeText }),   // history is [] on the first call
});
const { reply } = await response.json();
setMessages((prev) => (isSystem ? [aiMsg] : [...prev, aiMsg]));
speakText(reply);                                  // window.speechSynthesis`;

const VOICE_CODE = `const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
const recorder = new MediaRecorder(stream);

recorder.onstop = async () => {
  stream.getTracks().forEach((t) => t.stop());          // release the mic
  const form = new FormData();
  form.append('audio', new Blob(chunks, { type: 'audio/wav' }), 'user_voice.wav');

  const res = await fetch('/api/transcribe', { method: 'POST', body: form });
  const { text } = await res.json();
  if (text?.trim()) sendMessage(text.trim());           // otherwise: "could not hear anything"
};

// controls lock while the app is busy
disabledRef.current = processing || isSpeaking;`;

const FOLLOW_CODE = `const sendMessage = (text) => {
  const history = [...messagesRef.current, { sender: 'user', text }];
  setMessages(history);
  requestReply(history);        // the whole conversation goes up, every turn
};

// Retry replays the exact last request, history included
const retry = () => requestReply(lastRequestRef.current.history, lastRequestRef.current.isSystem);`;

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
  "detailed_metrics": { "<skill_area>": 0-100 },
  "strengths": ["..."],
  "areas_for_improvement": ["..."]
}`;

const REPORT_MAP = [
  ['hiring_verdict', 'Sets the chip colour. Negative words (no, not, reject, fail) win first, then strong, then lean or borderline, then hire.'],
  ['overall_score', 'Drawn as a large number and a segmented bar. 10 or less is read as out of 10, anything higher as out of 100.'],
  ['detailed_metrics', 'One bar per key, labelled as returned. Green from 75, amber from 50, red below.'],
  ['strengths, areas_for_improvement', 'Two numbered lists. An empty list shows "Nothing returned" instead of breaking.'],
];

/* ------------------------------------------------------------------ */
/*  The session, beat by beat                                          */
/* ------------------------------------------------------------------ */

const BEATS = [
  {
    id: 'ingest', t: '0:00', title: 'Drop the PDF',
    plain: 'Upload a text-based PDF. Panelist shows you exactly what it read before anything starts, so a bad parse is caught while it is still free to fix.',
    you: ['Drop or choose a PDF, up to 4 MB', 'Read the extracted text on the next screen', 'Replace the file if something is missing'],
    failPlain: 'Not a PDF, too large, or a scan? You get a plain message and can try again. Nothing has started yet.',
    tags: ['pdf-parse', 'multer', 'Vercel Functions', 'FormData'],
    endpoint: 'POST /api/upload-resume  (multipart)',
    details: [
      'Type and size are checked in the browser first (application/pdf, 4 MB), because Vercel functions cap request bodies at about 4.5 MB.',
      'The server returns { text }. An empty or missing text field is treated as a failure, which is how scanned PDFs are caught.',
      'The text is held in React state only. There is no session id, cookie or database row.',
    ],
    code: UPLOAD_CODE, file: 'FileUpload.jsx',
    cost: 'Text-based PDFs only. A scan has no selectable text and needs a fresh export.',
    fail: 'Any non-2xx or empty text shows "We could not read that resume" and keeps you on the upload screen.',
  },
  {
    id: 'ground', t: '0:40', title: 'Claims get marked',
    plain: 'The interviewer treats your resume as its only source. It goes for the claims that are easiest to bluff, like numbers, stack choices and the word "led", and builds its questions from them.',
    you: ['Optionally add a target role', 'Pick Standard or Tough', 'Test your microphone'],
    failPlain: 'A very short resume triggers a warning. It still works, but expect more generic questions.',
    tags: ['Setup.jsx', 'Prompt context', 'AudioContext', 'AnalyserNode'],
    endpoint: 'client only, no request',
    details: [
      'Preferences are appended to the resume as a labelled [Candidate preferences] block, once, before the session starts.',
      'Tough mode is a prompt instruction, not a different model or endpoint.',
      'The mic test reads peak amplitude from an AnalyserNode, and the check mark appears once the level passes 0.15.',
    ],
    code: CTX_CODE, file: 'Setup.jsx',
    cost: 'Role and difficulty live inside the prompt text, so they steer the model but cannot be enforced.',
    fail: 'Under 80 words shows a short-resume warning. A blocked mic shows which permission to change.',
  },
  {
    id: 'open', t: '1:10', title: 'First question',
    plain: 'The interviewer speaks first. Your resume goes in, a question about one of your projects comes out, and your browser reads it aloud.',
    you: ['Listen, or read it on screen', 'Replay it any time', 'Skip the voice if you read faster'],
    failPlain: 'If the request fails, the error appears under the question with a Retry button that repeats the same call.',
    tags: ['groq-sdk', 'Llama 3.1', 'SpeechSynthesis'],
    endpoint: 'POST /api/chat  { history: [], resumeText }',
    details: [
      'An empty history is the signal to open the interview.',
      'The reply is spoken by the browser. Panelist runs no text-to-speech service of its own.',
      'Retry replays lastRequestRef, so a retry sends the identical history.',
    ],
    code: OPEN_CODE, file: 'InterviewChat.jsx',
    cost: 'Voice quality depends on your operating system and browser. That is the price of zero extra services.',
    fail: 'The message is shown under the question with Retry. The session clock keeps running.',
  },
  {
    id: 'answer', t: '2:00', title: 'You answer',
    plain: 'Press Space, talk, press Space again. Your voice becomes text, and the interviewer reads what you actually said.',
    you: ['Press Space or the Answer key to start', 'Press again to submit', 'Wear headphones so the mic does not hear the interviewer'],
    failPlain: 'Mic blocked, or nothing heard? A message says which, and no blank turn is added to the conversation.',
    tags: ['MediaRecorder', 'Whisper', 'multipart', 'useRef'],
    endpoint: 'POST /api/transcribe  (multipart audio)',
    details: [
      'Controls lock while processing or speaking, so you cannot talk over the interviewer or double-submit.',
      'Mic tracks are stopped the moment recording ends, so the browser indicator turns off.',
      'An empty transcript becomes a prompt to try again, not an empty message in the history.',
      'Refs mirror the latest state, so timers and async callbacks never read stale values.',
    ],
    code: VOICE_CODE, file: 'InterviewChat.jsx', extra: 'states',
    cost: 'Two round trips per answer: transcribe, then chat. Simple and retryable, but not instant.',
    fail: 'Mic denied, empty transcript and transcription errors each have their own message.',
  },
  {
    id: 'followup', t: '5:00', title: 'The follow-up',
    plain: 'A vague answer gets a sharper question, not the next item on a list. The whole conversation is sent every turn, so the interviewer remembers what you said and what you avoided.',
    you: ['Give specifics: numbers, trade-offs, what you ruled out', 'Expect pushback in Tough mode', 'Watch the counter, twelve questions in total'],
    failPlain: 'Refreshing the page ends the session, because nothing is stored on a server.',
    tags: ['Llama 3.1', 'history[]', 'stateless'],
    endpoint: 'POST /api/chat  { history: [...], resumeText }',
    details: [
      'There are no session ids or cookies. The full history[] rides in every request body.',
      'Each message is { sender: "ai" | "user", text }.',
      'Because the functions are stateless, any single call can be retried on its own.',
      'The interviewer signs off by saying the interview concludes, and the client watches for that phrase.',
    ],
    code: FOLLOW_CODE, file: 'InterviewChat.jsx',
    cost: 'The history is resent each turn, so payloads grow, and a refresh loses the session.',
    fail: 'A failed chat call keeps your answer in the history and offers Retry.',
  },
  {
    id: 'exit', t: '9:59', title: 'The clock ends it',
    plain: 'A session ends one of three ways: the ten minutes run out, the interviewer signs off, or you press End. Ending early still gives you a report from the turns so far.',
    you: ['End needs at least one answered question', 'The last line finishes being spoken before the screen changes'],
    failPlain: 'You cannot end twice or trigger two reports. The exit runs once.',
    tags: ['Date.now()', 'setInterval', 'useRef'],
    endpoint: 'finish(history)  then  POST /api/feedback',
    details: [
      'Time is wall-clock, checked every 500 ms, so switching tabs cannot buy extra minutes.',
      'All three exits call one guarded finish(). A ref makes it idempotent.',
      'After the sign-off line, a four second pause lets the speech finish before the report is requested.',
    ],
    code: CLOCK_CODE, file: 'InterviewChat.jsx', extra: 'exits',
    cost: 'A fixed shape of twelve turns and ten minutes. Sessions stay comparable, but there is no free-form length yet.',
    fail: 'App.jsx holds a second guard, endedRef, so the report request cannot fire twice.',
  },
  {
    id: 'verdict', t: '10:00', title: 'The verdict',
    plain: 'You get a hiring verdict, an overall score, a skill breakdown, what worked and what to fix. Copy it as text or save it as a PDF.',
    you: ['Read the verdict and score', 'Work through what to fix', 'Run another interview'],
    failPlain: 'If the report fails you see a Report failed screen with Try again, and your transcript is kept.',
    tags: ['Llama 3.1', 'JSON', 'window.print()'],
    endpoint: 'POST /api/feedback  { history, resumeText }',
    details: [
      'The endpoint returns one JSON object and each field maps straight to a piece of UI, with no second transformation layer.',
      'The score scale is detected, so a model that answers out of 10 still renders correctly.',
      'The report always prints in light mode and can be copied as plain text.',
    ],
    code: REPORT_JSON, file: 'POST /api/feedback, response', extra: 'report',
    cost: 'A language model grades it. Treat scores as relative coaching signals, not a prediction.',
    fail: 'Non-2xx responses carry { error }, shown on the failure screen with a retry.',
  },
];

const CHECKS = [
  ['Headphones on', 'The interviewer speaks through your speakers. Without headphones your mic can pick it up during your next answer.'],
  ['Chrome or Edge', 'You need microphone permission, audio recording and speech synthesis. Available voices vary by operating system.'],
  ['A text-based PDF', 'If you cannot highlight words in it, it is probably a scan. Export a fresh PDF from your original document.'],
  ['Ten quiet minutes', 'Twelve questions and a hard ten-minute clock. End early and you still get a report from the turns so far.'],
  ['Details in your resume', 'Numbers, stack choices and ownership give the interviewer something specific to question you on.'],
  ['Zero cost', 'Panelist is free and open source. No account is needed.'],
];

const RECEIPT = [
  ['Sent to the model provider', 'Your resume text and your transcribed answers, to write questions and the report.'],
  ['Stored by Panelist', 'Nothing. No database, no account, no cookies. A refresh ends the session.'],
  ['Audio', 'Transcribed, then discarded. It is not written to a database.'],
  ['The scores', 'Coaching from a language model. Read them as relative signals.'],
  ['Price', '0.00'],
];

/* ------------------------------------------------------------------ */
/*  Pieces                                                             */
/* ------------------------------------------------------------------ */

function CodeBlock({ file, children }) {
  const lines = children.split('\n');
  return (
    <div className="code-surface overflow-hidden rounded border">
      <div className="border-b border-white/10 px-4 py-2.5 font-mono text-[11px] text-white/50">{file}</div>
      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-[1.75]">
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

function StateStrip() {
  const S = [['Your turn', 'Space or Answer', 'bg-accent'], ['Recording', 'Space again to submit', 'bg-bad'], ['Transcribing', 'POST /api/transcribe', 'bg-warn'], ['Thinking', 'POST /api/chat', 'bg-warn'], ['Speaking', 'Reply read aloud', 'bg-accent']];
  return (
    <ol className="grid gap-px border border-line bg-line sm:grid-cols-5">
      {S.map(([n, d, dot], i) => (
        <li key={n} className="bg-surface p-3">
          <div className="flex items-center gap-2 text-sm font-semibold"><span className={`h-2 w-2 ${dot}`} />{n}</div>
          <div className="mt-1 font-mono text-[11px] text-mute">{d}</div>
          {i === S.length - 1 && <div className="mt-1 font-mono text-[11px] text-mute">then back to Your turn</div>}
        </li>
      ))}
    </ol>
  );
}

function ExitStrip() {
  const T = [['Clock hits 0:00', 'Wall time, every 500 ms'], ['Interviewer signs off', '"concludes our interview", then a 4 s pause'], ['You press End', 'Needs at least one answer']];
  return (
    <div className="grid gap-px border border-line bg-line sm:grid-cols-[1fr_1fr_1fr_auto]">
      {T.map(([a, b]) => (
        <div key={a} className="bg-surface p-3"><div className="text-sm font-semibold">{a}</div><div className="mt-1 font-mono text-[11px] text-mute">{b}</div></div>
      ))}
      <div className="bg-accent p-3 text-on-accent"><div className="font-mono text-sm font-semibold">finish(history)</div><div className="mt-1 font-mono text-[11px] opacity-80">runs once</div></div>
    </div>
  );
}

function ReportMap() {
  return (
    <dl className="divide-y divide-line border border-line bg-surface">
      {REPORT_MAP.map(([k, v]) => (
        <div key={k} className="grid gap-1 p-4 sm:grid-cols-[220px_1fr] sm:gap-6">
          <dt className="font-mono text-xs text-accent">{k}</dt>
          <dd className="text-sm leading-relaxed text-mute">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function useSpy(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-25% 0px -65% 0px' },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return active;
}

/* ------------------------------------------------------------------ */
/*  Top bar                                                            */
/* ------------------------------------------------------------------ */

function Bar({ mode, setMode, onStart }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-base/90 backdrop-blur">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
        <a href="#top" aria-label="Panelist home"><Logo size={22} /></a>
        <div className="flex items-center gap-2">
          <span className="label hidden sm:inline">Read as</span>
          <div className="flex border border-line-strong font-mono text-xs" role="group" aria-label="Reading mode">
            {[['candidate', 'Candidate'], ['engineer', 'Engineer']].map(([id, l]) => (
              <button key={id} onClick={() => setMode(id)} aria-pressed={mode === id}
                className={`px-3 py-1.5 transition ${mode === id ? 'bg-accent text-on-accent' : 'text-mute hover:text-fg'}`}>{l}</button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="btn btn-ghost hidden !py-2 md:inline-flex">Source</a>
          <button onClick={onStart} className="btn btn-primary !py-2">Start</button>
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Cold open: the product questions you before it introduces itself   */
/* ------------------------------------------------------------------ */

function ColdOpen({ onStart }) {
  return (
    <section id="top" className="flex min-h-[100svh] flex-col border-b border-line pt-12">
      <h1 className="sr-only">Panelist: rehearse the interview you are actually going to get</h1>
      <div className="grid flex-1 lg:grid-cols-[minmax(340px,0.7fr)_1.6fr]">
        <div className="hidden flex-col justify-center border-r border-line p-10 lg:flex" aria-hidden="true">
          <div className="bg-white p-6 text-[#14171A] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
            <div className="flex justify-between font-mono text-[11px] text-[#5C6663]"><span>resume.pdf</span><span>page 1 of 1</span></div>
            <div className="mt-4 space-y-2.5">
              <div className="h-2 w-2/5 bg-[#14171A]/20" />
              <div className="h-1.5 w-4/5 bg-[#14171A]/10" />
              <p className="pt-2 text-[14px] leading-6">
                <span className="marker marker-anim">Cut p95 latency by 40% on the payments service</span> (Go, Redis).
              </p>
              <div className="h-1.5 w-3/5 bg-[#14171A]/10" />
              <div className="h-1.5 w-4/5 bg-[#14171A]/10" />
              <p className="text-[14px] leading-6"><span className="marker">Led the move to an event queue</span> for order events.</p>
              <div className="h-1.5 w-2/3 bg-[#14171A]/10" />
            </div>
          </div>
          <p className="mt-4 font-mono text-xs text-mute">The marked lines are what the interviewer will ask about.</p>
        </div>

        <div className="flex flex-col justify-center px-5 py-12 md:px-14">
          <div className="flex items-center gap-3 font-mono text-xs text-mute" aria-hidden="true">
            <span className="h-2 w-2 animate-blink bg-accent" /> Question 5 of 12 <span className="text-fg">7:42</span>
          </div>
          <p className="mt-6 max-w-5xl font-display text-[46px] font-extrabold leading-[0.95] tracking-tight sm:text-[72px] lg:text-[100px]" aria-hidden="true">
            You cut p95 latency by 40%. What did you measure, and what did you rule out first?<span className="ml-1 inline-block h-[0.8em] w-[0.12em] translate-y-[0.08em] animate-caret bg-accent" />
          </p>
          <Bars n={64} className="mt-8 h-8 max-w-3xl" />

          <div className="mt-12 max-w-2xl animate-rise border-t border-line pt-8 [animation-delay:1.8s]">
            <p className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">Panelist.</p>
            <p className="mt-3 text-lg leading-relaxed text-mute">
              Rehearse the interview you&rsquo;re actually going to get. Upload your resume and it questions you out loud on your own projects for twelve turns, then scores you like a hiring committee. It runs in your browser.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={onStart} className="btn btn-primary !px-6 !py-3.5"><Mic size={16} /> Start an interview</button>
              <a href="#run" className="btn btn-ghost !px-6 !py-3.5">Read the run sheet</a>
              <a href={DEMO} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !px-6 !py-3.5"><Play size={14} /> Demo</a>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-5 py-3 font-mono text-xs text-mute md:px-6">12 questions &middot; 10 minutes &middot; no account &middot; free and open source &middot; microphone required</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Run sheet                                                          */
/* ------------------------------------------------------------------ */

function Beat({ b, i, mode }) {
  const eng = mode === 'engineer';
  return (
    <article id={b.id} className="scroll-mt-12 border-b border-line px-5 py-16 md:px-12 md:py-24">
      <div className="flex items-center gap-4 font-mono text-xs text-mute">
        <span className="bg-accent px-2 py-1 text-on-accent">{b.t}</span>
        <span>Beat {i + 1} of {BEATS.length}</span>
      </div>
      <h3 className="mt-5 font-display text-5xl font-extrabold leading-[0.92] tracking-tight md:text-7xl">{b.title}</h3>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mute">{b.plain}</p>

      {!eng ? (
        <div className="mt-10 grid max-w-3xl gap-px border border-line bg-line sm:grid-cols-2">
          <div className="bg-surface p-5">
            <p className="text-sm font-semibold">What you do</p>
            <ul className="mt-3 space-y-2 text-[15px]">
              {b.you.map((y) => <li key={y} className="flex gap-3"><Check size={15} className="mt-1 shrink-0 text-accent" />{y}</li>)}
            </ul>
          </div>
          <div className="bg-surface p-5">
            <p className="text-sm font-semibold">If something goes wrong</p>
            <p className="mt-3 text-[15px] leading-relaxed text-mute">{b.failPlain}</p>
          </div>
        </div>
      ) : (
        <div className="mt-10 space-y-5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="border border-accent px-2 py-1 text-accent">{b.endpoint}</span>
            {b.tags.map((t) => <span key={t} className="border border-line-strong px-2 py-1 text-mute">{t}</span>)}
          </div>
          <div className="grid gap-5 xl:grid-cols-[1fr_1.15fr]">
            <ul className="space-y-3.5 text-[15px] leading-relaxed">
              {b.details.map((d) => <li key={d} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent" />{d}</li>)}
            </ul>
            <CodeBlock file={b.file}>{b.code}</CodeBlock>
          </div>
          {b.extra === 'states' && <StateStrip />}
          {b.extra === 'exits' && <ExitStrip />}
          {b.extra === 'report' && <ReportMap />}
          <div className="grid gap-px border border-line bg-line md:grid-cols-2">
            <p className="bg-surface p-4 text-sm leading-relaxed"><span className="mb-1 block font-mono text-xs text-warn">Cost</span><span className="text-mute">{b.cost}</span></p>
            <p className="bg-surface p-4 text-sm leading-relaxed"><span className="mb-1 block font-mono text-xs text-bad">If this fails</span><span className="text-mute">{b.fail}</span></p>
          </div>
        </div>
      )}
    </article>
  );
}

function RunSheet({ mode }) {
  const active = useSpy(BEATS.map((b) => b.id));
  const cur = BEATS.find((b) => b.id === active) || BEATS[0];
  return (
    <section id="run" className="border-b border-line">
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[300px_1fr]">
        <aside className="hidden border-r border-line lg:block">
          <div className="sticky top-12 flex h-[calc(100svh-3rem)] flex-col justify-between p-8">
            <div>
              <p className="label">Run sheet &middot; one session</p>
              <div className="mt-4 font-display text-[120px] font-extrabold leading-[0.85] tracking-tight text-accent">{cur.t}</div>
              <p className="mt-4 text-lg font-semibold">{cur.title}</p>
            </div>
            <ol className="space-y-1 font-mono text-xs">
              {BEATS.map((b) => (
                <li key={b.id}>
                  <a href={`#${b.id}`} className={`flex gap-3 border-l-2 py-1.5 pl-3 transition ${active === b.id ? 'border-accent text-fg' : 'border-line text-mute hover:text-fg'}`}>
                    <span className="w-10">{b.t}</span>{b.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </aside>
        <div className="min-w-0">
          <div className="border-b border-line px-5 py-12 md:px-12 md:py-16">
            <h2 className="max-w-3xl font-display text-5xl font-extrabold leading-[0.92] tracking-tight md:text-7xl">Ten minutes, start to verdict.</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mute">
              Scroll through one real session. {mode === 'engineer'
                ? 'Each beat shows the endpoint, the code behind it, what it costs and how it fails.'
                : 'Each beat shows what you do and what happens if something goes wrong. Switch to Engineer at the top for the code.'}
            </p>
          </div>
          {BEATS.map((b, i) => <Beat key={b.id} b={b} i={i} mode={mode} />)}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Landing({ onStart }) {
  const [mode, setMode] = useState('candidate');
  return (
    <div className="min-h-screen">
      <Bar mode={mode} setMode={setMode} onStart={onStart} />
      <ColdOpen onStart={onStart} />
      <RunSheet mode={mode} />

      <section id="preflight" className="border-b border-line">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-12 md:py-28">
          <h2 className="font-display text-5xl font-extrabold leading-[0.92] tracking-tight md:text-7xl">Before you press start</h2>
          <ul className="mt-12 grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
            {CHECKS.map(([t, d]) => (
              <li key={t} className="bg-surface p-6">
                <div className="flex items-center gap-3 text-lg font-semibold"><span className="grid h-5 w-5 place-items-center border border-accent text-accent"><Check size={12} /></span>{t}</div>
                <p className="mt-3 text-[15px] leading-relaxed text-mute">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="receipt" className="border-b border-line">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-12 md:py-28 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-display text-5xl font-extrabold leading-[0.92] tracking-tight md:text-7xl">What happens to your data</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-mute">Panelist has no database. Here is the full list of what moves, and where it stops.</p>
          </div>
          <dl className="divide-y divide-dashed divide-line-strong border border-line bg-surface p-2 font-mono text-sm">
            {RECEIPT.map(([k, v]) => (
              <div key={k} className="grid gap-1 p-4 sm:grid-cols-[200px_1fr] sm:gap-6">
                <dt className="text-fg">{k}</dt>
                <dd className="leading-relaxed text-mute">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-accent text-on-accent">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-20 md:flex-row md:items-end md:justify-between md:px-12 md:py-28">
          <h2 className="max-w-3xl font-display text-6xl font-extrabold leading-[0.88] tracking-tight md:text-[110px]">Your next interview starts here.</h2>
          <div className="flex flex-wrap gap-3">
            <button onClick={onStart} className="btn !bg-[#0B0D0E] !px-6 !py-4 !text-[#C8FF2E] hover:!brightness-125"><Mic size={16} /> Start an interview</button>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="btn !border !border-current !px-6 !py-4">View source <ArrowUpRight size={14} /></a>
          </div>
        </div>
      </section>

      <footer>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-mute md:px-12">
          <Logo size={20} />
          <div className="flex flex-wrap gap-6">
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="hover:text-fg">GitHub</a>
            <a href={DEMO} target="_blank" rel="noopener noreferrer" className="hover:text-fg">Demo video</a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="hover:text-fg">Built by Akshat Pandey</a>
          </div>
          <span className="font-mono text-xs">&copy; 2026 Panelist. Free and open source.</span>
        </div>
      </footer>
    </div>
  );
}