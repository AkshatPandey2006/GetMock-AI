export function LogoMark({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="rgb(var(--accent))" />
      <path d="M9 14v4M13.5 10v12M18.5 7v18M23 12v8" stroke="rgb(var(--on-accent))" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export default function Logo({ size = 24 }) {
  return (
    <span className="inline-flex items-center gap-2 font-semibold tracking-tight">
      <LogoMark size={size} />
      Panelist
    </span>
  );
}