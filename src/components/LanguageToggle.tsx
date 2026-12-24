import React from 'react';
import type { Lang } from '../data/translations';

interface LanguageToggleProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({
  lang,
  onChangeLang,
}) => {
  return (
    <div
      role="group"
      aria-label="Тилди тандоо / Выбор языка"
      className="inline-flex items-center p-0.5 rounded-lg bg-white border border-[#d8dfe9] shrink-0"
    >
      <button
        type="button"
        aria-pressed={lang === 'ru'}
        onClick={() => onChangeLang('ru')}
        className={`min-h-[30px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
          lang === 'ru'
            ? 'bg-[#0a1020] text-white'
            : 'text-[#566174] hover:text-[#0a1020]'
        }`}
      >
        Рус
      </button>
      <button
        type="button"
        aria-pressed={lang === 'kg'}
        onClick={() => onChangeLang('kg')}
        className={`min-h-[30px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
          lang === 'kg'
            ? 'bg-[#0a1020] text-white'
            : 'text-[#566174] hover:text-[#0a1020]'
        }`}
      >
        Кыр
      </button>
    </div>
  );
};
