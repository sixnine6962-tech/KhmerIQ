import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, ExternalLink, Phone, Sparkles, X } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import FounderAvatar from './FounderAvatar.tsx';
import KbachCorners from './KbachCorners.tsx';

interface CreatorModalProps {
  onClose: () => void;
}

const CREATOR_BANNER_IMG = '/assets/aistudio/KhmerIQ_Games__SIUU_Gaming_Banner_3d59aec1.png';

export default function CreatorModal({ onClose }: CreatorModalProps) {
  const { t } = useAppSettings();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 14 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto liquid-glass rounded-[32px] p-6 sm:p-8 text-slate-900 dark:text-white space-y-5 text-center"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="creator-modal-title"
      >
        <KbachCorners />

        {/* Close Button */}
        <div className="flex justify-end -mb-3">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="w-9 h-9 rounded-full liquid-glass-button flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Creator Banner Showcase */}
        <div className="relative rounded-2xl overflow-hidden border border-white/45 dark:border-white/20 shadow-lg">
          <img
            src={CREATOR_BANNER_IMG}
            alt="KhmerIQ Games TryPiseth Banner"
            className="w-full h-32 sm:h-36 object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
        </div>

        {/* Larger Animated Founder Avatar overlapping cleanly */}
        <div className="-mt-14 relative z-10 flex justify-center">
          <FounderAvatar size="lg" />
        </div>

        {/* Creator Title & Role Badge */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-500/45 dark:border-amber-300/45 bg-amber-400/20 text-amber-900 dark:text-amber-100 text-xs font-semibold">
            <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
            <span>{t.creatorRoleBadge}</span>
          </div>

          <h2
            id="creator-modal-title"
            className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug text-balance"
          >
            {t.creatorModalTitle}
          </h2>
        </div>

        {/* Inspiring Bio Card */}
        <div className="rounded-2xl bg-slate-900/5 dark:bg-slate-950/40 border border-slate-900/12 dark:border-white/15 p-4 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
          <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-300 mx-auto mb-2" />
          <p>{t.creatorBio}</p>
        </div>

        {/* Direct Contact Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <a
            href="tel:0882949316"
            className="min-h-[40px] px-3.5 rounded-xl liquid-glass-button text-xs sm:text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 font-mono-tabular"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300" />
            <span>088 294 9316</span>
          </a>

          <a
            href="tel:0977377377"
            className="min-h-[40px] px-3.5 rounded-xl liquid-glass-button text-xs sm:text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 font-mono-tabular"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300" />
            <span>097 737 7377</span>
          </a>

          <a
            href="https://www.facebook.com/mazerseth6769/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] px-4 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-md shadow-blue-600/30 border border-white/25 transition-all"
          >
            <span>{t.supportFacebookBtn}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Bottom Close Button */}
        <div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-6 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white cursor-pointer"
          >
            {t.closeLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
