import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Play, FileSearch, Waves, Gauge, Timer, Lock, ChevronDown, Layers } from 'lucide-react';
import Logo from './Logo';

const DEMO = 'https://www.youtube.com/watch?v=v5XQAeYzch4';
const GITHUB = 'https://github.com/AkshatPandey2006/GetMock-AI';
const LINKEDIN = 'https://www.linkedin.com/in/akshatpandey2006/';

const NAV = [['Product', 'product'], ['How it works', 'how'], ['Architecture', 'architecture'], ['API', 'api'], ['Stack', 'stack'], ['FAQ', 'faq']];
const STRIP = ['React', 'Vite', 'Tailwind CSS', 'Whisper', 'Llama 3.1', 'MediaRecorder', 'Web Speech API', 'Vercel Functions', 'lucide-react'];

/* ---------- small building blocks ---------- */

function Bars({ n = 40, live = true, className = 'h-10', color = 'bg-accent' }) {
  return (
    <div className={`flex items-center gap-[3px] ${className}`} aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className={`h-full w-[3px] origin-center rounded-full ${live ? `animate-bar ${color}` : 'scale-y-[.15] bg-fg/20'}`}
          style={{ animationDelay: `${(i * 79) % 900}ms`, animationDuration: `${0.9 + (i % 5) * 0.17}s` }} />
      ))}
    </div>
  );
}

function Ticks({ done, total = 12 }) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: total }).map((_, i) => <span key={i} className={`h-1.5 w-4 rounded-full ${i < done ? 'bg-accent' : 'bg-fg/15'}`} />)}
    </div>
  );
}

function Section({ id, eyebrow, title, sub, children, className = '' }) {
  return (
    <section id={id} className={`border-t border-line ${className}`}>
      <div className="mx-auto max-w-6xl px-6 py-24">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-4 max-w-2xl text-3xl font-semibold leading-[1.1] tracking-tight md:text-5xl">{title}</h2>
        {sub && <p className="mt-5 max-w-2xl leading-relaxed text-mute">{sub}</p>}
        <div className="mt-14">{children}</div>
      </div>
    </section>
  );
}

/* ---------- hero product mock ---------- */

