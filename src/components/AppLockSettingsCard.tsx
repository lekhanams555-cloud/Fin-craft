import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Fingerprint, KeyRound, Lock, ShieldCheck, ShieldOff } from 'lucide-react';
import type { UserProfile } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  checkBiometricSupport,
  clearAppLockConfig,
  createPinSecret,
  isValidPin,
  registerBiometricCredential,
  saveAppLockConfig,
  type AppLockConfig,
  type AutoLockDelay,
} from '../utils/appLock';

interface AppLockSettingsCardProps {
  profile: UserProfile;
  lockConfig: AppLockConfig | null;
  onLockConfigChange: (config: AppLockConfig | null) => void;
  onLockNow: () => void;
}

export function AppLockSettingsCard({
  profile,
  lockConfig,
  onLockConfigChange,
  onLockNow,
}: AppLockSettingsCardProps) {
  const t = TRANSLATIONS[profile.language];

  const [bioSupported, setBioSupported] = useState<boolean | null>(null);
  const [inIframe, setInIframe] = useState(false);

  const [setupMode, setSetupMode] = useState<'none' | 'enable' | 'changePin'>('none');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [enableBioOnSetup, setEnableBioOnSetup] = useState(true);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void checkBiometricSupport().then((res) => {
      if (!active) return;
      setBioSupported(res.supported);
      setInIframe(res.inIframe);
      if (!res.supported) {
        setEnableBioOnSetup(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const resetMessages = () => {
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!isValidPin(newPin)) {
      setErrorMessage(t.appLockPinInvalid);
      return;
    }
    if (newPin !== confirmPin) {
      setErrorMessage(t.appLockPinMismatch);
      return;
    }

    setBusy(true);
    try {
      const secret = await createPinSecret(newPin);
      let credentialId = lockConfig?.credentialId;
      let biometricEnabled = Boolean(lockConfig?.biometricEnabled && credentialId);
      let bioWarning: string | null = null;

      if (setupMode === 'enable' && enableBioOnSetup && bioSupported) {
        const bioRes = await registerBiometricCredential({
          uid: profile.uid,
          userEmail: profile.email,
          userName: profile.name,
        });
        if (bioRes.ok) {
          credentialId = bioRes.credentialId;
          biometricEnabled = true;
        } else {
          biometricEnabled = false;
          credentialId = undefined;
          bioWarning = bioRes.error;
        }
      }

      const nextConfig: AppLockConfig = {
        enabled: true,
        biometricEnabled,
        credentialId,
        pinHash: secret.pinHash,
        pinSalt: secret.pinSalt,
        pinLength: secret.pinLength,
        autoLockDelay: lockConfig?.autoLockDelay ?? 'immediate',
        failedAttempts: 0,
        lockoutUntil: 0,
        updatedAt: Date.now(),
      };
      saveAppLockConfig(profile.uid, nextConfig);
      onLockConfigChange(nextConfig);
      setNewPin('');
      setConfirmPin('');
      setSetupMode('none');
      if (bioWarning) {
        setErrorMessage(bioWarning);
        setStatusMessage(t.appLockPinSavedFallback);
      } else {
        setStatusMessage(setupMode === 'enable' ? t.appLockEnabledSuccess : t.appLockPinUpdated);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : t.appLockPinInvalid);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleBiometric = async () => {
    if (!lockConfig) return;
    resetMessages();
    setBusy(true);
    try {
      if (lockConfig.biometricEnabled) {
        const next: AppLockConfig = {
          ...lockConfig,
          biometricEnabled: false,
          credentialId: undefined,
          updatedAt: Date.now(),
        };
        saveAppLockConfig(profile.uid, next);
        onLockConfigChange(next);
        setStatusMessage(t.appLockBioDisabled);
      } else {
        const bioRes = await registerBiometricCredential({
          uid: profile.uid,
          userEmail: profile.email,
          userName: profile.name,
        });
        if (bioRes.ok) {
          const next: AppLockConfig = {
            ...lockConfig,
            biometricEnabled: true,
            credentialId: bioRes.credentialId,
            updatedAt: Date.now(),
          };
          saveAppLockConfig(profile.uid, next);
          onLockConfigChange(next);
          setStatusMessage(t.appLockBioEnabled);
        } else {
          setErrorMessage(bioRes.error);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelayChange = (delay: AutoLockDelay) => {
    if (!lockConfig) return;
    resetMessages();
    const next: AppLockConfig = {
      ...lockConfig,
      autoLockDelay: delay,
      updatedAt: Date.now(),
    };
    saveAppLockConfig(profile.uid, next);
    onLockConfigChange(next);
    setStatusMessage(t.changesSaved);
  };

  const handleDisableLock = () => {
    resetMessages();
    clearAppLockConfig(profile.uid);
    onLockConfigChange(null);
    setSetupMode('none');
    setNewPin('');
    setConfirmPin('');
    setStatusMessage(t.appLockDisabledSuccess);
  };

  const isEnabled = Boolean(lockConfig?.enabled);

  return (
    <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center shrink-0">
            <Fingerprint className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">{t.appLockTitle}</h2>
            <p className="text-xs text-slate-600 mt-0.5">{t.appLockSubtitle}</p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border ${
            isEnabled
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          {isEnabled ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldOff className="w-3.5 h-3.5" />}
          <span>{isEnabled ? t.appLockStatusOn : t.appLockStatusOff}</span>
        </span>
      </div>

      {bioSupported === false && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
          {t.appLockBioUnavailable}
        </div>
      )}

      {bioSupported && inIframe && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-2.5 text-xs text-sky-900">
          {t.appLockIframeNotice}
        </div>
      )}

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-rose-800">
          {errorMessage}
        </div>
      )}

      {/* Enable or Change PIN form */}
      {setupMode !== 'none' ? (
        <form onSubmit={handleSetupSubmit} className="rounded-2xl bg-white/70 border border-slate-200/80 p-4 sm:p-5 space-y-4">
          <div className="text-sm font-bold text-slate-900">
            {setupMode === 'enable' ? t.appLockSetupTitle : t.appLockChangePin}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="lock-new-pin">
                {t.appLockEnterPin}
              </label>
              <input
                id="lock-new-pin"
                type="password"
                inputMode="numeric"
                pattern="\d{4,6}"
                maxLength={6}
                required
                autoComplete="new-password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-num tracking-widest text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="lock-confirm-pin">
                {t.appLockConfirmPin}
              </label>
              <input
                id="lock-confirm-pin"
                type="password"
                inputMode="numeric"
                pattern="\d{4,6}"
                maxLength={6}
                required
                autoComplete="new-password"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-num tracking-widest text-slate-900"
              />
            </div>
          </div>

          {setupMode === 'enable' && bioSupported && (
            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={enableBioOnSetup}
                onChange={(e) => setEnableBioOnSetup(e.target.checked)}
                className="mt-0.5 accent-emerald-600"
              />
              <span>{t.appLockEnableBioCheckbox}</span>
            </label>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setSetupMode('none');
                setNewPin('');
                setConfirmPin('');
                resetMessages();
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {busy ? t.saving : t.appLockSavePin}
            </button>
          </div>
        </form>
      ) : !isEnabled ? (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70">
          <p className="text-xs text-slate-600 max-w-md">{t.appLockLocalNote}</p>
          <button
            type="button"
            onClick={() => {
              resetMessages();
              setSetupMode('enable');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors cursor-pointer"
          >
            <Fingerprint className="w-4 h-4" />
            <span>{t.appLockEnableBtn}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4 pt-2 border-t border-slate-200/70">
          {/* Biometric toggle row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-slate-800">{t.appLockBiometricToggle}</div>
              <div className="text-[11px] text-slate-500">
                {lockConfig?.biometricEnabled ? t.appLockBioActiveHint : t.appLockBioInactiveHint}
              </div>
            </div>
            <button
              type="button"
              disabled={busy || (!lockConfig?.biometricEnabled && bioSupported === false)}
              onClick={() => void handleToggleBiometric()}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                lockConfig?.biometricEnabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-white border-slate-200 text-slate-800 hover:bg-emerald-50 hover:border-emerald-200'
              }`}
            >
              <Fingerprint className="w-4 h-4" />
              <span>{lockConfig?.biometricEnabled ? t.appLockDisableBio : t.appLockEnableBio}</span>
            </button>
          </div>

          {/* Auto-lock timing row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="auto-lock-delay" className="text-xs font-semibold text-slate-800">
              {t.appLockAutoLockLabel}
            </label>
            <select
              id="auto-lock-delay"
              value={lockConfig?.autoLockDelay ?? 'immediate'}
              onChange={(e) => handleDelayChange(e.target.value as AutoLockDelay)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900"
            >
              <option value="immediate">{t.appLockDelayImmediate}</option>
              <option value="1m">{t.appLockDelay1m}</option>
              <option value="5m">{t.appLockDelay5m}</option>
            </select>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/70">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onLockNow}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{t.appLockLockNow}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setSetupMode('changePin');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{t.appLockChangePin}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleDisableLock}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <ShieldOff className="w-3.5 h-3.5" />
              <span>{t.appLockDisableBtn}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
