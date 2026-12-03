import React, { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';

export default function FileUpload({ onUpload }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);

  const processFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') return setError('That file is not a PDF. Export your resume as a PDF and try again.');
    setError('');
    setLoading(true);
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const res = await fetch('/api/upload-resume', { method: 'POST', body: formData });
      const data = await res.json();
      if (!data.text) throw new Error('empty');
      onUpload(data.text);
    } catch (err) {
      console.error(err);
      setError('We could not read that resume. Check that the PDF contains selectable text, then try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-16 pt-10 lg:grid-cols-[1fr_1.1fr] lg:pt-20">
      <div>
        <h1 className="font-display text-5xl leading-[1.05] tracking-tight md:text-6xl">Start with your resume.</h1>
        <p className="mt-6 max-w-sm leading-relaxed text-mute">
          The interviewer builds its questions from what you wrote, so the more specific the resume, the harder the interview.
        </p>
        <dl className="mt-12 max-w-sm divide-y divide-line border-y border-line text-sm">
          <div className="flex justify-between py-4"><dt className="text-mute">Format</dt><dd>12 questions, about 10 minutes</dd></div>
          <div className="flex justify-between py-4"><dt className="text-mute">Input</dt><dd>Your voice, via microphone</dd></div>
          <div className="flex justify-between py-4"><dt className="text-mute">Storage</dt><dd>Nothing is saved</dd></div>
        </dl>
      </div>

      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); processFile(e.dataTransfer.files[0]); }}
        className={`flex min-h-[380px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-8 text-center transition ${over ? 'border-forest bg-forest/5' : 'border-ink/25 bg-paper hover:border-forest'}`}
      >
        <input type="file" className="hidden" accept=".pdf" onChange={(e) => processFile(e.target.files[0])} />
        {loading ? (
          <>
            <Loader2 size={28} className="animate-spin text-forest" />
            <p className="mt-5 font-medium">Reading your resume</p>
          </>
        ) : (
          <>
            <Upload size={26} className="text-forest" />
            <p className="mt-5 text-lg font-medium">Drop your PDF here</p>
            <p className="mt-1 text-sm text-mute">or click to choose a file</p>
          </>
        )}
        {error && <p role="alert" className="mt-6 max-w-xs text-sm text-red-800">{error}</p>}
      </label>
    </div>
  );
}
