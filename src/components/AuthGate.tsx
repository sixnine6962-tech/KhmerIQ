import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import type { AuthUser } from '../types.ts';
import KbachCorners from './KbachCorners.tsx';
import KhmerIQLogo from './KhmerIQLogo.tsx';

interface AuthGateProps {
  onAuthenticated: (token: string, user: AuthUser) => void;
}

interface ChannelDeliveryResult {
  sent: boolean;
  target: string;
  error?: string;
}

type AuthTab = 'login' | 'register';
type AuthStep = 'credentials' | 'telegram_link' | 'otp';

const ALLOWED_EMAIL_REGEX = /^[^\s@]+@(gmail\.com|outlook\.com|hotmail\.com)$/i;

function previewCambodianPhone(raw: string): string {
  const stripped = raw.trim().replace(/[\s\-().]/g, '');
  if (!stripped) return '';
  if (stripped.startsWith('+855')) {
    const rest = stripped.slice(4).replace(/\D/g, '');
    return `+855${rest.startsWith('0') ? rest.slice(1) : rest}`;
  }
  if (stripped.startsWith('+')) {
    return `+${stripped.slice(1).replace(/\D/g, '')}`;
  }
  const digits = stripped.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('855')) {
    const rest = digits.slice(3);
    return `+855${rest.startsWith('0') ? rest.slice(1) : rest}`;
  }
  if (digits.startsWith('0')) {
    return `+855${digits.slice(1)}`;
  }
  return `+855${digits}`;
}

function isSafeTelegramUrl(url: string): boolean {
  return url.startsWith('https://t.me/');
}

