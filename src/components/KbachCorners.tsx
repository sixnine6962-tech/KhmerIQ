/**
 * Delicate translucent gold Khmer Kbach corner ornaments rendered inside
 * primary Liquid Glass cards without interfering with pointer events.
 */
function KbachCornerSvg({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none w-8 h-8 sm:w-10 sm:h-10 ${className}`}
    >
      <path
        d="M4 34V16C4 9.373 9.373 4 16 4H34"
        stroke="rgba(251, 191, 36, 0.25)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M9 27V17C9 12.582 12.582 9 17 9H27"
        stroke="rgba(251, 191, 36, 0.18)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M11 11C14.2 11 16.5 13.3 16.5 16.5C13.3 16.5 11 14.2 11 11Z"
        fill="rgba(251, 191, 36, 0.16)"
        stroke="rgba(251, 191, 36, 0.25)"
        strokeWidth="1"
      />
      <circle cx="21" cy="9" r="1.4" fill="rgba(251, 191, 36, 0.25)" />
      <circle cx="9" cy="21" r="1.4" fill="rgba(251, 191, 36, 0.25)" />
    </svg>
  );
}

export default function KbachCorners() {
  return (
    <>
      <KbachCornerSvg className="absolute top-2.5 left-2.5" />
      <KbachCornerSvg className="absolute top-2.5 right-2.5 -scale-x-100" />
      <KbachCornerSvg className="absolute bottom-2.5 left-2.5 -scale-y-100" />
      <KbachCornerSvg className="absolute bottom-2.5 right-2.5 -scale-x-100 -scale-y-100" />
    </>
  );
}
