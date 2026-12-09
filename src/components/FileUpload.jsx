import { useState } from 'react';
import { Upload, Loader2, Check } from 'lucide-react';

const MAX_MB = 4; // Vercel serverless functions cap request bodies at ~4.5 MB

export default function FileUpload({ onUpload }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);

  const processFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') return setError('That file is not a PDF. Export your resume as a PDF and try again.');
    if (file.size > MAX_MB * 1024 * 1024) return setError(`That PDF is over ${MAX_MB} MB. Export a smaller version and try again.`);
    setError('');
    setLoading(true);
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const res = await fetch('/api/upload-resume', { method: 'POST', body: formData });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.text || !data.text.trim()) throw new Error('empty');
      onUpload({ text: data.text, name: file.name });
    } catch (err) {
      console.error(err);
      setError('We could not read that resume. Check that the PDF contains selectable text (not a scan), then try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid items-center gap-14 pt-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:pt-24">
      <div className="animate-rise">
        <p className="text-sm font-medium text-accent">Step 1 of 4</p>
        <h1 className="mt-3 font-display text-5xl font-semibold leading-[1] tracking-[-0.04em] md:text-6xl">Drop in your resume.</h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-mute">
          Every question is generated from what you wrote. A specific resume gets a specific, harder interview.
        </p>

        <ul className="mt-9 max-w-md space-y-4 text-[15px]">
          {[
            'Include numbers: latency, users, revenue, scale.',
            'Name your stack. The interviewer will ask why you chose it.',
            'Use a text-based PDF. If you can highlight the words, it works.',
          ].map((t) => (
            <li key={t} className="flex gap-3">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/10 text-accent"><Check size={12} /></span>
              {t}
            </li>
          ))}
        </ul>

        <dl className="mt-10 max-w-md divide-y divide-line border-y border-line text-sm">
          <div className="flex justify-between py-3"><dt className="text-mute">Format</dt><dd>12 questions, about 10 minutes</dd></div>
          <div className="flex justify-between py-3"><dt className="text-mute">Input</dt><dd>Your voice, through the microphone</dd></div>
          <div className="flex justify-between py-3"><dt className="text-mute">Storage</dt><dd>Nothing is saved</dd></div>
        </dl>
      </div>

      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); processFile(e.dataTransfer.files[0]); }}
        className={`relative flex min-h-[420px] cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed px-8 text-center transition focus-within:border-accent ${over ? 'border-accent bg-accent/5' : 'border-line-strong bg-surface hover:border-accent/60'}`}
      >
        <input type="file" className="sr-only" accept=".pdf,application/pdf" onChange={(e) => processFile(e.target.files[0])} disabled={loading} />
        {loading ? (
          <>
            <Loader2 size={28} className="animate-spin text-accent" />
            <p className="mt-5 font-display text-xl font-semibold">Reading your resume</p>
            <div className="mt-4 h-1 w-44 overflow-hidden rounded-full bg-fg/10">
              <div className="h-full w-1/3 animate-sweep rounded-full bg-accent" />
            </div>
          </>
        ) : (
          <>
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-on-accent">
              <Upload size={22} />
            </div>
            <p className="mt-6 font-display text-2xl font-semibold tracking-tight">Drop your PDF here</p>
            <p className="mt-2 text-sm text-mute">or click to browse. PDF only, up to {MAX_MB} MB.</p>
          </>
        )}
        {error && <p role="alert" className="mt-6 max-w-xs text-sm text-bad">{error}</p>}
      </label>
    </div>
  );
}