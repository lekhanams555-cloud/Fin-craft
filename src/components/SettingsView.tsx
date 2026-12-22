import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, CheckCircle2, LogOut, Save, Trash2 } from 'lucide-react';
import type { CurrencyCode, LanguageCode, UserProfile } from '../types';
import { CURRENCIES, CURRENCY_LIST } from '../utils/currency';
import { TRANSLATIONS } from '../i18n/translations';
import { LanguageSwitcher } from './LanguageSwitcher';
import { updateUserProfileSettings } from '../services/firestoreService';
import { compressProfilePhoto } from '../utils/imageCompress';
import { PWAInstallButton } from './PWAInstallButton';
import { AppLockSettingsCard } from './AppLockSettingsCard';
import type { AppLockConfig } from '../utils/appLock';

interface SettingsViewProps {
  profile: UserProfile;
  onLanguageChange: (lang: LanguageCode) => void;
  onSignOut: () => Promise<void>;
  lockConfig: AppLockConfig | null;
  onLockConfigChange: (config: AppLockConfig | null) => void;
  onLockNow: () => void;
}

export function SettingsView({
  profile,
  onLanguageChange,
  onSignOut,
  lockConfig,
  onLockConfigChange,
  onLockNow,
}: SettingsViewProps) {
  const t = TRANSLATIONS[profile.language];

  const [name, setName] = useState(profile.name);
  const [primaryCurrency, setPrimaryCurrency] = useState<CurrencyCode>(profile.primaryCurrency);
  const [monthlyIncome, setMonthlyIncome] = useState(String(profile.monthlyIncome));
  const [monthlyBudget, setMonthlyBudget] = useState(String(profile.monthlyBudget));
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl || '');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setPrimaryCurrency(profile.primaryCurrency);
    setMonthlyIncome(String(profile.monthlyIncome));
    setMonthlyBudget(String(profile.monthlyBudget));
    setPhotoUrl(profile.photoUrl || '');
  }, [profile]);

  const handlePhotoSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    setSaveError(null);
    setSavedBanner(false);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressProfilePhoto(file);
      setPhotoUrl(compressed);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Unable to process photo.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    setPhotoError(null);
    setSaveError(null);
    try {
      await updateUserProfileSettings(profile.uid, {
        name: name.trim() || profile.name,
        primaryCurrency,
        monthlyIncome: Math.max(0, Number(monthlyIncome) || 0),
        monthlyBudget: Math.max(0, Number(monthlyBudget) || 0),
        language: profile.language,
        photoUrl,
      });
      setSavedBanner(true);
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      let friendly = raw;
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.error) friendly = String(parsed.error);
      } catch {
        // ignore
      }
      setSaveError(friendly || 'Unable to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  const initials = (name || profile.name || 'F').trim().slice(0, 2).toUpperCase();

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.settingsTitle}</h1>
          <p className="text-sm text-slate-600 mt-1">{t.settingsSubtitle}</p>
        </div>
        <PWAInstallButton language={profile.language} />
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 mb-4">{t.profileDetails}</h2>

          {/* Profile Photo Picker */}
          <div className="flex flex-wrap items-center gap-4 mb-6 pb-5 border-b border-slate-200/70">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center text-lg font-bold shrink-0 shadow-xs">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={name || profile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">{t.profilePhoto}</div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition-colors cursor-pointer">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{t.uploadPhoto}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoSelect}
                    className="sr-only"
                  />
                </label>

                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoUrl('');
                      setSavedBanner(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-medium hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.removePhoto}</span>
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-500">{t.photoHint}</p>
              {photoError && <p className="text-xs text-rose-700 font-medium">{photoError}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="set-name">
                {t.fullName}
              </label>
              <input
                id="set-name"
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.accountEmail}
              </label>
              <input
                type="email"
                readOnly
                value={profile.email}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-600"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200/70 pt-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">{t.budgetPreferences}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="set-currency">
                {t.primaryCurrency}
              </label>
              <select
                id="set-currency"
                value={primaryCurrency}
                onChange={(e) => setPrimaryCurrency(e.target.value as CurrencyCode)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
              >
                {CURRENCY_LIST.map((code) => (
                  <option key={code} value={code}>
                    {code} ({CURRENCIES[code].symbol})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="set-income">
                {t.monthlyIncome}
              </label>
              <input
                id="set-income"
                type="number"
                min={0}
                step="any"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-num text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="set-budget">
                {t.monthlyBudget}
              </label>
              <input
                id="set-budget"
                type="number"
                min={0}
                step="any"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-num text-slate-900"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-1.5">{t.preferredLanguage}</div>
              <LanguageSwitcher language={profile.language} onChange={onLanguageChange} />
            </div>
          </div>
        </div>

        {saveError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-rose-800">
            {saveError}
          </div>
        )}

        {savedBanner && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{t.changesSaved}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/70">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.signOut}</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? t.saving : t.saveChanges}</span>
          </button>
        </div>
      </form>

      <AppLockSettingsCard
        profile={profile}
        lockConfig={lockConfig}
        onLockConfigChange={onLockConfigChange}
        onLockNow={onLockNow}
      />
    </div>
  );
}
