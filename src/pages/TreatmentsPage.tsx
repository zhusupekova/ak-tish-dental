import React, { useState } from 'react';
import { ArrowRight, Calculator, LayoutGrid, List } from 'lucide-react';
import { getTreatments, type TreatmentCategory } from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';
import { InstallmentCalculator } from '../components/InstallmentCalculator';
import { LanguageToggle } from '../components/LanguageToggle';
import type { AppRoute } from '../components/Navbar';

interface TreatmentsPageProps {
  onNavigate: (route: AppRoute) => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onPrefillBooking?: (
    treatmentTitle: string,
    note: string,
    doctorName?: string
  ) => void;
}

const CALC_SUPPORTED_SLUGS = new Set([
  'dental-implants',
  'clear-aligners',
  'veneers',
  'teeth-whitening',
  'emergency-care',
]);

export const TreatmentsPage: React.FC<TreatmentsPageProps> = ({
  onNavigate,
  lang,
  onChangeLang,
  onPrefillBooking,
}) => {
  const [category, setCategory] = useState<'all' | TreatmentCategory>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [calcSlug, setCalcSlug] = useState<string | undefined>(undefined);

  const treatments = getTreatments(lang);
  const t = UI_TEXT[lang].treatmentsPage;

  const filtered =
    category === 'all'
      ? treatments
      : treatments.filter((item) => item.category === category);

  const handleSelectPlan = (treatmentTitle: string, planSummary: string) => {
    if (onPrefillBooking) {
      onPrefillBooking(treatmentTitle, planSummary);
    } else {
      onNavigate({ page: 'home', hash: 'book' });
    }
  };

  const handleJumpToCalc = (e: React.MouseEvent, slug: string) => {
    e.stopPropagation();
    setCalcSlug(slug);
    const el = document.getElementById('calculator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const filters: { id: 'all' | TreatmentCategory; label: string }[] = [
    { id: 'all', label: t.filterAll },
    { id: 'restoration', label: t.filterRestoration },
    { id: 'aesthetics', label: t.filterAesthetics },
    { id: 'care', label: t.filterCare },
  ];

  return (
    <div className="bg-[#f4f7fb] py-10 sm:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        {/* Top strip + Language switcher */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#2347e8]">{t.kicker}</p>
            <LanguageToggle lang={lang} onChangeLang={onChangeLang} />
          </div>
          <div className="max-w-3xl space-y-4">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold text-[#0a1020] leading-[1.06] [text-wrap:balance]">
              {t.title}
            </h1>
            <p className="text-base sm:text-xl text-[#566174] leading-relaxed">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Category Filter Tabs & Cards/Table View Switch */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-[#d8dfe9] rounded-xl w-fit">
            {filters.map((f) => {
              const active = category === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCategory(f.id)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0a1020] text-white'
                      : 'text-[#566174] hover:text-[#0a1020] hover:bg-[#f4f7fb]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#d8dfe9] rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'cards'
                  ? 'bg-[#2347e8] text-white'
                  : 'text-[#566174] hover:text-[#0a1020]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{t.viewCards}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-[#2347e8] text-white'
                  : 'text-[#566174] hover:text-[#0a1020]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>{t.viewTable}</span>
            </button>
          </div>
        </div>

        {/* Treatments Cards OR Price Table */}
        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article
                key={item.slug}
                onClick={() =>
                  onNavigate({ page: 'treatment-detail', slug: item.slug })
                }
                className="bg-white rounded-2xl border border-[#d8dfe9] hover:border-[#2347e8] p-7 flex flex-col justify-between gap-8 transition-colors cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#566174]">
                    <span className="font-mono-num font-semibold text-[#2347e8]">
                      {item.number}
                    </span>
                    <span className="font-mono-num">{item.duration}</span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#0a1020] group-hover:text-[#2347e8] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#566174] leading-relaxed">
                    {item.tagline}
                  </p>
                </div>

                <div className="pt-5 border-t border-[#d8dfe9] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#566174]">{t.priceLabel}</div>
                    <div className="text-base font-semibold text-[#0a1020] font-mono-num">
                      {item.startingPrice}
                      {item.pricePerUnit ? ` ${item.pricePerUnit}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {CALC_SUPPORTED_SLUGS.has(item.slug) && (
                      <button
                        type="button"
                        onClick={(e) => handleJumpToCalc(e, item.slug)}
                        title={t.calcShortcut}
                        className="min-h-[38px] px-3 py-1.5 rounded-full bg-[#f4f7fb] hover:bg-[#e6ebff] border border-[#d8dfe9] text-xs font-medium text-[#2347e8] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Calculator className="w-3.5 h-3.5" />
                        <span>0%</span>
                      </button>
                    )}
                    <span className="w-10 h-10 rounded-full bg-[#f4f7fb] group-hover:bg-[#2347e8] group-hover:text-white text-[#0a1020] flex items-center justify-center transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#d8dfe9] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#d8dfe9] bg-[#f4f7fb]/60 text-xs font-medium text-[#566174]">
                    <th className="py-4 px-6">{t.colService}</th>
                    <th className="py-4 px-4 whitespace-nowrap">{t.colDuration}</th>
                    <th className="py-4 px-4 whitespace-nowrap">{t.colVisits}</th>
                    <th className="py-4 px-4 whitespace-nowrap">{t.colPrice}</th>
                    <th className="py-4 px-6 text-right whitespace-nowrap">
                      {t.colAction}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d8dfe9] text-sm">
                  {filtered.map((item) => (
                    <tr
                      key={item.slug}
                      onClick={() =>
                        onNavigate({
                          page: 'treatment-detail',
                          slug: item.slug,
                        })
                      }
                      className="hover:bg-[#f4f7fb]/60 transition-colors cursor-pointer"
                    >
                      <td className="py-5 px-6">
                        <div className="flex items-start gap-3">
                          <span className="font-mono-num text-xs font-semibold text-[#2347e8] mt-1">
                            {item.number}
                          </span>
                          <div>
                            <div className="font-display font-semibold text-base text-[#0a1020]">
                              {item.title}
                            </div>
                            <div className="text-xs text-[#566174] mt-0.5 max-w-md">
                              {item.tagline}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-5 px-4 font-mono-num text-[#566174] whitespace-nowrap">
                        {item.duration}
                      </td>
                      <td className="py-5 px-4 font-mono-num text-[#566174] whitespace-nowrap">
                        {item.visits}
                      </td>
                      <td className="py-5 px-4 font-mono-num font-semibold text-[#0a1020] whitespace-nowrap">
                        {item.startingPrice}
                        {item.pricePerUnit ? ` ${item.pricePerUnit}` : ''}
                      </td>
                      <td
                        className="py-5 px-6 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-2">
                          {CALC_SUPPORTED_SLUGS.has(item.slug) && (
                            <button
                              type="button"
                              onClick={(e) => handleJumpToCalc(e, item.slug)}
                              className="min-h-[36px] px-3 py-1 rounded-full bg-[#f4f7fb] hover:bg-[#e6ebff] border border-[#d8dfe9] text-xs font-medium text-[#2347e8] cursor-pointer"
                            >
                              0%
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectPlan(
                                item.title,
                                `${item.title} (${item.startingPrice})`
                              )
                            }
                            className="min-h-[36px] px-4 py-1.5 rounded-full bg-[#2347e8] hover:bg-[#1734c2] text-xs font-semibold text-white cursor-pointer"
                          >
                            {t.bookShort}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* KGS 0% Installment Calculator */}
        <InstallmentCalculator
          lang={lang}
          initialSlug={calcSlug}
          onSelectPlan={handleSelectPlan}
        />

        {/* Consultation Callout */}
        <div className="bg-white rounded-2xl border border-[#d8dfe9] p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020]">
              {t.ctaTitle}
            </h3>
            <p className="text-base text-[#566174]">{t.ctaBody}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home', hash: 'book' })}
            className="min-h-[48px] px-7 py-3 text-sm font-semibold text-white bg-[#2347e8] hover:bg-[#1734c2] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.ctaBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
