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
    <div className="grid gap-14 pt-12 lg:grid-cols-[1fr_1.1fr] lg:pt-20">
      <div className="animate-rise">
        <p className="eyebrow">Step 01 / 04</p>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl">Drop in your resume.</h1>
        <p className="mt-5 max-w-md leading-relaxed text-mute">
          Every question is generated from what you wrote. Specific resumes get specific, harder interviews.
        </p>

        <ul className="mt-10 max-w-md space-y-3 text-sm">
          {[
            'Include numbers: latency, users, revenue, scale.',
            'Name your stack. The interviewer will ask why you chose it.',
            'Use a text-based PDF. If you can highlight the words, it works.',
          ].map((t) => (
            <li key={t} className="flex gap-3 text-mute">
              <Check size={16} className="mt-0.5 shrink-0 text-accent" /> {t}
            </li>
          ))}
        </ul>

        <dl className="mt-10 max-w-md divide-y divide-line border-y border-line font-mono text-xs">
          <div className="flex justify-between py-3"><dt className="text-mute">format</dt><dd>12 questions / ~10 min</dd></div>
          <div className="flex justify-between py-3"><dt className="text-mute">input</dt><dd>voice via microphone</dd></div>
          <div className="flex justify-between py-3"><dt className="text-mute">storage</dt><dd>nothing saved</dd></div>
        </dl>
      </div>

      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); processFile(e.dataTransfer.files[0]); }}
        className={`relative flex min-h-[400px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed px-8 text-center transition focus-within:border-accent ${over ? 'border-accent bg-accent/5' : 'border-line-strong bg-surface hover:border-accent/60'}`}
      >
        <input type="file" className="sr-only" accept=".pdf,application/pdf" onChange={(e) => processFile(e.target.files[0])} disabled={loading} />
        {loading ? (
          <>
            <Loader2 size={26} className="animate-spin text-accent" />
            <p className="mt-5 font-medium">Extracting text</p>
            <div className="mt-4 h-px w-40 overflow-hidden bg-line-strong">
              <div className="h-full w-1/3 animate-sweep bg-accent" />
            </div>
          </>
        ) : (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line-strong bg-raised">
              <Upload size={20} className="text-accent" />
            </div>
            <p className="mt-5 text-lg font-medium">Drop your PDF here</p>
            <p className="mt-1 text-sm text-mute">or click to browse. PDF only, up to {MAX_MB} MB.</p>
          </>
        )}
        {error && <p role="alert" className="mt-6 max-w-xs text-sm text-bad">{error}</p>}
      </label>
    </div>
  );
}