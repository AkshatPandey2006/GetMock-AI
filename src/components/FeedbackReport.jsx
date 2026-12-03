import React from 'react';
import { Printer } from 'lucide-react';

export default function FeedbackReport({ data }) {
  if (!data) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="h-px w-40 overflow-hidden bg-line"><div className="h-full w-1/3 animate-bar bg-forest" style={{ transformOrigin: 'left' }} /></div>
        <p className="mt-6 font-display text-3xl">Writing your report</p>
        <p className="mt-2 text-sm text-mute">This usually takes a few seconds.</p>
      </div>
    );
  }

  return (
    <div className="pt-10 lg:pt-16">
      <div className="grid gap-14 border-b border-line pb-14 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <p className="text-sm text-mute">Hiring verdict</p>
          <h1 className="mt-2 font-display text-5xl leading-tight tracking-tight md:text-6xl">{data.hiring_verdict}</h1>
          <div className="mt-10 flex items-baseline gap-3">
            <span className="font-display text-[96px] leading-none text-forest">{data.overall_score}</span>
            <span className="text-sm text-mute">overall score</span>
          </div>
        </div>
        <dl className="divide-y divide-line self-end border-y border-line">
          {Object.entries(data.detailed_metrics).map(([key, value]) => (
            <div key={key} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-4">
              <dt className="capitalize">{key.replace(/_/g, ' ')}</dt>
              <dd className="font-medium">{value}%</dd>
              <div className="col-span-2 h-[3px] bg-ink/10"><div className="h-full bg-forest" style={{ width: `${value}%` }} /></div>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid gap-14 py-14 md:grid-cols-2">
        <section>
          <h2 className="font-display text-3xl">What worked</h2>
          <ul className="mt-6 divide-y divide-line border-t border-line">
            {data.strengths.map((s, i) => <li key={i} className="py-4 leading-relaxed">{s}</li>)}
          </ul>
        </section>
        <section>
          <h2 className="font-display text-3xl">What to fix</h2>
          <ul className="mt-6 divide-y divide-line border-t border-line">
            {data.areas_for_improvement.map((a, i) => <li key={i} className="py-4 leading-relaxed">{a}</li>)}
          </ul>
        </section>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-line pt-10">
        <button onClick={() => window.location.reload()} className="btn btn-solid">Start a new interview</button>
        <button onClick={() => window.print()} className="btn btn-line"><Printer size={16} /> Save as PDF</button>
      </div>
    </div>
  );
}