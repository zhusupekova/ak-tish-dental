import React from 'react';
import { ArrowUp } from 'lucide-react';
import { getClinicInfo } from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';
import type { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  lang,
  onChangeLang,
}) => {
  const f = UI_TEXT[lang].footer;
  const n = UI_TEXT[lang].nav;
  const clinic = getClinicInfo(lang);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0a1020] text-white border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-4">
            <div className="font-display text-2xl font-bold tracking-tight text-white">
              {clinic.brand}
            </div>
            <p className="text-sm sm:text-base text-white/65 leading-relaxed max-w-sm">
              {f.desc}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'home', hash: 'book' })}
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#2347e8] hover:bg-[#1734c2] rounded-full transition-colors cursor-pointer"
              >
                {n.book}
              </button>

              <div
                role="group"
                aria-label="Выбор языка"
                className="inline-flex items-center p-1 rounded-full bg-[#141c2e] border border-white/15"
              >
                <button
                  type="button"
                  onClick={() => onChangeLang('ru')}
                  className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    lang === 'ru'
                      ? 'bg-white text-[#0a1020]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  RU
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('kg')}
                  className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    lang === 'kg'
                      ? 'bg-white text-[#0a1020]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  KG
                </button>
              </div>
            </div>
          </div>

          {/* Explore */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-medium text-white/45">
              {f.sections}
            </div>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {n.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'treatments' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {n.treatments}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'home', hash: 'technology' })
                  }
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {n.technology}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'home', hash: 'results' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {n.results}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'home', hash: 'stories' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {UI_TEXT[lang].storiesSection.kicker}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'home', hash: 'faq' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {UI_TEXT[lang].faqSection.kicker}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'contact' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {n.contact}
                </button>
              </li>
            </ul>
          </div>

          {/* Visit & Contact */}
          <div className="md:col-span-4 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-medium text-white/45">
                {f.address}
              </div>
              <p className="text-sm text-white/85 leading-relaxed">
                {clinic.address}
                <br />
                {clinic.city} 720040, Кыргызстан
                <br />
                {clinic.hours}
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-white/45">
                {f.contact}
              </div>
              <div className="flex flex-col space-y-1.5 text-sm">
                <a
                  href={clinic.phoneHref}
                  className="text-white/90 hover:text-white transition-colors font-mono-num"
                >
                  {clinic.phoneDisplay}
                </a>
                <a
                  href={`mailto:${clinic.email}`}
                  className="text-white/75 hover:text-white transition-colors"
                >
                  {clinic.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/50">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>{f.rights}</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'privacy' })}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {f.privacy}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'terms' })}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {f.terms}
            </button>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-white/70 hover:text-white transition-colors cursor-pointer min-h-[40px]"
          >
            <span>{f.backToTop}</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
