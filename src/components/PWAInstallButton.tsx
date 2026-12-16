import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { LanguageCode } from '../types';

interface PWAInstallButtonProps {
  language?: LanguageCode;
  compact?: boolean;
}

const LABELS: Record<
  LanguageCode,
  {
    installApp: string;
    modalTitle: string;
    iosSteps: string[];
    androidDesktopSteps: string[];
    close: string;
  }
> = {
  en: {
    installApp: 'Install App',
    modalTitle: 'Install FinCraft as an App',
    iosSteps: [
      'Open your published FinCraft link in Safari.',
      'Tap the Share button in the Safari toolbar.',
      'Scroll down and tap Add to Home Screen.',
    ],
    androidDesktopSteps: [
      'Open your published FinCraft link directly in Chrome or Edge (outside an embedded preview).',
      'Tap the browser menu (⋮) on Android or the Install icon in the address bar on desktop.',
      'Choose Install app / Add to Home screen.',
    ],
    close: 'Close',
  },
  kn: {
    installApp: 'ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ',
    modalTitle: 'FinCraft ಅನ್ನು ಆ್ಯಪ್ ಆಗಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ',
    iosSteps: [
      'ನಿಮ್ಮ ಪ್ರಕಟಿತ FinCraft ಲಿಂಕ್ ಅನ್ನು Safari ಯಲ್ಲಿ ತೆರೆಯಿರಿ.',
      'Safari ಟೂಲ್‌ಬಾರ್‌ನಲ್ಲಿರುವ Share ಬಟನ್ ಟ್ಯಾಪ್ ಮಾಡಿ.',
      'ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ Add to Home Screen ಟ್ಯಾಪ್ ಮಾಡಿ.',
    ],
    androidDesktopSteps: [
      'ನಿಮ್ಮ ಪ್ರಕಟಿತ FinCraft ಲಿಂಕ್ ಅನ್ನು ನೇರವಾಗಿ Chrome ಅಥವಾ Edge ನಲ್ಲಿ ತೆರೆಯಿರಿ.',
      'Android ನಲ್ಲಿ ಮೆನು (⋮) ಅಥವಾ ಡೆಸ್ಕ್‌ಟಾಪ್ ವಿಳಾಸ ಪಟ್ಟಿಯಲ್ಲಿರುವ Install ಐಕಾನ್ ಟ್ಯಾಪ್ ಮಾಡಿ.',
      'Install app / Add to Home screen ಆಯ್ಕೆಮಾಡಿ.',
    ],
    close: 'ಮುಚ್ಚಿ',
  },
  hi: {
    installApp: 'ऐप इंस्टॉल करें',
    modalTitle: 'FinCraft को ऐप के रूप में इंस्टॉल करें',
    iosSteps: [
      'अपना पब्लिश किया गया FinCraft लिंक Safari में खोलें।',
      'Safari टूलबार में Share बटन पर टैप करें।',
      'नीचे स्क्रॉल करें और Add to Home Screen चुनें।',
    ],
    androidDesktopSteps: [
      'अपना पब्लिश किया गया FinCraft लिंक सीधे Chrome या Edge में खोलें।',
      'Android पर मेन्यू (⋮) या डेस्कटॉप एड्रेस बार में Install आइकन दबाएँ।',
      'Install app / Add to Home screen चुनें।',
    ],
    close: 'बंद करें',
  },
};

export function PWAInstallButton({ language = 'en', compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const copy = LABELS[language] || LABELS.en;

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/90 text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-2 text-xs font-semibold' : 'px-3.5 py-2 text-xs font-semibold'
        }`}
        title={copy.installApp}
        aria-label={copy.installApp}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className={compact ? 'hidden lg:inline' : ''}>{copy.installApp}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="glass-card rounded-3xl max-w-md w-full p-6 bg-white/95 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3 id="pwa-guide-title" className="text-base font-bold text-slate-900">
                  {copy.modalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                aria-label={copy.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-2.5 text-xs text-slate-700 leading-relaxed list-decimal pl-4">
              {(isIOS ? copy.iosSteps : copy.androidDesktopSteps).map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                {copy.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
