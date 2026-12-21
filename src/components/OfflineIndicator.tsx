import { useEffect, useRef, useState } from 'react';
import { CloudOff, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode } from '../types';

interface OfflineIndicatorProps {
  language: LanguageCode;
  pendingSync: boolean;
}

export function OfflineIndicator({ language, pendingSync }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();
  const t = TRANSLATIONS[language];
  const prevOnline = useRef(isOnline);
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    if (!prevOnline.current && isOnline) {
      setShowReconnected(true);
      const timer = window.setTimeout(() => setShowReconnected(false), 3500);
      return () => window.clearTimeout(timer);
    }
    prevOnline.current = isOnline;
  }, [isOnline]);

  if (!isOnline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-5 z-40 max-w-md flex items-center gap-2.5 rounded-2xl bg-amber-50/95 backdrop-blur-md border border-amber-200 px-4 py-2.5 text-xs font-medium text-amber-900 shadow-lg"
      >
        <CloudOff className="w-4 h-4 shrink-0 text-amber-600" />
        <span>{t.offlineBanner}</span>
      </div>
    );
  }

  if (pendingSync) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-5 z-40 max-w-sm flex items-center gap-2 rounded-2xl bg-sky-50/95 backdrop-blur-md border border-sky-200 px-4 py-2.5 text-xs font-medium text-sky-900 shadow-lg"
      >
        <RefreshCw className="w-4 h-4 shrink-0 text-sky-600 animate-spin" />
        <span>{t.syncingChanges}</span>
      </div>
    );
  }

  if (showReconnected) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-5 z-40 max-w-sm flex items-center gap-2 rounded-2xl bg-emerald-50/95 backdrop-blur-md border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-900 shadow-lg"
      >
        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
        <span>{t.backOnlineSynced}</span>
      </div>
    );
  }

  return null;
}