function ProductWindow() {
  return (
    <div className="card mx-auto max-w-5xl overflow-hidden" style={{ boxShadow: '0 40px 140px -50px rgb(var(--accent) / 0.28)' }} aria-hidden="true">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-fg/15" /><span className="h-2.5 w-2.5 rounded-full bg-fg/15" /><span className="h-2.5 w-2.5 rounded-full bg-fg/15" />
        <span className="mx-auto font-mono text-xs text-mute">session / interview</span>
      </div>
      <div className="grid md:grid-cols-[1fr_300px]">
        <div className="p-6 md:p-10">
          <div className="flex items-center justify-between">
            <Ticks done={4} />
            <span className="font-mono text-sm text-mute">7:42</span>
          </div>
          <div className="mt-8 flex items-center gap-2 font-mono text-xs text-mute"><span className="h-2 w-2 animate-blink rounded-full bg-accent" /> Interviewer speaking</div>
          <p className="mt-4 text-2xl font-medium leading-[1.3] tracking-tight md:text-[32px]">
            You cut p95 latency by 40% on the payments service. What did you measure, and what did you rule out first?
          </p>
          <Bars n={48} className="mt-10 h-9" />
          <div className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-on-accent">Answer <span className="kbd !border-black/20 !bg-black/10 !text-on-accent">Space</span></div>
        </div>
        <div className="hidden border-l border-line bg-base/40 p-6 text-left md:block">
          <div className="text-sm font-medium">Transcript</div>
          {[
            ['Interviewer', 'Walk me through the Redis caching layer in your payments project.', true],
            ['You', 'We cached idempotency keys and rate-limit counters, with a 24h TTL.', false],
            ['Interviewer', 'What happens on a cache miss during a retry storm?', true],
          ].map(([who, text, ai], i) => (
            <div key={i} className="mt-5">
              <div className={`font-mono text-[10px] uppercase tracking-wider ${ai ? 'text-accent' : 'text-mute'}`}>{who}</div>
              <p className={`mt-1 text-xs leading-relaxed ${ai ? '' : 'text-fg/60'}`}>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- architecture code tabs ---------- */

const TABS = [
  {
    id: 'turn', label: 'Turn loop', title: 'One turn, four hops.',
    body: 'Every answer follows the same path: record in the browser, transcribe on the server, get the next question, speak it. The full history travels with each request, so the server needs no memory.',
    bullets: ['Audio never touches a database', 'First turn sends an empty history', 'Errors surface with a one-click retry'],
    code: `// one turn of the interview
recorder.stop()                          // user submits answer
const { text } = await post('/api/transcribe', audio)

history.push({ sender: 'user', text })
const { reply } = await post('/api/chat', { history, resumeText })

history.push({ sender: 'ai', text: reply })
speechSynthesis.speak(new SpeechSynthesisUtterance(reply))`,
  },
  {
    id: 'end', label: 'Session end', title: 'Three ways to finish, one exit.',
    body: 'A session ends when the interviewer signs off, when the ten-minute clock runs out, or when you end it yourself. All three go through one guarded function so the report is requested exactly once.',
    bullets: ['Clock uses wall time, not tick counts', 'Sign-off is detected in the reply text', 'Ending early needs at least one answer'],
    code: `// all exits funnel through finish()
if (reply.includes('concludes our interview'))
  setTimeout(() => finish(history), 4000)

if (secondsLeft === 0) finish(history)   // 10:00 hard cap

function finish(history) {
  if (finished) return                   // idempotent
  finished = true
  const report = await post('/api/feedback', { history, resumeText })
}`,
  },
  {
    id: 'report', label: 'Report shape', title: 'A report you can render.',
    body: 'The feedback endpoint returns one JSON object. The UI maps it straight to a verdict, a score ring, a per-skill breakdown and two lists.',
    bullets: ['Scores are relative coaching signals', 'Breakdown keys are rendered as-is', 'Retry is built in if the call fails'],
    code: `{
  "hiring_verdict": "Lean Hire",
  "overall_score": 72,
  "detailed_metrics": {
    "<skill_area>": 0-100
  },
  "strengths": ["..."],
  "areas_for_improvement": ["..."]
}`,
  },
];

function CodeTabs() {
  const [i, setI] = useState(0);
  const tab = TABS[i];
  return (
    <div className="card mt-8 overflow-hidden">
      <div className="flex gap-1 overflow-x-auto border-b border-line p-2" role="tablist">
        {TABS.map((t, idx) => (
          <button key={t.id} role="tab" aria-selected={i === idx} onClick={() => setI(idx)}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition ${i === idx ? 'bg-fg/10 text-fg' : 'text-mute hover:text-fg'}`}>{t.label}</button>
        ))}
      </div>
      <div className="grid gap-8 p-6 md:p-8 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h3 className="text-xl font-semibold tracking-tight">{tab.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-mute">{tab.body}</p>
          <ul className="mt-5 space-y-2 text-sm">
            {tab.bullets.map((b) => <li key={b} className="flex gap-2"><span className="text-accent">&rsaquo;</span>{b}</li>)}
          </ul>
        </div>
        <pre className="overflow-x-auto rounded-lg border border-line bg-base p-5 font-mono text-xs leading-relaxed text-fg/80"><code>{tab.code}</code></pre>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function Landing({ onStart }) {
  return (
    <div className="min-h-screen">
      {/* nav */}
      <header className="sticky top-0 z-30 border-b border-line bg-base/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <a href="#top" aria-label="Panelist home"><Logo /></a>
          <nav className="hidden items-center gap-7 text-sm text-mute md:flex">
            {NAV.map(([l, id]) => <a key={id} href={`#${id}`} className="transition hover:text-fg">{l}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="btn btn-ghost hidden !py-1.5 sm:inline-flex">GitHub</a>
            <button onClick={onStart} className="btn btn-primary !py-1.5">Start interview</button>
          </div>
        </div>
      </header>

      {/* hero */}
      <section id="top" className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="pointer-events-none absolute left-1/2 top-[-220px] h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]" />
        <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-20 text-center md:pt-28">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-3 py-1 font-mono text-xs text-mute">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Free &middot; Open source &middot; No account
            </span>
            <h1 className="mx-auto mt-8 max-w-4xl text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] md:text-[84px]">
              Rehearse the interview you&rsquo;re <span className="text-accent">actually</span> going to get.
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-mute">
              Panelist reads your resume, questions you out loud on your own projects for twelve turns, then scores you like a hiring committee would. It runs in your browser.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button onClick={onStart} className="btn btn-primary !px-6 !py-3 !text-base">Start your interview <ArrowRight size={16} /></button>
              <a href={DEMO} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !px-6 !py-3 !text-base"><Play size={14} /> Watch the demo</a>
            </div>
            <p className="mt-5 font-mono text-xs text-mute">No sign-up &middot; ~10 minutes &middot; microphone required</p>
          </div>
          <div className="mt-20"><ProductWindow /></div>
        </div>
      </section>

      {/* tech strip */}
      <div className="overflow-hidden border-y border-line bg-surface/50 py-5">
        <div className="mx-auto flex max-w-6xl items-center gap-8 px-6">
          <span className="eyebrow hidden shrink-0 md:block">Built with</span>
          <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
            <div className="flex w-max animate-marquee gap-10 font-mono text-sm text-mute">
              {[...STRIP, ...STRIP].map((s, i) => <span key={i} className="whitespace-nowrap">{s}</span>)}
            </div>
          </div>
        </div>
      </div>

      {/* features */}
      <Section id="product" eyebrow="Product" title={<>A real interview loop, <span className="text-mute">minus the scheduling.</span></>} sub="Everything a first-round screen does, tuned for practice: specific questions, spoken answers, honest scoring.">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card p-6 md:col-span-2">
            <FileSearch size={18} className="text-accent" />
            <h3 className="mt-4 text-lg font-semibold">Questions built from your resume</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-mute">The interviewer picks out projects, stack choices and claims, then asks about the parts that are easiest to bluff.</p>
            <div className="mt-6 grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]" aria-hidden="true">
              <div className="rounded-lg border border-line bg-base p-4 font-mono text-[11px] leading-relaxed text-mute">
                <div className="h-1.5 w-1/3 rounded bg-fg/15" />
                <div className="mt-2 h-1.5 w-2/3 rounded bg-fg/10" />
                <div className="mt-3 rounded bg-accent/15 px-1.5 py-1 text-fg">Reduced p95 latency 40% on payments service (Go, Redis)</div>
                <div className="mt-3 h-1.5 w-1/2 rounded bg-fg/10" />
              </div>
              <ArrowRight className="mx-auto rotate-90 text-mute md:rotate-0" size={18} />
              <div className="rounded-lg border border-accent/30 bg-accent/5 p-4 text-sm leading-snug">What did you measure, and what did you rule out first?</div>
            </div>
          </div>

          <div className="card p-6">
            <Waves size={18} className="text-accent" />
            <h3 className="mt-4 text-lg font-semibold">Voice in, voice out</h3>
            <p className="mt-2 text-sm leading-relaxed text-mute">Speak your answers. The interviewer speaks back. Practice the thing you will actually do.</p>
            <Bars n={30} className="mt-6 h-8" />
            <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px] text-mute">
              <span className="rounded border border-line px-2 py-0.5">MediaRecorder</span><span className="rounded border border-line px-2 py-0.5">Whisper</span><span className="rounded border border-line px-2 py-0.5">SpeechSynthesis</span>
            </div>
          </div>

          <div className="card p-6">
            <Layers size={18} className="text-accent" />
            <h3 className="mt-4 text-lg font-semibold">Follow-ups that follow you</h3>
            <p className="mt-2 text-sm leading-relaxed text-mute">The whole conversation is sent each turn, so a vague answer gets a sharper next question.</p>
            <div className="mt-6 space-y-2 font-mono text-[11px]" aria-hidden="true">
              <div className="rounded border border-line px-2.5 py-1.5 text-mute">Q: Describe the cache layer.</div>
              <div className="ml-4 rounded border border-line px-2.5 py-1.5 text-mute">A: We used Redis for speed.</div>
              <div className="ml-8 rounded border border-accent/30 bg-accent/5 px-2.5 py-1.5">Q: Why Redis over in-process?</div>
            </div>
          </div>

          <div className="card p-6">
            <Gauge size={18} className="text-accent" />
            <h3 className="mt-4 text-lg font-semibold">A report with a verdict</h3>
            <p className="mt-2 text-sm leading-relaxed text-mute">Overall score, per-skill breakdown, strengths and the gaps to close.</p>
            <div className="mt-6 space-y-3" aria-hidden="true">
              {[['Depth', 82], ['Clarity', 64], ['Ownership', 48]].map(([k, v]) => (
                <div key={k}>
                  <div className="flex justify-between font-mono text-[11px] text-mute"><span>{k}</span><span>{v}%</span></div>
                  <div className="mt-1 h-1 rounded-full bg-fg/10"><div className={`h-full rounded-full ${v >= 75 ? 'bg-accent' : v >= 50 ? 'bg-warn' : 'bg-bad'}`} style={{ width: `${v}%` }} /></div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <Timer size={18} className="text-accent" />
            <h3 className="mt-4 text-lg font-semibold">Real pressure</h3>
            <p className="mt-2 text-sm leading-relaxed text-mute">Twelve questions. A ten-minute clock. End early and you still get a report.</p>
            <div className="mt-6 flex items-center justify-between" aria-hidden="true"><Ticks done={7} /><span className="font-mono text-sm text-warn">0:58</span></div>
          </div>

          <div className="card p-6 md:col-span-3">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <Lock size={18} className="mt-1 shrink-0 text-accent" />
                <div>
                  <h3 className="text-lg font-semibold">No account, no database</h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-mute">Panelist keeps nothing between sessions. Your resume and transcript live in the page until you close it.</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-[11px] text-mute">
                {['PDF upload', 'Hard / standard mode', 'Mic check', 'Live transcript', 'Replay question', 'Space to talk', 'Retry on error', 'Print-ready report'].map((c) => <span key={c} className="rounded border border-line px-2 py-1">{c}</span>)}
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* stats */}
      <section className="border-y border-line bg-surface/60">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-10 px-6 py-14 md:grid-cols-4">
          {[['12', 'questions per session'], ['10:00', 'hard time cap'], ['4', 'API endpoints'], ['0', 'records stored']].map(([n, l]) => (
            <div key={l} className="text-center">
              <div className="text-5xl font-semibold tracking-tight">{n}</div>
              <div className="mt-2 font-mono text-xs text-mute">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <Section id="how" eyebrow="How it works" title={<>From PDF to verdict <span className="text-mute">in ten minutes.</span></>}>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['01', 'Upload your resume', 'A PDF goes to the server, which extracts the text. You review exactly what was read before anything starts.', 'POST /api/upload-resume'],
            ['02', 'Answer out loud', 'Hit Answer, speak, hit Submit. Whisper transcribes, Llama 3.1 picks the next question, your browser reads it aloud.', 'POST /api/transcribe, /api/chat'],
            ['03', 'Read your report', 'The transcript and resume go back to the model for a verdict, an overall score, skill scores and concrete fixes.', 'POST /api/feedback'],
          ].map(([n, t, d, tag]) => (
            <div key={n} className="card flex flex-col p-6">
              <span className="font-mono text-sm text-accent">{n}</span>
              <h3 className="mt-5 text-xl font-semibold tracking-tight">{t}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-mute">{d}</p>
              <code className="mt-6 inline-block self-start rounded border border-line bg-base px-2 py-1 font-mono text-[11px] text-mute">{tag}</code>
            </div>
          ))}
        </div>
      </Section>

      {/* architecture */}
      <Section id="architecture" eyebrow="Architecture" title={<>Under the hood, <span className="text-mute">deliberately simple.</span></>} sub="A React client owns the session. Four stateless serverless functions do the heavy lifting. There is no database to run or leak." className="bg-surface/40">
        <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <div className="card p-5">
            <p className="eyebrow text-accent">Browser</p>
            <h3 className="mt-2 font-semibold">React + Vite client</h3>
            <ul className="mt-4 space-y-1.5 font-mono text-xs text-mute">
              <li>MediaRecorder: capture</li><li>SpeechSynthesis: speak</li><li>history[] + timer: session</li><li>Tailwind: UI</li>
            </ul>
          </div>
          <div className="flex flex-col items-center justify-center gap-1 py-2 font-mono text-[10px] text-mute">
            <span>audio / json</span><span className="text-lg text-accent md:hidden">&darr;</span><span className="hidden text-lg text-accent md:block">&harr;</span>
          </div>
          <div className="card border-accent/30 p-5">
            <p className="eyebrow text-accent">Vercel</p>
            <h3 className="mt-2 font-semibold">Serverless /api</h3>
            <ul className="mt-4 space-y-1.5 font-mono text-xs text-mute">
              <li>/upload-resume</li><li>/transcribe</li><li>/chat</li><li>/feedback</li>
            </ul>
            <p className="mt-4 text-xs text-mute">Stateless. Nothing persists between calls.</p>
          </div>
          <div className="flex flex-col items-center justify-center gap-1 py-2 font-mono text-[10px] text-mute">
            <span>prompts</span><span className="text-lg text-accent md:hidden">&darr;</span><span className="hidden text-lg text-accent md:block">&harr;</span>
          </div>
          <div className="card p-5">
            <p className="eyebrow text-accent">Models</p>
            <h3 className="mt-2 font-semibold">Parsing + inference</h3>
            <ul className="mt-4 space-y-1.5 font-mono text-xs text-mute">
              <li>PDF text extraction</li><li>Whisper: speech to text</li><li>Llama 3.1: questions</li><li>Llama 3.1: scoring</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {[
            ['1', 'The client owns the session', 'History lives in React state and is sent with every call.'],
            ['2', 'Functions stay stateless', 'Each endpoint takes input and returns output. Easy to reason about, easy to scale.'],
            ['3', 'Voice without a voice stack', 'Speech output comes from the browser, so there is no TTS service to pay for.'],
            ['4', 'Hard stops', 'A wall-clock timer and a sign-off check end the session through one guarded exit.'],
          ].map(([n, t, d]) => (
            <div key={n} className="card p-5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent font-mono text-xs font-medium text-on-accent">{n}</span>
              <h4 className="mt-4 text-sm font-semibold">{t}</h4>
              <p className="mt-2 text-xs leading-relaxed text-mute">{d}</p>
            </div>
          ))}
        </div>

        <CodeTabs />
      </Section>

      {/* api */}
      <Section id="api" eyebrow="Protocol" title={<>A small, <span className="text-mute">explicit</span> API surface.</>} sub="Four POST endpoints. Failures return a non-2xx status with an { error } body, which the UI shows with a retry.">
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-[11px] uppercase tracking-wider text-mute">
                {['Endpoint', 'Request', 'Response', 'Notes'].map((h) => <th key={h} className="px-5 py-3 font-normal">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line align-top">
              {[
                ['/api/upload-resume', 'multipart: resume (PDF)', '{ text }', 'Server-side text extraction. Scanned PDFs yield no text and are rejected.'],
                ['/api/transcribe', 'multipart: audio', '{ text }', 'Whisper. Empty text shows a "could not hear anything" prompt.'],
                ['/api/chat', '{ history, resumeText }', '{ reply }', 'Next interviewer line. The first call sends an empty history.'],
                ['/api/feedback', '{ history, resumeText }', '{ hiring_verdict, overall_score, detailed_metrics, strengths, areas_for_improvement }', 'Called once, when the session ends.'],
              ].map(([e, req, res, n]) => (
                <tr key={e}>
                  <td className="px-5 py-4 font-mono text-xs"><span className="mr-2 rounded bg-accent/15 px-1.5 py-0.5 text-[10px] text-accent">POST</span>{e}</td>
                  <td className="px-5 py-4 font-mono text-xs text-mute">{req}</td>
                  <td className="px-5 py-4 font-mono text-xs text-mute">{res}</td>
                  <td className="px-5 py-4 text-xs leading-relaxed text-mute">{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* stack */}
      <Section id="stack" eyebrow="Tech stack" title={<>Modern tools, <span className="text-mute">no black boxes.</span></>} sub="Few dependencies. The interesting parts are written by hand so every behavior can be explained." className="bg-surface/40">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ['Frontend', [['React + Vite', 'Component state, fast dev loop'], ['Tailwind CSS', 'Design tokens as CSS variables'], ['lucide-react', 'Icons']]],
            ['Voice', [['MediaRecorder', 'Capture microphone audio'], ['Whisper', 'Speech to text'], ['Web Speech API', 'Spoken questions']]],
            ['Intelligence', [['Llama 3.1', 'Question generation and grading'], ['Resume-grounded prompts', 'Context comes from your PDF'], ['JSON report', 'Typed shape the UI renders']]],
            ['Platform', [['Vercel Functions', 'Four stateless endpoints'], ['PDF extraction', 'Resume to plain text'], ['No database', 'Nothing to store or leak']]],
          ].map(([title, items]) => (
            <div key={title} className="card p-5">
              <p className="eyebrow text-accent">{title}</p>
              <ul className="mt-4 space-y-4">
                {items.map(([n, d]) => <li key={n}><div className="text-sm font-medium">{n}</div><div className="mt-0.5 text-xs text-mute">{d}</div></li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* tradeoffs */}
      <Section id="tradeoffs" eyebrow="Design decisions" title={<>Honest tradeoffs, <span className="text-mute">on purpose.</span></>} sub="Every system is a set of choices. Here are the ones that shaped Panelist, including what each one costs.">
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ['Browser speech, not neural TTS', 'Free, instant and no extra service. The cost: voice quality depends on your OS and browser.'],
            ['Stateless server, stateful client', 'Nothing is stored, so there is nothing to leak. The cost: the full history is resent each turn and a refresh ends the session.'],
            ['Fixed shape: 12 turns, 10 minutes', 'It feels like a real screen and keeps sessions comparable. The cost: no free-form length yet.'],
            ['LLM-graded report', 'Fast, and the rubric is consistent across sessions. The cost: it is a coach, not an oracle. Read scores as relative signals.'],
          ].map(([t, d], i) => (
            <div key={t} className="card p-6">
              <span className="font-mono text-xs text-accent">0{i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* use cases */}
      <Section id="use-cases" eyebrow="Use cases" title={<>Made for people <span className="text-mute">with a date on the calendar.</span></>} className="bg-surface/40">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['Campus placements', 'Practice explaining your projects to someone who has read them, before the real panel does.'],
            ['Switching stacks', 'Find out whether your story about the move holds up when it is questioned out loud.'],
            ['Pre-onsite warm-up', 'Shake off the rust the night before. Ten minutes, one report, a short list of fixes.'],
          ].map(([t, d]) => (
            <div key={t} className="card p-6">
              <h3 className="text-lg font-semibold tracking-tight">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* faq */}
      <Section id="faq" eyebrow="FAQ" title="Questions, answered.">
        <div className="max-w-3xl divide-y divide-line border-y border-line">
          {[
            ['Is my resume stored?', 'Panelist has no database and does not save your resume or transcript. Your resume text and answers are sent to the model provider to generate questions and the report, so leave out anything you would not want processed.'],
            ['Which browsers work best?', 'Chrome and Edge. You need microphone permission, audio recording and speech synthesis. Available voices vary by operating system.'],
            ['Why does it say my PDF is unreadable?', 'The PDF needs selectable text. If you cannot highlight words in it, it is probably a scan. Export a fresh PDF from your original document.'],
            ['Why should I wear headphones?', 'The interviewer speaks through your speakers. Without headphones, your microphone can pick that up on the next answer.'],
            ['Can I stop early?', 'Yes. Use End after your first answer and the report is generated from the turns so far.'],
            ['How is the report generated?', 'A language model reads the full transcript alongside your resume and returns a verdict, an overall score, skill scores, strengths and gaps. Treat it as coaching, not a prediction.'],
            ['What does it cost?', 'Nothing. It is free to use.'],
          ].map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left font-medium">
                {q} <ChevronDown size={16} className="shrink-0 text-mute transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      {/* cta */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-line-strong bg-surface px-6 py-20 text-center">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
          <div className="pointer-events-none absolute left-1/2 top-0 h-60 w-[600px] -translate-x-1/2 rounded-full bg-accent/15 blur-[100px]" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-4xl font-semibold tracking-[-0.03em] md:text-6xl">Your next interview starts with this one.</h2>
            <p className="mx-auto mt-5 max-w-md text-mute">Upload a PDF, grab headphones, and give it ten minutes.</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <button onClick={onStart} className="btn btn-primary !px-6 !py-3 !text-base">Start interview <ArrowRight size={16} /></button>
              <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !px-6 !py-3 !text-base">View source <ArrowUpRight size={15} /></a>
            </div>
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-mute">Voice mock interviews built from your resume.</p>
          </div>
          <div>
            <p className="eyebrow">Product</p>
            <ul className="mt-4 space-y-2 text-sm text-mute">
              {NAV.map(([l, id]) => <li key={id}><a href={`#${id}`} className="hover:text-fg">{l}</a></li>)}
            </ul>
          </div>
          <div>
            <p className="eyebrow">Project</p>
            <ul className="mt-4 space-y-2 text-sm text-mute">
              <li><a href={GITHUB} target="_blank" rel="noopener noreferrer" className="hover:text-fg">GitHub</a></li>
              <li><a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="hover:text-fg">LinkedIn</a></li>
              <li><a href={DEMO} target="_blank" rel="noopener noreferrer" className="hover:text-fg">Demo video</a></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 border-t border-line px-6 py-6 font-mono text-xs text-mute">
          <span>&copy; 2026 Panelist. Built by Akshat Pandey.</span>
          <span>Free &amp; open source</span>
        </div>
      </footer>
    </div>
  );
}