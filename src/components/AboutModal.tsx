import { useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import KbachCorners from './KbachCorners.tsx';
import KhmerIQLogo from './KhmerIQLogo.tsx';
import SupportContactCard from './SupportContactCard.tsx';

interface AboutModalProps {
  onClose: () => void;
}

export default function AboutModal({ onClose }: AboutModalProps) {
  const { t } = useAppSettings();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const highlights = [t.aboutFeature1, t.aboutFeature2, t.aboutFeature3];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto liquid-glass rounded-[32px] p-6 sm:p-8 text-slate-900 dark:text-white space-y-5"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
      >
        <KbachCorners />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <KhmerIQLogo size="md" />
            <div className="min-w-0">
              <h2
                id="about-modal-title"
                className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white"
              >
                {t.aboutTitle}
              </h2>
              <p className="text-xs sm:text-sm text-sky-700 dark:text-sky-200 font-medium">
                {t.aboutSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="w-9 h-9 rounded-full liquid-glass-button flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* App Description */}
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
          {t.aboutDesc}
        </p>

        {/* Key Features */}
        <div className="rounded-2xl bg-slate-900/5 dark:bg-slate-950/35 border border-slate-900/12 dark:border-white/15 p-4 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
            <span>{t.aboutFeaturesTitle}</span>
          </div>
          <ul className="space-y-1.5">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Support & Contact Section */}
        <SupportContactCard />

        {/* Footer Brand Info inside About */}
        <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-1 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-900/10 dark:border-white/15">
          <span className="font-semibold text-slate-900 dark:text-white">{t.footerMadeBy}</span>
          <span>{t.footerRights}</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
