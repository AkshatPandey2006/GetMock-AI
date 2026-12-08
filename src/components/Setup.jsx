import { useState, useRef, useEffect } from 'react';
import { ArrowRight, FileText, Mic, Check } from 'lucide-react';

export default function Setup({ resume, onBack, onStart }) {
  const [role, setRole] = useState('');
  const [level, setLevel] = useState('standard');
  const [mic, setMic] = useState('idle'); // idle | listening | denied | unsupported
  const [heard, setHeard] = useState(false);
  const [level01, setLevel01] = useState(0);
  const stopRef = useRef(null);

  useEffect(() => () => stopRef.current?.(), []);

  const words = resume.text.trim().split(/\s+/).filter(Boolean).length;
  const preview = resume.text.trim().slice(0, 3000);

  const stopMic = () => { stopRef.current?.(); stopRef.current = null; setMic('idle'); };

  const testMic = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return setMic('unsupported');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      let raf;
      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let peak = 0;
        for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
        const l = Math.min(1, peak / 60);
        setLevel01(l);
        if (l > 0.15) setHeard(true);
        raf = requestAnimationFrame(tick);
      };
      tick();
      stopRef.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        ctx.close();
        setLevel01(0);
      };
      setMic('listening');
    } catch (err) {
      console.error(err);
      setMic('denied');
    }
  };

  const start = () => {
    stopRef.current?.();
    const prefs = [];
    if (role.trim()) prefs.push(`Target role: ${role.trim()}`);
    if (level === 'tough') prefs.push('Difficulty: tough. Probe for specifics, ask about trade-offs and push back on vague answers.');
    const context = prefs.length ? `${resume.text}\n\n[Candidate preferences]\n${prefs.join('\n')}` : resume.text;
    onStart(context);
  };

  const micMessage = {
    idle: heard ? 'Mic works. We heard you.' : 'Check that your browser can hear you.',
    listening: heard ? 'Hearing you clearly.' : 'Say something. The meter should move.',
    denied: 'Microphone blocked. Allow it in your browser settings, then test again.',
    unsupported: 'This browser cannot record audio. Try Chrome or Edge.',
  }[mic];

  return (
    <div className="grid gap-10 pt-12 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
      <section className="animate-rise">
        <p className="eyebrow">Step 02 / 04</p>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl">Check what we read.</h1>
        <p className="mt-4 max-w-lg text-mute">This is the text the interviewer will question you on. If something is missing, fix the PDF and upload again.</p>

        <div className="card mt-8 overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <FileText size={15} className="shrink-0 text-accent" />
              <span className="truncate">{resume.name || 'resume.pdf'}</span>
            </div>
            <div className="flex shrink-0 items-center gap-4 font-mono text-xs text-mute">
              <span>{words} words</span>
              <button onClick={onBack} className="text-fg underline-offset-4 hover:underline">Replace</button>
            </div>
          </div>
          <pre className="max-h-[420px] overflow-y-auto whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-mute">{preview}{resume.text.length > 3000 ? '\n…' : ''}</pre>
        </div>
        {words < 80 && (
          <p className="mt-3 text-sm text-warn">That is a short resume. Expect more generic questions.</p>
        )}
      </section>

      <section className="space-y-4 lg:pt-[7.5rem]">
        <div className="card p-5">
          <label htmlFor="role" className="text-sm font-medium">Target role <span className="font-normal text-mute">(optional)</span></label>
          <input
            id="role" value={role} onChange={(e) => setRole(e.target.value)} maxLength={80}
            placeholder="e.g. Backend engineer, new grad"
            className="mt-3 w-full rounded-lg border border-line-strong bg-base px-3 py-2.5 text-sm placeholder:text-mute/60 focus:border-accent focus:outline-none"
          />
        </div>

        <div className="card p-5">
          <p className="text-sm font-medium">Difficulty</p>
          <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Difficulty">
            {[['standard', 'Standard', 'Conversational probing'], ['tough', 'Tough', 'Pushes back on vague answers']].map(([id, name, desc]) => (
              <button key={id} onClick={() => setLevel(id)} aria-pressed={level === id}
                className={`rounded-lg border p-3 text-left transition ${level === id ? 'border-accent bg-accent/10' : 'border-line-strong hover:bg-fg/5'}`}>
                <div className="text-sm font-medium">{name}</div>
                <div className="mt-0.5 text-xs text-mute">{desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-medium">
              Microphone {heard && <Check size={14} className="text-accent" />}
            </p>
            {mic === 'listening'
              ? <button onClick={stopMic} className="btn btn-ghost !py-1.5">Stop</button>
              : <button onClick={testMic} className="btn btn-ghost !py-1.5"><Mic size={14} /> Test mic</button>}
          </div>
          <div className="mt-4 flex h-6 items-center gap-[3px]" aria-hidden="true">
            {Array.from({ length: 32 }).map((_, i) => (
              <span key={i} className={`h-full w-1 rounded-full transition-colors ${mic === 'listening' && i / 32 < level01 ? 'bg-accent' : 'bg-fg/15'}`} />
            ))}
          </div>
          <p className={`mt-3 text-xs ${mic === 'denied' || mic === 'unsupported' ? 'text-bad' : 'text-mute'}`}>{micMessage}</p>
        </div>

        <button onClick={start} className="btn btn-primary w-full !py-3.5 !text-base">
          Start interview <ArrowRight size={16} />
        </button>
        <p className="text-center text-xs text-mute">Use headphones so your mic does not pick up the interviewer's voice.</p>
      </section>
    </div>
  );
}