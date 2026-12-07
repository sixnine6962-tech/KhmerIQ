import { ExternalLink, Headphones, Phone } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import FounderAvatar from './FounderAvatar.tsx';

interface SupportContactCardProps {
  compact?: boolean;
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className ?? 'w-4 h-4'}
    >
      <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z" />
    </svg>
  );
}

export default function SupportContactCard({ compact = false }: SupportContactCardProps) {
  const { t, setCreatorOpen } = useAppSettings();

  return (
    <div
      className={
        compact
          ? 'w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5'
          : 'rounded-2xl bg-slate-900/5 dark:bg-slate-950/35 border border-slate-900/12 dark:border-white/15 p-4 sm:p-5 space-y-3.5'
      }
    >
      <div className="flex items-center gap-3.5 min-w-0">
        {/* Animated Founder Profile Photo (56x56 circular) next to PisethAi */}
        <div className="shrink-0">
          <FounderAvatar
            size="sm"
            onClick={() => setCreatorOpen(true)}
            title={t.creatorTapHint}
          />
        </div>

        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
            <Headphones className="w-4 h-4 text-sky-600 dark:text-sky-300 shrink-0" />
            <span>{t.supportTitle}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {t.supportMessage}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <a
          href="tel:0882949316"
          className="min-h-[40px] px-3.5 rounded-xl liquid-glass-button text-xs sm:text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-2 whitespace-nowrap font-mono-tabular"
        >
          <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300 shrink-0" />
          <span>088 294 9316</span>
        </a>

        <a
          href="tel:0977377377"
          className="min-h-[40px] px-3.5 rounded-xl liquid-glass-button text-xs sm:text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-2 whitespace-nowrap font-mono-tabular"
        >
          <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300 shrink-0" />
          <span>097 737 7377</span>
        </a>

        <a
          href="https://www.facebook.com/mazerseth6769/"
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[40px] px-4 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] active:scale-95 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shadow-md shadow-blue-600/30 border border-white/25 transition-all"
        >
          <FacebookIcon className="w-4 h-4 shrink-0" />
          <span>{t.supportFacebookBtn}</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-85 shrink-0" />
        </a>
      </div>
    </div>
  );
}
