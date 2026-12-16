import { useState } from 'react';
import { ArrowRight, ShieldCheck, Sparkles, TrendingUp, UserPlus } from 'lucide-react';
import type { LanguageCode } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PWAInstallButton } from './PWAInstallButton';

interface LoginScreenProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onSignInWithGoogle: () => Promise<void>;
  onOpenCreateAccount: () => void;
  authError: string | null;
  authBusy: boolean;
}

export function LoginScreen({
  language,
  onLanguageChange,
  onSignInWithGoogle,
  onOpenCreateAccount,
  authError,
  authBusy,
}: LoginScreenProps) {
  const t = TRANSLATIONS[language];
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
        <div className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display">
          {t.appName}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton language={language} compact />
          <LanguageSwitcher language={language} onChange={onLanguageChange} />
        </div>
      </header>

      {/* Main Split Hero */}
      <main className="flex-1 flex items-center justify-center px-6 py-8 md:py-12">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Value Proposition & Auth Actions */}
          <div className="lg:col-span-6 glass-card rounded-3xl p-8 md:p-10 flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-emerald-700 mb-3">{t.tagline}</p>
              <h1
                className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 leading-[1.14] mb-4"
                style={{ textWrap: 'balance' }}
              >
                {t.loginHeadline}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mb-8 max-w-xl">
                {t.loginSubtitle}
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mb-6 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800"
                >
                  {authError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-9">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignInWithGoogle}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                    />
                  </svg>
                  <span>{t.signInWithGoogle}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onOpenCreateAccount}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/90 border border-slate-200 text-slate-800 text-sm font-semibold hover:bg-white hover:border-emerald-300 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{t.createNewAccount}</span>
                </button>
              </div>
            </div>

            {/* Feature Highlights separated by hairline dividers */}
            <div className="border-t border-slate-200/70 pt-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-1">
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t.loginFeature1Title}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{t.loginFeature1Desc}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-1">
                  <TrendingUp className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>{t.loginFeature2Title}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{t.loginFeature2Desc}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{t.loginFeature3Title}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{t.loginFeature3Desc}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Showcase */}
          <div className="lg:col-span-6 glass-card rounded-3xl overflow-hidden flex flex-col">
            <div className="relative flex-1 min-h-[280px] bg-gradient-to-br from-emerald-50 via-teal-50 to-sky-100">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/fincraft_welcome_visual_1797428358303.jpg"
                  alt="FinCraft serene frosted emerald glass wealth composition"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-10">
                  <div className="emerald-hero-card rounded-2xl p-8 text-white max-w-sm w-full">
                    <div className="text-xs uppercase tracking-wider text-emerald-100 mb-2">
                      {t.totalNetBalance}
                    </div>
                    <div className="text-3xl font-bold font-num">₹1,48,500</div>
                  </div>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/75 via-slate-900/30 to-transparent p-6 sm:p-8 text-white">
                <div className="text-xs font-medium text-emerald-200 mb-1">
                  INR · USD · EUR · GBP
                </div>
                <div className="text-lg font-semibold leading-snug">
                  {t.safeToSpendToday} · {t.monthlyBudgetPulse} · {t.scamShieldTitle}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
