import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';

const USER_KHMERIQ_LOGO = '/assets/aistudio/KhmerIQ_Esports_Crown_Emblem_10235ccc.png';

const COSMIC_PARTICLES = [
  { id: 1, x: -165, y: -95, size: 6, delay: 0.05, color: '#fbbf24' },
  { id: 2, x: 175, y: -75, size: 5, delay: 0.25, color: '#38bdf8' },
  { id: 3, x: -145, y: 100, size: 7, delay: 0.4, color: '#f59e0b' },
  { id: 4, x: 160, y: 110, size: 6, delay: 0.15, color: '#60a5fa' },
  { id: 5, x: -85, y: -150, size: 4, delay: 0.55, color: '#fde68a' },
  { id: 6, x: 100, y: -140, size: 5, delay: 0.35, color: '#fbbf24' },
  { id: 7, x: -205, y: 15, size: 5, delay: 0.45, color: '#38bdf8' },
  { id: 8, x: 210, y: 20, size: 4, delay: 0.65, color: '#f59e0b' },
];

export default function IntroSplash() {
  const { t, introPhase, introAudioProgress, startIntro, finishIntro, soundEnabled, toggleSound } =
    useAppSettings();

  // Stage 1: Tap to Launch
  // Stage 2: Diamond TP Studio Reveal (first 35% of PS1 audio)
  // Stage 3: Smooth Fade Animation into User's KhmerIQ Logo (35% -> 100% of PS1 audio)
  const stage: 1 | 2 | 3 =
    introPhase === 'idle' ? 1 : introAudioProgress >= 0.35 ? 3 : 2;

  return (
    <motion.div
      key="khmeriq-3d-studio-intro"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      role="dialog"
      aria-modal="true"
      aria-label={t.appName}
      className="fixed inset-0 z-[100] bg-[#05070e] text-white flex flex-col items-center justify-center px-5 py-8 overflow-hidden select-none"
      style={{ perspective: 1400 }}
    >
      {/* Sleek Dark Cosmic / Liquid Glass Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            stage === 3
              ? 'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.20) 0%, rgba(251, 191, 36, 0.14) 34%, rgba(5, 7, 14, 0.98) 74%)'
              : 'radial-gradient(circle at 50% 45%, rgba(251, 191, 36, 0.16) 0%, rgba(59, 130, 246, 0.08) 36%, rgba(5, 7, 14, 0.98) 74%)',
          transition: 'background 800ms ease',
        }}
      />

      {/* Subtle Kbach Gold Filigree Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: "url('/assets/khmer_kbach_hd.png?v=4')",
          backgroundRepeat: 'repeat',
          backgroundSize: '180px 180px',
          filter: 'sepia(1) saturate(2.4) hue-rotate(8deg)',
        }}
      />

      {/* Always-Visible Top-Right Mute / Unmute Button */}
      <div className="fixed top-4 right-4 sm:top-5 sm:right-6 z-[110] flex items-center gap-2">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundEnabled ? t.soundMuteTooltip : t.soundUnmuteTooltip}
          title={soundEnabled ? t.soundMuteTooltip : t.soundUnmuteTooltip}
          className="w-11 h-11 rounded-2xl bg-slate-900/75 border border-amber-400/35 text-amber-200 hover:text-white hover:border-amber-300/70 backdrop-blur-xl flex items-center justify-center transition-all cursor-pointer shadow-[0_0_24px_rgba(251,191,36,0.16)]"
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
        </button>
      </div>

      {/* Cinematic 3 Stages */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center text-center">
        <AnimatePresence mode="wait">
          {/* STAGE 1: LAUNCH GATE */}
          {stage === 1 && (
            <motion.div
              key="intro-stage-1"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              {/* Glowing 3D KhmerIQ User Emblem */}
              <motion.div
                animate={{
                  y: [0, -8, 0],
                  rotateY: [-6, 6, -6],
                }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative mb-5"
              >
                <div
                  aria-hidden="true"
                  className="absolute -inset-6 rounded-full bg-gradient-to-tr from-amber-500/25 via-sky-500/20 to-amber-300/25 blur-2xl"
                />
                <img
                  src={USER_KHMERIQ_LOGO}
                  alt="ប្រាជ្ញាខ្មែរ • KhmerIQ"
                  referrerPolicy="no-referrer"
                  className="relative w-48 sm:w-60 h-auto object-contain drop-shadow-[0_14px_38px_rgba(251,191,36,0.38)]"
                />
              </motion.div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-b from-white via-amber-100 to-amber-300 bg-clip-text text-transparent mb-2.5">
                {t.appName}
              </h1>

              <p className="text-xs sm:text-sm font-semibold tracking-wider text-sky-200/85 mb-8">
                TryPiseth.LLC - Digital Gaming Technology of Cambodia
              </p>

              <motion.button
                type="button"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={startIntro}
                className="min-h-[54px] px-7 sm:px-8 py-3.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 text-slate-950 font-extrabold text-sm sm:text-base tracking-wide inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_40px_rgba(251,191,36,0.5)] border border-amber-100/80"
              >
                <span>{t.enterTpBtn}</span>
              </motion.button>
            </motion.div>
          )}

          {/* STAGE 2: STUDIO LOGO REVEAL (Diamond TP) */}
          {stage === 2 && (
            <motion.div
              key="intro-stage-2"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex flex-col items-center py-6"
            >
              {/* Floating Cosmic Particles */}
              {COSMIC_PARTICLES.map((p) => (
                <motion.span
                  key={p.id}
                  aria-hidden="true"
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                  animate={{
                    opacity: [0, 0.95, 0],
                    x: p.x,
                    y: p.y,
                    scale: [0.4, 1.3, 0.2],
                  }}
                  transition={{
                    duration: 3.0,
                    delay: p.delay,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  style={{
                    width: p.size,
                    height: p.size,
                    backgroundColor: p.color,
                    boxShadow: `0 0 12px ${p.color}`,
                  }}
                  className="pointer-events-none absolute top-1/2 left-1/2 rounded-full"
                />
              ))}

              {/* 3D Rotating Golden Diamond Shape Emblem with Bold Gold TP Inside */}
              <div className="relative flex items-center justify-center my-8 sm:my-10" style={{ perspective: 1100 }}>
                <div
                  aria-hidden="true"
                  className="absolute w-52 h-52 rounded-full bg-gradient-to-tr from-amber-500/35 via-orange-400/25 to-yellow-300/30 blur-3xl pointer-events-none"
                />

                {/* Expanding Golden Pulse Ring */}
                <motion.div
                  aria-hidden="true"
                  initial={{ scale: 0.85, opacity: 0.7 }}
                  animate={{ scale: 2.0, opacity: 0 }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute w-40 h-40 sm:w-44 sm:h-44 rotate-45 rounded-[24px] border border-amber-300/55 pointer-events-none"
                />

                <motion.div
                  initial={{ rotateY: -180, scale: 0.65 }}
                  animate={{
                    rotateY: [0, 12, -12, 0],
                    scale: 1,
                  }}
                  transition={{
                    rotateY: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
                    scale: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
                  }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div className="relative w-36 h-36 sm:w-44 sm:h-44 rotate-45 rounded-[24px] p-[2.5px] bg-gradient-to-br from-amber-100 via-amber-400 to-orange-600 shadow-[0_0_55px_rgba(251,191,36,0.52)]">
                    <div className="relative w-full h-full rounded-[21.5px] bg-[#09090b] border border-amber-200/35 overflow-hidden flex items-center justify-center">
                      <div
                        aria-hidden="true"
                        className="absolute inset-2.5 rounded-[14px] border border-amber-400/25 pointer-events-none"
                      />

                      {/* Golden Shine Sweep */}
                      <motion.div
                        aria-hidden="true"
                        initial={{ x: '-160%' }}
                        animate={{ x: ['-160%', '220%'] }}
                        transition={{
                          duration: 1.6,
                          repeat: Infinity,
                          repeatDelay: 0.8,
                          ease: 'easeInOut',
                        }}
                        className="pointer-events-none absolute -inset-y-10 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-amber-200/45 to-transparent"
                      />

                      {/* Counter-Rotated Bold Metallic Gold TP Monogram */}
                      <div className="-rotate-45 flex items-center justify-center">
                        <span
                          className="text-5xl sm:text-6xl font-black tracking-[0.12em] leading-none bg-gradient-to-b from-amber-50 via-amber-300 to-orange-500 bg-clip-text text-transparent"
                          style={{
                            filter: 'drop-shadow(0 4px 18px rgba(251, 191, 36, 0.55))',
                          }}
                        >
                          TP
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              <motion.h2
                initial={{ opacity: 0, y: 12, letterSpacing: '0.25em' }}
                animate={{ opacity: 1, y: 0, letterSpacing: '0.12em' }}
                transition={{ duration: 0.7, delay: 0.25 }}
                className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-amber-100 via-amber-300 to-orange-400 bg-clip-text text-transparent mb-3"
              >
                TryPiseth.LLC
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.45 }}
                className="text-xs sm:text-sm font-bold tracking-[0.2em] text-amber-200/85 mb-6"
              >
                DIGITAL GAMING TECHNOLOGY OF CAMBODIA (D.G.T.C)
              </motion.p>

              {/* Progress indicator synced to the PS1 audio */}
              <div className="w-56 sm:w-64 h-1 rounded-full bg-slate-800/80 overflow-hidden border border-white/10">
                <div
                  style={{
                    transform: `scaleX(${Math.min(1, Math.max(0, introAudioProgress))})`,
                    transformOrigin: 'left center',
                  }}
                  className="h-full w-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 will-change-transform"
                />
              </div>
            </motion.div>
          )}

          {/* STAGE 3: SMOOTH FADE ANIMATION INTO USER'S KHMERIQ LOGO */}
          {stage === 3 && (
            <motion.div
              key="intro-stage-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="relative flex flex-col items-center py-4"
            >
              {/* Soft Light Glow Aura behind Logo on Fade-In */}
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: [0.95, 1.15, 1], opacity: [0, 0.85, 0.45] }}
                transition={{ duration: 1.8, ease: 'easeOut' }}
                className="pointer-events-none absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-gradient-to-r from-amber-300/35 via-sky-300/25 to-amber-200/35 blur-3xl"
              />

              {/* User's KhmerIQ Logo entering with smooth Fade Animation */}
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="relative mb-6"
              >
                <img
                  src={USER_KHMERIQ_LOGO}
                  alt="ប្រាជ្ញាខ្មែរ • KhmerIQ Logo"
                  referrerPolicy="no-referrer"
                  className="relative w-64 sm:w-80 md:w-[350px] h-auto object-contain drop-shadow-[0_14px_40px_rgba(251,191,36,0.48)]"
                />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.35, ease: 'easeOut' }}
                className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-white to-sky-300 bg-clip-text text-transparent mb-2.5"
              >
                ប្រាជ្ញាខ្មែរ • KhmerIQ
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.6, ease: 'easeOut' }}
                className="text-xs sm:text-sm font-semibold tracking-wider text-sky-200/90 max-w-lg mb-6"
              >
                SMART KHMER PUZZLE & KNOWLEDGE GAME | Developed by TryPiseth.LLC
              </motion.p>

              {/* Progress Bar tracking remaining PS1 audio */}
              <div className="w-56 sm:w-64 h-1 rounded-full bg-slate-800/80 overflow-hidden border border-white/10">
                <div
                  style={{
                    transform: `scaleX(${Math.min(1, Math.max(0, introAudioProgress))})`,
                    transformOrigin: 'left center',
                  }}
                  className="h-full w-full bg-gradient-to-r from-amber-300 via-sky-300 to-amber-400 will-change-transform"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom-Right Skip Button during Stages 2 & 3 */}
      {stage !== 1 && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={finishIntro}
          className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[110] min-h-[42px] px-4 py-2 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 backdrop-blur-xl text-xs sm:text-sm font-semibold text-white/90 hover:text-white cursor-pointer shadow-lg transition-colors"
        >
          {t.introSkipLabel}
        </motion.button>
      )}
    </motion.div>
  );
}
