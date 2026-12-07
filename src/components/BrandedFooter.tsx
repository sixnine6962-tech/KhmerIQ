import { Info } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import KbachCorners from './KbachCorners.tsx';
import SupportContactCard from './SupportContactCard.tsx';

export default function BrandedFooter() {
  const { t, setAboutOpen } = useAppSettings();

  return (
    <footer className="relative z-10 w-full max-w-[1160px] mx-auto px-4 sm:px-6 pb-5 pt-2">
      <div className="liquid-glass rounded-[24px] px-5 py-4 space-y-3.5 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
        <KbachCorners />

        {/* Customer Support & Contact Section */}
        <SupportContactCard compact />

        {/* Preserved Brand & Copyright Row */}
        <div className="pt-3 border-t border-slate-900/12 dark:border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <span className="font-semibold text-slate-900 dark:text-white">{t.footerMadeBy}</span>
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>{t.aboutTitle}</span>
            </button>
          </div>
          <span className="text-center sm:text-right text-slate-700 dark:text-slate-300">
            {t.footerRights}
          </span>
        </div>
      </div>
    </footer>
  );
}
