import { useState } from 'react';
import { motion } from 'motion/react';

// ============================================================================
// FOUNDER PROFILE PHOTO URL:
// Upload your own `piseth.jpg` into the `public/` folder, OR paste any public
// image URL below to replace `/piseth.jpg`.
// ============================================================================
export const FOUNDER_AVATAR_URL = '/piseth.jpg';
export const FOUNDER_AVATAR_FALLBACK = '/assets/piseth-founder-fallback.png';

interface FounderAvatarProps {
  size?: 'sm' | 'lg';
  onClick?: () => void;
  title?: string;
}

export default function FounderAvatar({ size = 'sm', onClick, title }: FounderAvatarProps) {
  const [imgSrc, setImgSrc] = useState<string>(FOUNDER_AVATAR_URL);
  const [hovered, setHovered] = useState(false);

  const isLarge = size === 'lg';
  const photoDimensions = isLarge ? 'w-[108px] h-[108px]' : 'w-[56px] h-[56px]';
  const dotSize = isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5';

  const content = (
    <motion.div
      whileHover={onClick ? { scale: 1.12 } : { scale: 1.06 }}
      whileTap={onClick ? { scale: 0.95 } : undefined}
      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative inline-flex items-center justify-center founder-float select-none"
    >
      {/* Animation 1: Smooth Rotating Conic-Gradient Aura Ring (#fbbf24 + #38bdf8) */}
      <span
        aria-hidden="true"
        className="absolute -inset-[3.5px] rounded-full founder-aura-ring opacity-90 blur-[0.4px] shadow-[0_0_16px_rgba(251,191,36,0.45)]"
      />
      <span
        aria-hidden="true"
        className="absolute -inset-[5px] rounded-full founder-aura-ring opacity-40 blur-md"
      />

      {/* Inner Glass Rim + Circular Photo (56x56 for card, 108x108 for Creator Modal) */}
      <div
        className={`relative rounded-full p-[2px] bg-white/85 dark:bg-slate-900/85 backdrop-blur-md overflow-hidden shadow-lg ${
          isLarge ? 'w-[112px] h-[112px]' : 'w-[60px] h-[60px]'
        } flex items-center justify-center`}
      >
        <div className={`relative rounded-full overflow-hidden ${photoDimensions}`}>
          <img
            src={imgSrc}
            alt="PisethAi Founder (TryPiseth.LLC)"
            onError={() => {
              if (imgSrc !== FOUNDER_AVATAR_FALLBACK) {
                setImgSrc(FOUNDER_AVATAR_FALLBACK);
              }
            }}
            className={`${photoDimensions} rounded-full object-cover block`}
          />

          {/* Animation 2b: Glossy Light-Reflection Sweep Across Photo */}
          <motion.span
            aria-hidden="true"
            initial={{ x: '-140%' }}
            animate={hovered ? { x: '160%' } : { x: '-140%' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-y-0 -left-4 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/65 to-transparent"
          />
        </div>
      </div>

      {/* Animation 3: Glowing Emerald Green Online Dot + Radar Pulse Ring */}
      <span
        aria-hidden="true"
        className={`absolute bottom-0 right-0 flex items-center justify-center ${dotSize}`}
      >
        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
        <span
          className={`relative inline-flex rounded-full ${dotSize} bg-emerald-500 border-2 border-white dark:border-slate-900 shadow-[0_0_8px_rgba(16,185,129,0.85)]`}
        />
      </span>
    </motion.div>
  );

  if (!onClick) {
    return content;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title || 'PisethAi Creator Profile'}
      className="relative inline-flex items-center justify-center rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
    >
      {content}
    </button>
  );
}