export default function AuthGate({ onAuthenticated }: AuthGateProps) {
  const { t, language } = useAppSettings();

  const [activeTab, setActiveTab] = useState<AuthTab>('login');
  const [step, setStep] = useState<AuthStep>('credentials');

  // Form fields
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Telegram linking state
  const [linkCode, setLinkCode] = useState('');
  const [telegramDeepLink, setTelegramDeepLink] = useState('');
  const [telegramBotUsername, setTelegramBotUsername] = useState('');
  const [telegramConfigured, setTelegramConfigured] = useState(true);
  const [linkStatusToken, setLinkStatusToken] = useState('');
  const [telegramLinked, setTelegramLinked] = useState(false);
  const [linkedTelegramUsername, setLinkedTelegramUsername] = useState('');

  // OTP state
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(300);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [telegramDelivery, setTelegramDelivery] = useState<ChannelDeliveryResult | null>(null);
  const [emailDelivery, setEmailDelivery] = useState<ChannelDeliveryResult | null>(null);

  // Feedback & loading
  const [loading, setLoading] = useState(false);
  const [checkingLink, setCheckingLink] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const formattedPhonePreview = useMemo(() => previewCambodianPhone(phone), [phone]);

  // Poll Telegram linking status while on telegram_link step
  const checkTelegramLinkStatus = useCallback(
    async (silent = false) => {
      if (!linkStatusToken || telegramLinked) return;
      if (!silent) setCheckingLink(true);
      try {
        const res = await fetch(
          `/api/telegram-status?token=${encodeURIComponent(linkStatusToken)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          linked?: boolean;
          telegramUsername?: string;
          email?: string;
        };
        if (data.linked) {
          setTelegramLinked(true);
          setLinkedTelegramUsername(data.telegramUsername || '');
          setErrorMsg('');
          setInfoMsg(t.telegramLinkedSuccess);
        }
      } catch {
        // Ignore transient poll failure
      } finally {
        if (!silent) setCheckingLink(false);
      }
    },
    [linkStatusToken, telegramLinked, t.telegramLinkedSuccess]
  );

  useEffect(() => {
    if (step !== 'telegram_link' || telegramLinked || !linkStatusToken) return;
    const interval = window.setInterval(() => {
      void checkTelegramLinkStatus(true);
    }, 2500);
    return () => window.clearInterval(interval);
  }, [step, telegramLinked, linkStatusToken, checkTelegramLinkStatus]);

  useEffect(() => {
    if (step !== 'otp' || otpSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setOtpSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, otpSecondsLeft]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const formatMmSs = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleTabSwitch = (tab: AuthTab) => {
    setActiveTab(tab);
    setStep('credentials');
    setErrorMsg('');
    setInfoMsg('');
    setTelegramDelivery(null);
    setEmailDelivery(null);
  };

  const enterTelegramLinkStep = (params: {
    userEmail: string;
    code: string;
    deepLink: string;
    botUsername: string;
    configured: boolean;
    statusToken: string;
    infoText?: string;
    errorText?: string;
  }) => {
    setVerifiedEmail(params.userEmail);
    setIdentifier(params.userEmail);
    setLinkCode(params.code);
    setTelegramDeepLink(params.deepLink);
    setTelegramBotUsername(params.botUsername);
    setTelegramConfigured(params.configured);
    setLinkStatusToken(params.statusToken);
    setTelegramLinked(false);
    setLinkedTelegramUsername('');
    setErrorMsg(params.errorText || '');
    setInfoMsg(params.infoText || '');
    setStep('telegram_link');
  };

  const enterOtpStep = (params: {
    userEmail: string;
    token: string;
    expiresInSeconds?: number;
    telegramResult?: ChannelDeliveryResult;
    emailResult?: ChannelDeliveryResult | null;
  }) => {
    setVerifiedEmail(params.userEmail);
    setChallengeToken(params.token);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpSecondsLeft(params.expiresInSeconds || 300);
    setResendCooldown(30);
    setTelegramDelivery(params.telegramResult ?? null);
    setEmailDelivery(params.emailResult ?? null);
    setErrorMsg('');
    setInfoMsg('');
    setStep('otp');

    window.setTimeout(() => {
      otpInputRefs.current[0]?.focus();
    }, 140);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setTelegramDelivery(null);
    setEmailDelivery(null);

    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanPhone.replace(/\D/g, '').length < 8) {
      setErrorMsg(t.errPhoneInvalid);
      return;
    }

    if (!ALLOWED_EMAIL_REGEX.test(cleanEmail)) {
      setErrorMsg(t.errEmailDomain);
      return;
    }

    if (password.length < 6) {
      setErrorMsg(t.errPasswordMin);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone, email: cleanEmail, password }),
      });
      const data = (await res.json()) as {
        email?: string;
        linkCode?: string;
        telegramBotUsername?: string;
        telegramDeepLink?: string;
        telegramConfigured?: boolean;
        linkStatusToken?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.linkCode || !data.linkStatusToken) {
        setErrorMsg(data.error || t.errRegisterFailed);
        return;
      }

      enterTelegramLinkStep({
        userEmail: data.email || cleanEmail,
        code: data.linkCode,
        deepLink: data.telegramDeepLink || '',
        botUsername: data.telegramBotUsername || '',
        configured: Boolean(data.telegramConfigured),
        statusToken: data.linkStatusToken,
        infoText: data.message,
      });
    } catch {
      setErrorMsg(t.errNetwork);
    } finally {
      setLoading(false);
    }
  };

  const executeLogin = async (loginIdentifier: string, loginPassword: string) => {
    setErrorMsg('');
    setInfoMsg('');
    setTelegramDelivery(null);
    setEmailDelivery(null);
    setLoading(true);

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: loginIdentifier, password: loginPassword }),
      });
      const data = (await res.json()) as {
        needsTelegramLink?: boolean;
        canRelinkTelegram?: boolean;
        email?: string;
        linkCode?: string;
        telegramBotUsername?: string;
        telegramDeepLink?: string;
        telegramConfigured?: boolean;
        linkStatusToken?: string;
        challengeToken?: string;
        expiresInSeconds?: number;
        telegramDelivery?: ChannelDeliveryResult;
        emailDelivery?: ChannelDeliveryResult | null;
        error?: string;
      };

      if (res.status === 403 && data.needsTelegramLink && data.linkCode && data.linkStatusToken) {
        enterTelegramLinkStep({
          userEmail: data.email || loginIdentifier,
          code: data.linkCode,
          deepLink: data.telegramDeepLink || '',
          botUsername: data.telegramBotUsername || '',
          configured: Boolean(data.telegramConfigured),
          statusToken: data.linkStatusToken,
          infoText: data.error,
        });
        return;
      }

      if (!res.ok || !data.challengeToken || !data.email) {
        if (data.telegramDelivery) setTelegramDelivery(data.telegramDelivery);
        if (data.emailDelivery) setEmailDelivery(data.emailDelivery);
        if (data.canRelinkTelegram && data.linkCode && data.linkStatusToken) {
          enterTelegramLinkStep({
            userEmail: data.email || loginIdentifier,
            code: data.linkCode,
            deepLink: data.telegramDeepLink || '',
            botUsername: data.telegramBotUsername || '',
            configured: Boolean(data.telegramConfigured),
            statusToken: data.linkStatusToken,
            errorText: data.error,
          });
          return;
        }
        setErrorMsg(data.error || t.errLoginFailed);
        return;
      }

      enterOtpStep({
        userEmail: data.email,
        token: data.challengeToken,
        expiresInSeconds: data.expiresInSeconds,
        telegramResult: data.telegramDelivery,
        emailResult: data.emailDelivery,
      });
    } catch {
      setErrorMsg(t.errNetwork);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      setErrorMsg(t.errIdentifierRequired);
      return;
    }

    const normalizedIdentifier = cleanIdentifier.includes('@')
      ? cleanIdentifier.toLowerCase()
      : cleanIdentifier;

    if (normalizedIdentifier.includes('@') && !ALLOWED_EMAIL_REGEX.test(normalizedIdentifier)) {
      setErrorMsg(t.errEmailDomain);
      return;
    }

    if (!password) {
      setErrorMsg(t.errPasswordRequired);
      return;
    }

    await executeLogin(normalizedIdentifier, password);
  };

  const handleContinueAfterTelegramLink = async () => {
    if (verifiedEmail && password) {
      await executeLogin(verifiedEmail, password);
      return;
    }
    setActiveTab('login');
    setIdentifier(verifiedEmail);
    setStep('credentials');
    setErrorMsg('');
    setInfoMsg(t.linkedNoticeLogin);
  };

  const handleOtpDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      chars.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(chars.length, 5);
      otpInputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);
    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setOtpDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    otpInputRefs.current[focusIdx]?.focus();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const otpCode = otpDigits.join('');
    if (otpCode.length !== 6) {
      setErrorMsg(t.errOtpLength);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: verifiedEmail,
          otp: otpCode,
          challengeToken,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };

      if (!res.ok || !data.token || !data.user) {
        setErrorMsg(data.error || t.errOtpInvalid);
        return;
      }

      onAuthenticated(data.token, data.user);
    } catch {
      setErrorMsg(t.errOtpVerifyFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: verifiedEmail, challengeToken }),
      });
      const data = (await res.json()) as {
        error?: string;
        expiresInSeconds?: number;
        telegramDelivery?: ChannelDeliveryResult;
        emailDelivery?: ChannelDeliveryResult | null;
      };

      if (data.telegramDelivery) setTelegramDelivery(data.telegramDelivery);
      if (data.emailDelivery !== undefined) setEmailDelivery(data.emailDelivery);

      if (!res.ok) {
        setErrorMsg(data.error || t.errResendFailed);
        return;
      }

      setOtpSecondsLeft(data.expiresInSeconds || 300);
      setResendCooldown(30);
      setOtpDigits(['', '', '', '', '', '']);
      otpInputRefs.current[0]?.focus();
    } catch {
      setErrorMsg(t.errResendNetwork);
    } finally {
      setLoading(false);
    }
  };

  const renderChannelDiagnostic = (label: string, delivery: ChannelDeliveryResult | null) => {
    if (!delivery) return null;
    if (delivery.sent) {
      return (
        <div className="rounded-2xl border border-emerald-500/40 dark:border-emerald-300/40 bg-emerald-500/12 dark:bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-950 dark:text-emerald-100 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-white">
              {label} · {t.channelSuccess}
            </p>
            <p className="text-emerald-800 dark:text-emerald-200/90 truncate">{delivery.target}</p>
          </div>
        </div>
      );
    }

    if (delivery.error) {
      return (
        <div className="rounded-2xl border border-rose-500/45 dark:border-rose-400/45 bg-rose-500/12 dark:bg-rose-500/18 px-3.5 py-2.5 text-xs text-rose-950 dark:text-rose-100 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-300 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-white">
              {label} · {t.channelFailed}
            </p>
            <p className="text-rose-800 dark:text-rose-200 break-words leading-relaxed mt-0.5">
              {delivery.error}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="relative z-10 flex-1 w-full flex flex-col items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        className="w-full max-w-md liquid-glass rounded-[28px] p-6 sm:p-8 text-slate-900 dark:text-slate-50"
      >
        <KbachCorners />

        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3.5">
            <KhmerIQLogo size="lg" />
          </div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-200/90 mb-1">
            {t.welcomeTo}
          </p>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white leading-snug text-balance">
            {t.appName}
          </h1>
          <p className="mt-1 text-xs sm:text-[13px] font-semibold text-amber-700 dark:text-amber-200/95">
            {t.brandTagline}
          </p>
          <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {step === 'credentials' && t.authSubtitleCredentials}
            {step === 'telegram_link' && t.authSubtitleLink}
            {step === 'otp' && t.authSubtitleOtp}
          </p>
        </div>

        {/* Status Alerts */}
        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div
              key="auth-error"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-3 rounded-2xl border border-rose-500/45 dark:border-rose-400/50 bg-rose-500/14 dark:bg-rose-500/20 px-4 py-3 text-sm text-rose-900 dark:text-rose-100 leading-relaxed"
              role="alert"
            >
              {errorMsg}
            </motion.div>
          )}
          {infoMsg && !errorMsg && (
            <motion.div
              key="auth-info"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-3 rounded-2xl border border-emerald-500/45 dark:border-emerald-300/45 bg-emerald-500/14 dark:bg-emerald-500/18 px-4 py-3 text-sm text-emerald-900 dark:text-emerald-100 leading-relaxed"
              role="status"
            >
              {infoMsg}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Channel Delivery Diagnostics */}
        {(telegramDelivery || emailDelivery) && (
          <div className="mb-4 space-y-2">
            {renderChannelDiagnostic('Telegram Bot', telegramDelivery)}
            {renderChannelDiagnostic(
              language === 'en'
                ? 'Backup Email (Mailjet)'
                : language === 'zh'
                ? '备用邮箱 (Mailjet)'
                : 'អ៊ីមែលបម្រុង (Mailjet)',
              emailDelivery
            )}
          </div>
        )}

        {step === 'credentials' && (
          <>
            {/* Segmented Control */}
            <div
              className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-slate-900/6 dark:bg-slate-950/40 border border-slate-900/12 dark:border-white/20 mb-6"
              role="tablist"
              aria-label={t.tabLogin}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'login'}
                onClick={() => handleTabSwitch('login')}
                className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'login'
                    ? 'bg-white/85 dark:bg-white/20 text-slate-900 dark:text-white shadow-sm border border-slate-900/12 dark:border-white/35'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.tabLogin}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'register'}
                onClick={() => handleTabSwitch('register')}
                className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'register'
                    ? 'bg-white/85 dark:bg-white/20 text-slate-900 dark:text-white shadow-sm border border-slate-900/12 dark:border-white/35'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.tabRegister}
              </button>
            </div>

            {activeTab === 'register' ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="reg-phone"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    {t.phoneLabel}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-500 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl liquid-glass-input text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-sm"
                    />
                  </div>
                  {formattedPhonePreview && (
                    <p className="mt-1.5 text-xs text-sky-700 dark:text-sky-200/90 font-mono-tabular">
                      {t.phoneStandardPreview} {formattedPhonePreview}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    {t.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl liquid-glass-input text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    {t.passwordLabelMin}
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-500 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.passwordPlaceholder}
                      className="w-full min-h-[46px] pl-10 pr-11 rounded-2xl liquid-glass-input text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t.hidePassword : t.showPassword}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] rounded-2xl liquid-glass-cta text-white font-semibold text-base disabled:opacity-60 cursor-pointer"
                >
                  {loading ? t.registerSubmitting : t.registerSubmit}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    {t.identifierLabel}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-identifier"
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={t.identifierPlaceholder}
                      className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl liquid-glass-input text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    {t.passwordLabel}
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-500 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.loginPasswordPlaceholder}
                      className="w-full min-h-[46px] pl-10 pr-11 rounded-2xl liquid-glass-input text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t.hidePassword : t.showPassword}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] rounded-2xl liquid-glass-cta text-white font-semibold text-base disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{loading ? t.loginSubmitting : t.loginSubmit}</span>
                </button>
              </form>
            )}
          </>
        )}

        {step === 'telegram_link' && (
          <motion.div
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="space-y-5"
          >
            <div className="rounded-2xl bg-slate-900/6 dark:bg-slate-950/40 border border-slate-900/12 dark:border-white/20 p-4 space-y-2 text-center">
              <p className="text-xs text-slate-600 dark:text-slate-300">{t.linkCodeLabel}</p>
              <p className="font-mono-tabular text-lg font-bold text-sky-700 dark:text-sky-200 tracking-wider">
                {linkCode}
              </p>
              {telegramBotUsername && (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Bot: @{telegramBotUsername}
                </p>
              )}
            </div>

            {!telegramConfigured && (
              <div className="rounded-2xl border border-amber-500/45 dark:border-amber-300/45 bg-amber-500/14 dark:bg-amber-500/18 px-4 py-3 text-xs text-amber-900 dark:text-amber-100 leading-relaxed">
                {t.telegramNotConfigured}
              </div>
            )}

            {!telegramLinked ? (
              <div className="space-y-3">
                {isSafeTelegramUrl(telegramDeepLink) ? (
                  <a
                    href={telegramDeepLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[50px] px-5 rounded-2xl liquid-glass-cta text-white font-semibold text-base flex items-center justify-center gap-2.5"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t.connectTelegramBtn}</span>
                    <ExternalLink className="w-4 h-4 opacity-85" />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full min-h-[50px] px-5 rounded-2xl liquid-glass-button text-slate-700 dark:text-slate-300 font-semibold text-sm opacity-60"
                  >
                    {t.waitingTelegramUsername}
                  </button>
                )}

                <p className="text-xs text-slate-600 dark:text-slate-300 text-center leading-relaxed">
                  {t.telegramStepsHint}
                </p>

                <button
                  type="button"
                  disabled={checkingLink}
                  onClick={() => void checkTelegramLinkStatus(false)}
                  className="w-full min-h-[44px] rounded-2xl liquid-glass-button text-sm font-medium text-slate-900 dark:text-white inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${checkingLink ? 'animate-spin' : ''}`} />
                  <span>{checkingLink ? t.checking : t.checkLinkAgain}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-emerald-500/45 dark:border-emerald-300/45 bg-emerald-500/14 dark:bg-emerald-500/18 p-4 text-center space-y-1">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-300 mx-auto" />
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {t.telegramLinkedSuccess}
                  </p>
                  {linkedTelegramUsername && (
                    <p className="text-xs text-emerald-800 dark:text-emerald-200">
                      @{linkedTelegramUsername}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleContinueAfterTelegramLink()}
                  className="w-full min-h-[48px] rounded-2xl liquid-glass-cta text-white font-semibold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {loading
                      ? t.sendingOtp
                      : password
                      ? t.sendOtpNow
                      : t.continueToLogin}
                  </span>
                </button>
              </div>
            )}

            <div className="pt-1 flex justify-start">
              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="min-h-[44px] px-3 rounded-xl text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.back}</span>
              </button>
            </div>
          </motion.div>
        )}

        {step === 'otp' && (
          <motion.form
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            onSubmit={handleVerifyOtp}
            className="space-y-5"
          >
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 border-b border-slate-900/12 dark:border-white/15 pb-3">
              <span className="truncate max-w-[230px]">{verifiedEmail}</span>
              <span className="font-mono-tabular text-sky-700 dark:text-sky-200 whitespace-nowrap">
                {otpSecondsLeft > 0
                  ? `${t.otpExpiresIn} ${formatMmSs(otpSecondsLeft)}`
                  : t.otpExpired}
              </span>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-3 text-center">
                {t.otpInputLabel}
              </label>
              <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpInputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleOtpDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={handleOtpPaste}
                    aria-label={`${index + 1}`}
                    className="h-13 sm:h-14 w-full text-center font-mono-tabular text-xl font-bold rounded-2xl liquid-glass-input text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-400/60"
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otpSecondsLeft === 0}
              className="w-full min-h-[48px] rounded-2xl liquid-glass-cta text-white font-semibold text-base flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>{loading ? t.verifying : t.verifyAndPlay}</span>
            </button>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setErrorMsg('');
                  setInfoMsg('');
                  setTelegramDelivery(null);
                  setEmailDelivery(null);
                }}
                className="min-h-[44px] px-3 rounded-xl text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.back}</span>
              </button>

              <button
                type="button"
                disabled={resendCooldown > 0 || loading}
                onClick={handleResendOtp}
                className="min-h-[44px] px-4 rounded-xl liquid-glass-button text-sm font-medium text-slate-900 dark:text-white inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>
                  {resendCooldown > 0 ? `${t.resendIn} (${resendCooldown}s)` : t.resendOtp}
                </span>
              </button>
            </div>
          </motion.form>
        )}
      </motion.div>
    </div>
  );
}
