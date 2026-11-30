export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#338dfc" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#lg)" />
      {/* unified-profile rings + agent spark */}
      <circle cx="17" cy="21" r="8.5" fill="none" stroke="white" strokeOpacity=".55" strokeWidth="2" />
      <circle cx="17" cy="21" r="4" fill="white" />
      <path d="M29 8.5l1.6 3.4 3.4 1.6-3.4 1.6L29 18.5l-1.6-3.4-3.4-1.6 3.4-1.6z" fill="#a7f3d0" />
    </svg>
  );
}
