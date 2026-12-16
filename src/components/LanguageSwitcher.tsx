import { Globe } from 'lucide-react';
import type { LanguageCode } from '../types';
import { LANGUAGE_LABELS } from '../i18n/translations';

interface LanguageSwitcherProps {
  language: LanguageCode;
  onChange: (lang: LanguageCode) => void;
  compact?: boolean;
}

const LANGUAGES: LanguageCode[] = ['en', 'kn', 'hi'];

export function LanguageSwitcher({ language, onChange, compact }: LanguageSwitcherProps) {
  return (
    <div
      className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/80 border border-emerald-900/10 shadow-xs shrink-0"
      role="group"
      aria-label="Language switcher"
    >
      {!compact && <Globe className="w-3.5 h-3.5 text-emerald-700 ml-1.5 mr-0.5 shrink-0" aria-hidden="true" />}
      {LANGUAGES.map((code) => {
        const active = language === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => onChange(code)}
            className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50/70'
            }`}
          >
            {LANGUAGE_LABELS[code]}
          </button>
        );
      })}
    </div>
  );
}
