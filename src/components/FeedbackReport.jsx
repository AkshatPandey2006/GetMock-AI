import { useState, useEffect } from 'react';
import { Printer, Copy, Check, RotateCcw, ChevronDown } from 'lucide-react';

const tone = (verdict = '') => {
  const v = verdict.toLowerCase();
  if (/\b(no|not|reject|fail)\b/.test(v)) return { text: 'text-bad', ring: 'rgb(var(--bad))', chip: 'border-bad/40 bg-bad/10 text-bad' };
  if (/strong/.test(v)) return { text: 'text-accent', ring: 'rgb(var(--accent))', chip: 'border-accent/40 bg-accent/10 text-accent' };
  if (/lean|maybe|borderline|mixed/.test(v)) return { text: 'text-warn', ring: 'rgb(var(--warn))', chip: 'border-warn/40 bg-warn/10 text-warn' };
  if (/hire/.test(v)) return { text: 'text-accent', ring: 'rgb(var(--accent))', chip: 'border-accent/40 bg-accent/10 text-accent' };
  return { text: 'text-warn', ring: 'rgb(var(--warn))', chip: 'border-warn/40 bg-warn/10 text-warn' };
};

const barColor = (v) => (v >= 75 ? 'bg-accent' : v >= 50 ? 'bg-warn' : 'bg-bad');

export default function FeedbackReport({ data, error, transcript = [], onRetry, onRestart }) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (data) { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); } }, [data]);

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <p className="eyebrow text-bad">Report failed</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">We could not generate your report.</h1>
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
        <div className="h-px w-48 overflow-hidden bg-line-strong"><div className="h-full w-1/3 animate-sweep bg-accent" /></div>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">Scoring your interview</h1>
        <ul className="mt-5 space-y-1.5 font-mono text-xs text-mute">
          <li className="animate-blink">reading transcript</li>
          <li className="animate-blink" style={{ animationDelay: '.3s' }}>checking answers against your resume</li>
          <li className="animate-blink" style={{ animationDelay: '.6s' }}>writing report</li>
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
  const R = 52;
  const C = 2 * Math.PI * R;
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
    <div className="animate-rise pt-10 lg:pt-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow">Step 04 / 04 &middot; Interview report &middot; {date}</p>
        <div className="no-print flex gap-2">
          <button onClick={copySummary} className="btn btn-ghost !py-1.5">{copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy summary</>}</button>
          <button onClick={() => window.print()} className="btn btn-ghost !py-1.5"><Printer size={14} /> Save PDF</button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        <section className="card flex flex-col justify-between p-7">
          <div>
            <p className="text-sm text-mute">Hiring verdict</p>
            <span className={`mt-3 inline-block rounded-full border px-3 py-1 font-mono text-xs ${t.chip}`}>{data.hiring_verdict}</span>
          </div>
          <div className="mt-10 flex items-center gap-6">
            <svg width="124" height="124" viewBox="0 0 124 124" role="img" aria-label={`Overall score ${score} out of ${outOf}`}>
              <circle cx="62" cy="62" r={R} fill="none" stroke="rgb(var(--fg) / 0.1)" strokeWidth="8" />
              <circle cx="62" cy="62" r={R} fill="none" stroke={t.ring} strokeWidth="8" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={mounted ? C * (1 - pct / 100) : C}
                transform="rotate(-90 62 62)" style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.2,.7,.2,1)' }} />
            </svg>
            <div>
              <div className={`text-6xl font-semibold leading-none tracking-tight ${t.text}`}>{data.overall_score}</div>
              <div className="mt-2 font-mono text-xs text-mute">overall / {outOf}</div>
            </div>
          </div>
        </section>

        <section className="card p-7">
          <h2 className="text-sm font-medium">Skill breakdown</h2>
          <dl className="mt-5 space-y-5">
            {metrics.length === 0 && <p className="text-sm text-mute">No breakdown was returned.</p>}
            {metrics.map(([key, value]) => (
              <div key={key}>
                <div className="flex items-baseline justify-between text-sm">
                  <dt className="capitalize">{key.replace(/_/g, ' ')}</dt>
                  <dd className="font-mono text-xs text-mute">{value}%</dd>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-fg/10">
                  <div className={`h-full rounded-full ${barColor(value)}`} style={{ width: mounted ? `${Math.max(0, Math.min(100, value))}%` : '0%', transition: 'width 1s cubic-bezier(.2,.7,.2,1)' }} />
                </div>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {[['What worked', strengths, 'text-accent'], ['What to fix', gaps, 'text-warn']].map(([title, items, color]) => (
          <section key={title} className="card p-7">
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
            <ol className="mt-5 divide-y divide-line">
              {items.length === 0 && <li className="py-3 text-sm text-mute">Nothing returned.</li>}
              {items.map((s, i) => (
                <li key={i} className="flex gap-4 py-3.5 text-sm leading-relaxed">
                  <span className={`font-mono text-xs ${color}`}>{String(i + 1).padStart(2, '0')}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      {transcript.length > 0 && (
        <details className="card group mt-6">
          <summary className="flex cursor-pointer list-none items-center justify-between px-7 py-5 text-sm font-medium">
            Full transcript <span className="flex items-center gap-2 font-mono text-xs font-normal text-mute">{transcript.length} messages <ChevronDown size={15} className="transition group-open:rotate-180" /></span>
          </summary>
          <div className="space-y-5 border-t border-line px-7 py-6">
            {transcript.map((m, i) => (
              <div key={i}>
                <div className={`font-mono text-[11px] uppercase tracking-wider ${m.sender === 'ai' ? 'text-accent' : 'text-mute'}`}>{m.sender === 'ai' ? 'Interviewer' : 'You'}</div>
                <p className="mt-1.5 text-sm leading-relaxed text-fg/90">{m.text}</p>
              </div>
            ))}
          </div>
        </details>
      )}

      <div className="no-print mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-8">
        <button onClick={onRestart} className="btn btn-primary"><RotateCcw size={15} /> Run another interview</button>
        <p className="text-sm text-mute">Treat scores as coaching, not a prediction.</p>
      </div>
    </div>
  );
}