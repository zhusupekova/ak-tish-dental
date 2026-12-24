import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { getClinicInfo } from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';
import type { AppRoute } from '../components/Navbar';

interface LegalPageProps {
  type: 'privacy' | 'terms';
  lang: Lang;
  onNavigate: (route: AppRoute) => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({
  type,
  lang,
  onNavigate,
}) => {
  const isPrivacy = type === 'privacy';
  const clinic = getClinicInfo(lang);
  const l = UI_TEXT[lang].legalPage;

  return (
    <div className="bg-[#f4f7fb] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'home' })}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#566174] hover:text-[#0a1020] transition-colors min-h-[44px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{l.backHome}</span>
        </button>

        <div className="bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-10 space-y-6">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0a1020]">
            {isPrivacy ? l.privacyTitle : l.termsTitle}
          </h1>
          <p className="text-sm text-[#566174]">
            {l.updated} · {clinic.brand}, {clinic.city}
          </p>

          {isPrivacy ? (
            <p className="text-base leading-relaxed text-[#566174]">
              {lang === 'kg'
                ? 'Бул портфолио үчүн демо сайт. Ойдон чыгарылган маалыматтарды гана колдонуңуз. Акыркы беш өтүнмө ушул өтмөктө убактылуу сакталат. Таржымалды формада тазаласаңыз болот. Тил тандооңуз браузерде сакталат.'
                : 'Это демонстрационный сайт для портфолио. Используйте только вымышленные данные. Последние пять заявок временно хранятся в этой вкладке. Историю можно очистить в форме. Выбор языка сохраняется в браузере.'}
            </p>
          ) : lang === 'kg' ? (
            <div className="space-y-4 text-sm sm:text-base text-[#566174] leading-relaxed">
              <p>
                {clinic.brand} сайтындагы маалымат маалымдоо мүнөзүнө ээ жана
                врач-стоматологдун жеке консультациясын алмаштырбайт.
              </p>
              <p>
                Дарылоонун акыркы планы, мөөнөттөрү жана сом менен так баасы{' '}
                {clinic.addressFull} дарегиндеги клиникада жеке кароодон жана
                3D-диагностикадан кийин аныкталат.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-sm sm:text-base text-[#566174] leading-relaxed">
              <p>
                Информация на сайте {clinic.brand} носит ознакомительный
                характер и не является публичной офертой или заменой очной
                консультации врача-стоматолога.
              </p>
              <p>
                Окончательный план лечения, сроки и точная стоимость в сомах
                определяются после очного осмотра и 3D-диагностики в клинике по
                адресу: {clinic.addressFull}.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
