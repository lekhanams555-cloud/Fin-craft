import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, CheckCircle2, X } from 'lucide-react';
import type { CurrencyCode, LanguageCode } from '../types';
import { CURRENCIES, CURRENCY_LIST } from '../utils/currency';
import { LANGUAGE_LABELS, TRANSLATIONS } from '../i18n/translations';
import { compressProfilePhoto } from '../utils/imageCompress';

interface OnboardingModalProps {
  isOpen: boolean;
  isSignedInAlready: boolean;
  initialName?: string;
  initialPhotoUrl?: string;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    primaryCurrency: CurrencyCode;
    monthlyIncome: number;
    monthlyBudget: number;
    language: LanguageCode;
    photoUrl?: string;
  }) => Promise<void>;
}

export function OnboardingModal({
  isOpen,
  isSignedInAlready,
  initialName = '',
  initialPhotoUrl = '',
  language,
  onLanguageChange,
  onClose,
  onSubmit,
}: OnboardingModalProps) {
  const t = TRANSLATIONS[language];
  const [name, setName] = useState(initialName);
  const [primaryCurrency, setPrimaryCurrency] = useState<CurrencyCode>('INR');
  const [monthlyIncome, setMonthlyIncome] = useState('65000');
  const [monthlyBudget, setMonthlyBudget] = useState('40000');
  const [photoUrl, setPhotoUrl] = useState(initialPhotoUrl);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialName && !name) setName(initialName);
      if (initialPhotoUrl && !photoUrl) setPhotoUrl(initialPhotoUrl);
    }
  }, [isOpen, initialName, initialPhotoUrl]);

  if (!isOpen) return null;

  const handlePhotoPick = async (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressProfilePhoto(file);
      setPhotoUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process photo.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    const incomeNum = Math.max(0, Number(monthlyIncome) || 0);
    const budgetNum = Math.max(0, Number(monthlyBudget) || 0);

    setSaving(true);
    try {
      await onSubmit({
        name: cleanName,
        primaryCurrency,
        monthlyIncome: incomeNum,
        monthlyBudget: budgetNum,
        language,
        photoUrl,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSaving(false);
    }
  };

  const initials = (name || 'F').trim().slice(0, 2).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="glass-card rounded-3xl max-w-lg w-full p-6 sm:p-8 bg-white/95 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="onboarding-title" className="text-xl font-bold text-slate-900">
              {t.onboardingTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{t.onboardingSubtitle}</p>
          </div>
          {!isSignedInAlready && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Optional Profile Photo */}
          <div className="flex items-center gap-3.5 pb-2">
            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center text-sm font-bold shrink-0">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={name || 'Profile'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer">
                <Camera className="w-3.5 h-3.5" />
                <span>{t.uploadPhoto}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoPick}
                  className="sr-only"
                />
              </label>
              <p className="text-[11px] text-slate-500 mt-1">{t.photoHint}</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="onb-name">
              {t.fullName}
            </label>
            <input
              id="onb-name"
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="onb-currency">
                {t.primaryCurrency}
              </label>
              <select
                id="onb-currency"
                value={primaryCurrency}
                onChange={(e) => setPrimaryCurrency(e.target.value as CurrencyCode)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
              >
                {CURRENCY_LIST.map((code) => (
                  <option key={code} value={code}>
                    {code} ({CURRENCIES[code].symbol}) — {CURRENCIES[code].name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="onb-lang">
                {t.preferredLanguage}
              </label>
              <select
                id="onb-lang"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
              >
                {(['en', 'kn', 'hi'] as LanguageCode[]).map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_LABELS[code]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="onb-income">
                {t.monthlyIncome} ({CURRENCIES[primaryCurrency].symbol})
              </label>
              <input
                id="onb-income"
                type="number"
                min={0}
                step="any"
                required
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="onb-budget">
                {t.monthlyBudget} ({CURRENCIES[primaryCurrency].symbol})
              </label>
              <input
                id="onb-budget"
                type="number"
                min={0}
                step="any"
                required
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            {!isSignedInAlready && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                {t.cancel}
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {saving
                  ? t.saving
                  : isSignedInAlready
                    ? t.saveProfileAndContinue
                    : t.createAccountAndContinue}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
