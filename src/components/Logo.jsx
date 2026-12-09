export function LogoMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#2648FF" />
      <path d="M8 14v4M13 10v12M23 12v8" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M18 6v20" stroke="#FFD63D" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export default function Logo({ size = 28 }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-display text-[18px] font-semibold tracking-[-0.03em]">
      <LogoMark size={size} />
      Panelist
    </span>
  );
}