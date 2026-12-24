import React from 'react';
import { Phone } from 'lucide-react';
import { getClinicInfo } from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';

interface MobileStickyBarProps {
  onBookClick: () => void;
  lang: Lang;
}

export const MobileStickyBar: React.FC<MobileStickyBarProps> = ({
  onBookClick,
  lang,
}) => {
  const clinic = getClinicInfo(lang);
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#d8dfe9] px-3 py-1.5 flex items-center gap-2.5">
      <a
        href={clinic.phoneHref}
        className="flex-1 min-h-[44px] px-3 rounded-full bg-[#f4f7fb] border border-[#d8dfe9] text-xs font-semibold text-[#0a1020] flex items-center justify-center gap-1.5 whitespace-nowrap"
      >
        <Phone className="w-3.5 h-3.5 text-[#2347e8] shrink-0" />
        <span>{lang === 'kg' ? 'Чалуу' : 'Позвонить'}</span>
      </a>
      <button
        type="button"
        onClick={onBookClick}
        className="flex-[1.35] min-h-[44px] px-4 rounded-full bg-[#2347e8] hover:bg-[#1734c2] text-xs font-semibold text-white flex items-center justify-center whitespace-nowrap cursor-pointer"
      >
        {UI_TEXT[lang].nav.book}
      </button>
    </div>
  );
};
