import { useState, useEffect } from 'react';
import { Printer, Copy, Check, RotateCcw, ChevronDown } from 'lucide-react';

const tone = (verdict = '') => {
  const v = verdict.toLowerCase();
  if (/\b(no|not|reject|fail)\b/.test(v)) return { text: 'text-bad', ring: 'rgb(var(--bad))', chip: 'border-bad/50 bg-bad/10 text-bad' };
  if (/strong/.test(v)) return { text: 'text-good', ring: 'rgb(var(--good))', chip: 'border-good/50 bg-good/10 text-good' };
  if (/lean|maybe|borderline|mixed/.test(v)) return { text: 'text-warn', ring: 'rgb(var(--warn))', chip: 'border-warn/50 bg-warn/10 text-warn' };
  if (/hire/.test(v)) return { text: 'text-good', ring: 'rgb(var(--good))', chip: 'border-good/50 bg-good/10 text-good' };
  return { text: 'text-warn', ring: 'rgb(var(--warn))', chip: 'border-warn/50 bg-warn/10 text-warn' };
};

const barColor = (v) => (v >= 75 ? 'bg-good' : v >= 50 ? 'bg-warn' : 'bg-bad');

export default function FeedbackReport({ data, error, transcript = [], onRetry, onRestart }) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (data) { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); } }, [data]);

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <p className="font-mono text-sm text-bad">Report failed</p>
        <h1 className="mt-3 font-display text-5xl font-extrabold tracking-tight md:text-6xl">We could not generate your report.</h1>
        <p className="mt-3 max-w-md text-sm text-mute">{error}</p>
        <div className="mt-8 flex gap-3">
          <button onClick={onRetry} className="btn btn-primary"><RotateCcw size={15} /> Try again</button>
          <button onClick={onRestart} className="btn btn-ghost">Start over</button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="h-0.5 w-48 overflow-hidden bg-fg/10"><div className="h-full w-1/3 animate-sweep bg-accent" /></div>
        <h1 className="mt-8 font-display text-5xl font-extrabold tracking-tight md:text-6xl">Scoring your interview</h1>
        <ul className="mt-5 space-y-1.5 font-mono text-sm text-mute">
          <li className="animate-blink">Reading the transcript</li>
          <li className="animate-blink" style={{ animationDelay: '.3s' }}>Checking your answers against your resume</li>
          <li className="animate-blink" style={{ animationDelay: '.6s' }}>Writing the report</li>
        </ul>
      </div>
    );
  }

  const metrics = Object.entries(data.detailed_metrics || {});
  const strengths = data.strengths || [];
  const gaps = data.areas_for_improvement || [];
  const score = Number(data.overall_score) || 0;
  const outOf = score <= 10 ? 10 : 100;
  const pct = Math.max(0, Math.min(100, (score / outOf) * 100));
  const t = tone(data.hiring_verdict);
  const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  const copySummary = async () => {
    const lines = [
      `Panelist report (${date})`,
      `Verdict: ${data.hiring_verdict}`,
      `Overall: ${data.overall_score}/${outOf}`,
      '',
      ...metrics.map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}%`),
      '',
      'Strengths:', ...strengths.map((s) => `- ${s}`),
      '',
      'To improve:', ...gaps.map((s) => `- ${s}`),
    ];
    try { await navigator.clipboard.writeText(lines.join('\n')); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch (e) { console.error(e); }
  };

  return (
    <div className="animate-rise pt-12 lg:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">Step 4 of 4 &middot; Report</p>
          <h1 className="mt-4 font-display text-6xl font-extrabold leading-[0.9] tracking-tight md:text-8xl">Your interview report</h1>
          <p className="mt-3 font-mono text-xs text-mute">{date}</p>
        </div>
        <div className="no-print flex gap-2">
          <button onClick={copySummary} className="btn btn-ghost !py-2">{copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy summary</>}</button>
          <button onClick={() => window.print()} className="btn btn-ghost !py-2"><Printer size={14} /> Save PDF</button>
        </div>
      </div>

      <div className="mt-10 grid gap-px border border-line bg-line lg:grid-cols-[1fr_1.2fr]">
        <section className="flex flex-col justify-between bg-surface p-8">
          <div>
            <p className="label">Hiring verdict</p>
            <span className={`mt-3 inline-block rounded border px-3 py-1.5 font-mono text-sm ${t.chip}`}>{data.hiring_verdict}</span>
          </div>
          <div className="mt-12" role="img" aria-label={`Overall score ${score} out of ${outOf}`}>
            <div className="flex items-end gap-3">
              <div className={`font-display text-[150px] font-extrabold leading-[0.78] tracking-tight md:text-[200px] ${t.text}`}>{data.overall_score}</div>
              <div className="pb-2 font-mono text-sm text-mute">out of {outOf}</div>
            </div>
            <div className="mt-8 flex gap-[3px]">
              {Array.from({ length: 20 }).map((_, i) => (
                <span key={i} className="h-3 flex-1 transition-colors duration-700" style={{ transitionDelay: `${i * 35}ms`, background: mounted && i < Math.round(pct / 5) ? t.ring : 'rgb(var(--fg) / 0.12)' }} />
              ))}
            </div>
          </div>
        </section>

        <section className="bg-surface p-8">
          <h2 className="font-display text-3xl font-bold tracking-tight">Skill breakdown</h2>
          <dl className="mt-6 space-y-5">
            {metrics.length === 0 && <p className="text-sm text-mute">No breakdown was returned.</p>}
            {metrics.map(([key, value]) => (
              <div key={key}>
                <div className="flex items-baseline justify-between text-sm">
                  <dt className="capitalize">{key.replace(/_/g, ' ')}</dt>
                  <dd className="font-mono text-xs text-mute">{value}%</dd>
                </div>
                <div className="mt-2 h-2 bg-fg/10">
                  <div className={`h-full ${barColor(value)}`} style={{ width: mounted ? `${Math.max(0, Math.min(100, value))}%` : '0%', transition: 'width 1s cubic-bezier(.2,.7,.2,1)' }} />
                </div>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="mt-px grid gap-px border border-t-0 border-line bg-line md:grid-cols-2">
        {[['What worked', strengths, 'text-good'], ['What to fix', gaps, 'text-warn']].map(([title, items, color]) => (
          <section key={title} className="bg-surface p-8">
            <h2 className={`font-display text-3xl font-bold tracking-tight ${color}`}>{title}</h2>
            <ol className="mt-5 divide-y divide-line">
              {items.length === 0 && <li className="py-3 text-sm text-mute">Nothing returned.</li>}
              {items.map((s, i) => (
                <li key={i} className="flex gap-4 py-4 text-[15px] leading-relaxed">
                  <span className={`font-mono text-sm ${color}`}>{String(i + 1).padStart(2, '0')}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      {transcript.length > 0 && (
        <details className="card group mt-5">
          <summary className="flex cursor-pointer list-none items-center justify-between px-8 py-5 font-semibold">
            Full transcript
            <span className="flex items-center gap-2 font-mono text-xs font-normal text-mute">{transcript.length} messages <ChevronDown size={15} className="transition group-open:rotate-180" /></span>
          </summary>
          <div className="space-y-4 border-t border-line px-8 py-6">
            {transcript.map((m, i) => (
              <div key={i} className={m.sender === 'ai' ? 'mr-10' : 'ml-10'}>
                <div className={`mb-1 font-mono text-[11px] text-mute ${m.sender === 'ai' ? '' : 'text-right'}`}>{m.sender === 'ai' ? 'Interviewer' : 'You'}</div>
                <p className={`rounded px-4 py-2.5 text-sm leading-relaxed ${m.sender === 'ai' ? 'bg-raised' : 'bg-accent text-on-accent'}`}>{m.text}</p>
              </div>
            ))}
          </div>
        </details>
      )}

      <div className="no-print mt-10 flex flex-wrap items-center gap-4 border-t border-line pt-8">
        <button onClick={onRestart} className="btn btn-primary"><RotateCcw size={15} /> Run another interview</button>
        <p className="text-sm text-mute">Treat scores as coaching, not a prediction.</p>
      </div>
    </div>
  );
}