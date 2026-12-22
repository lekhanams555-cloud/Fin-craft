import { useCallback, useEffect, useRef, useState } from 'react';
import { Delete, Fingerprint, Lock, LogOut, ShieldCheck } from 'lucide-react';
import type { LanguageCode, UserProfile } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  verifyBiometricCredential,
  verifyPinWithThrottle,
  type AppLockConfig,
} from '../utils/appLock';

interface AppLockScreenProps {
  profile: UserProfile;
  avatarUrl: string;
  config: AppLockConfig;
  language: LanguageCode;
  onUnlock: (updatedConfig?: AppLockConfig) => void;
  onConfigUpdate: (updatedConfig: AppLockConfig) => void;
  onSignOut: () => Promise<void>;
}

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function AppLockScreen({
  profile,
  avatarUrl,
  config,
  language,
  onUnlock,
  onConfigUpdate,
  onSignOut,
}: AppLockScreenProps) {
  const t = TRANSLATIONS[language];
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [biometricBusy, setBiometricBusy] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(() =>
    config.lockoutUntil > Date.now() ? Math.ceil((config.lockoutUntil - Date.now()) / 1000) : 0
  );
  const autoPromptedRef = useRef(false);

  useEffect(() => {
    if (config.lockoutUntil <= Date.now()) {
      setCooldownSec(0);
      return;
    }
    const tick = () => {
      const left = Math.ceil((config.lockoutUntil - Date.now()) / 1000);
      setCooldownSec(left > 0 ? left : 0);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [config.lockoutUntil]);

  const handleBiometricUnlock = useCallback(async () => {
    if (!config.biometricEnabled || !config.credentialId || biometricBusy || checking) return;
    setError(null);
    setBiometricBusy(true);
    try {
      const res = await verifyBiometricCredential(config.credentialId);
      if (res.ok) {
        onUnlock();
      } else {
        setError(res.error);
      }
    } finally {
      setBiometricBusy(false);
    }
  }, [biometricBusy, checking, config.biometricEnabled, config.credentialId, onUnlock]);

  useEffect(() => {
    if (config.biometricEnabled && config.credentialId && !autoPromptedRef.current) {
      autoPromptedRef.current = true;
      const timer = window.setTimeout(() => {
        void handleBiometricUnlock();
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [config.biometricEnabled, config.credentialId, handleBiometricUnlock]);

  const pinRef = useRef('');
  const updatePin = useCallback((next: string) => {
    pinRef.current = next;
    setPin(next);
  }, []);

  const submitPin = useCallback(
    async (candidate: string) => {
      if (cooldownSec > 0 || checking) return;
      setChecking(true);
      setError(null);
      try {
        const result = await verifyPinWithThrottle(profile.uid, config, candidate);
        onConfigUpdate(result.updatedConfig);
        if (result.ok) {
          updatePin('');
          onUnlock(result.updatedConfig);
        } else {
          updatePin('');
          if (result.remainingSeconds > 0) {
            setCooldownSec(result.remainingSeconds);
            setError(t.appLockTooManyAttempts.replace('{seconds}', String(result.remainingSeconds)));
          } else {
            setError(t.appLockWrongPin);
          }
        }
      } catch {
        updatePin('');
        setError(t.appLockWrongPin);
      } finally {
        setChecking(false);
      }
    },
    [checking, config, cooldownSec, onConfigUpdate, onUnlock, profile.uid, t.appLockTooManyAttempts, t.appLockWrongPin, updatePin]
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (cooldownSec > 0 || checking || biometricBusy) return;
      if (pinRef.current.length >= config.pinLength) return;
      setError(null);
      const next = pinRef.current + digit;
      updatePin(next);
      if (next.length === config.pinLength) {
        void submitPin(next);
      }
    },
    [biometricBusy, checking, config.pinLength, cooldownSec, submitPin, updatePin]
  );

  const handleBackspace = useCallback(() => {
    if (checking) return;
    setError(null);
    updatePin(pinRef.current.slice(0, -1));
  }, [checking, updatePin]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleDigit]);

  const initials = (profile.name || 'F').trim().slice(0, 2).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-lock-title"
    >
      <div className="glass-card w-full max-w-sm rounded-3xl p-6 sm:p-7 text-center shadow-xl">
        <div className="flex items-center justify-center gap-2 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-5">
          <ShieldCheck className="w-4 h-4" />
          <span>{t.appName}</span>
        </div>

        <div className="relative w-16 h-16 mx-auto mb-3">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center text-lg font-bold shadow-sm border-2 border-white">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm border-2 border-white">
            <Lock className="w-3.5 h-3.5" />
          </div>
        </div>

        <h1 id="app-lock-title" className="text-xl font-bold text-slate-900">
          {t.appLockLockedTitle}
        </h1>
        <p className="text-xs text-slate-600 mt-1 mb-5">
          {config.biometricEnabled ? t.appLockLockedBiometricHint : t.appLockLockedPinHint}
        </p>

        {/* PIN progress dots */}
        <div className="flex items-center justify-center gap-3 mb-4" aria-label="PIN progress">
          {Array.from({ length: config.pinLength }).map((_, idx) => {
            const filled = idx < pin.length;
            return (
              <span
                key={idx}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                  filled
                    ? 'bg-emerald-600 border-emerald-600 scale-110'
                    : 'bg-white/70 border-slate-300'
                }`}
              />
            );
          })}
        </div>

        <div className="min-h-[2.25rem] flex items-center justify-center mb-3">
          {cooldownSec > 0 ? (
            <p className="text-xs font-semibold text-rose-700">
              {t.appLockTooManyAttempts.replace('{seconds}', String(cooldownSec))}
            </p>
          ) : error ? (
            <p className="text-xs font-medium text-rose-700">{error}</p>
          ) : null}
        </div>

        {/* Numeric keypad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto mb-5">
          {KEYPAD_DIGITS.map((d) => (
            <button
              key={d}
              type="button"
              disabled={cooldownSec > 0 || checking}
              onClick={() => handleDigit(d)}
              className="h-13 rounded-2xl bg-white/80 hover:bg-emerald-50 border border-slate-200/80 text-lg font-bold font-num text-slate-900 transition-colors active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {d}
            </button>
          ))}

          {config.biometricEnabled ? (
            <button
              type="button"
              disabled={biometricBusy || checking}
              onClick={() => void handleBiometricUnlock()}
              aria-label={t.appLockUseBiometric}
              title={t.appLockUseBiometric}
              className="h-13 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center transition-colors active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Fingerprint className="w-6 h-6" />
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            disabled={cooldownSec > 0 || checking}
            onClick={() => handleDigit('0')}
            className="h-13 rounded-2xl bg-white/80 hover:bg-emerald-50 border border-slate-200/80 text-lg font-bold font-num text-slate-900 transition-colors active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            0
          </button>

          <button
            type="button"
            disabled={checking || pin.length === 0}
            onClick={handleBackspace}
            aria-label="Delete digit"
            className="h-13 rounded-2xl bg-white/70 hover:bg-slate-100 border border-slate-200/80 text-slate-700 flex items-center justify-center transition-colors active:scale-95 disabled:opacity-40 cursor-pointer"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {config.biometricEnabled && (
          <button
            type="button"
            disabled={biometricBusy || checking}
            onClick={() => void handleBiometricUnlock()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer mb-4"
          >
            <Fingerprint className="w-4 h-4" />
            <span>{biometricBusy ? t.appLockVerifying : t.appLockUseBiometric}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-700 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t.appLockForgotSignOut}</span>
        </button>
      </div>
    </div>
  );
}
