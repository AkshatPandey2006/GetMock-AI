export function LogoMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="4" className="fill-accent" />
      <path d="M8 14v4M13 10v12M18 6v20M23 12v8" className="stroke-on-accent" strokeWidth="3" fill="none" />
    </svg>
  );
}

export default function Logo({ size = 26 }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-display text-[22px] font-extrabold leading-none tracking-tight">
      <LogoMark size={size} />
      Panelist
    </span>
  );
}