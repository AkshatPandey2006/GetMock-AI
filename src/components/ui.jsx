// Small shared building blocks used by the landing page and the interview screen.

export function Orb({ size = 28, live = false, className = '' }) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      {live && <span className="absolute inset-0 animate-ring rounded bg-accent/40" />}
      <span className="absolute inset-0 rounded bg-accent" />
      <span className="absolute inset-[32%] rounded-[1px] bg-on-accent" />
    </span>
  );
}

export function Bars({ n = 40, live = true, className = 'h-10', color = 'bg-accent' }) {
  return (
    <div className={`flex items-center gap-[3px] ${className}`} aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => (
        <span
          key={i}
          className={`h-full w-[3px] origin-center ${live ? `animate-bar ${color}` : 'scale-y-[.12] bg-fg/20'}`}
          style={{ animationDelay: `${(i * 79) % 900}ms`, animationDuration: `${0.9 + (i % 5) * 0.17}s` }}
        />
      ))}
    </div>
  );
}

export function Ticks({ done, total = 12 }) {
  return (
    <div className="flex gap-[3px]" aria-hidden="true">
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} className={`h-2 w-3.5 ${i < done ? 'bg-accent' : 'bg-fg/15'}`} />
      ))}
    </div>
  );
}