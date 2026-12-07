import { motion } from 'motion/react';

interface KhmerIQLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<KhmerIQLogoProps['size']>, string> = {
  sm: 'w-10 h-10 rounded-[13px]',
  md: 'w-12 h-12 rounded-[16px]',
  lg: 'w-16 h-16 rounded-[20px]',
};

const SVG_CLASSES: Record<NonNullable<KhmerIQLogoProps['size']>, string> = {
  sm: 'w-6 h-6',
  md: 'w-7 h-7',
  lg: 'w-9 h-9',
};

export default function KhmerIQLogo({ size = 'md' }: KhmerIQLogoProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.06, rotateX: 6, rotateY: -6 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      style={{ transformPerspective: 700 }}
      aria-hidden="true"
      className={`relative shrink-0 inline-flex items-center justify-center overflow-hidden select-none ${SIZE_CLASSES[size]} bg-gradient-to-br from-white/75 via-amber-100/45 to-sky-200/40 dark:from-slate-800/80 dark:via-slate-900/75 dark:to-sky-950/80 backdrop-blur-xl border border-white/85 dark:border-amber-200/45 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.9),0_10px_24px_-6px_rgba(245,158,11,0.38)] dark:shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.45),0_10px_26px_-6px_rgba(251,191,36,0.32)]`}
    >
      {/* Subtle 3D Golden + Sky Inner Ambient Glow */}
      <span className="absolute -top-2 -left-2 w-2/3 h-2/3 rounded-full bg-amber-300/45 dark:bg-amber-400/25 blur-md pointer-events-none" />
      <span className="absolute -bottom-2 -right-2 w-2/3 h-2/3 rounded-full bg-sky-400/35 dark:bg-sky-400/25 blur-md pointer-events-none" />

      {/* iOS Liquid Glass Top Specular Gloss */}
      <span className="absolute inset-x-1 top-1 h-2/5 rounded-t-[11px] bg-gradient-to-b from-white/65 to-transparent dark:from-white/25 pointer-events-none" />

      {/* Golden Angkor Kbach Crown + Spark Emblem */}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className={`relative z-10 drop-shadow-[0_2px_6px_rgba(217,119,6,0.45)] ${SVG_CLASSES[size]}`}
      >
        <defs>
          <linearGradient id="khmeriq-gold" x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="khmeriq-gold-dark" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="55%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>

        {/* Central & Side Angkor Prasat / Kbach Crown Spires */}
        <path
          d="M20 4.5C21.6 7.5 23.2 10.2 23.2 13.5C23.2 14.3 23 15.1 22.8 15.8L25.4 12.2C26.7 13.5 27.6 15.3 27.7 17.4L32.8 13.8C32.9 18.1 31.6 22.6 29.8 26.2H10.2C8.4 22.6 7.1 18.1 7.2 13.8L12.3 17.4C12.4 15.3 13.3 13.5 14.6 12.2L17.2 15.8C17 15.1 16.8 14.3 16.8 13.5C16.8 10.2 18.4 7.5 20 4.5Z"
          fill="url(#khmeriq-gold)"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />

        {/* Angkor Tiered Base Band */}
        <rect
          x="9.5"
          y="28"
          width="21"
          height="3.4"
          rx="1.7"
          fill="url(#khmeriq-gold-dark)"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="0.8"
        />
        <rect
          x="12.5"
          y="32.6"
          width="15"
          height="2.4"
          rx="1.2"
          fill="url(#khmeriq-gold)"
          opacity="0.9"
        />

        {/* Glowing IQ Knowledge Spark Inside Crown */}
        <path
          d="M20 15.4L21.35 19.15L25.1 20.5L21.35 21.85L20 25.6L18.65 21.85L14.9 20.5L18.65 19.15L20 15.4Z"
          fill="#FFFFFF"
          stroke="rgba(180,83,9,0.45)"
          strokeWidth="0.6"
        />
      </svg>
    </motion.div>
  );
}
