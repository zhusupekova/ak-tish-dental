import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus, Minus } from 'lucide-react';
import { getTreatments, getClinicInfo } from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';
import { LanguageToggle } from '../components/LanguageToggle';
import type { AppRoute } from '../components/Navbar';

interface TreatmentDetailPageProps {
  slug: string;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onNavigate: (route: AppRoute) => void;
  onPrefillBooking: (
    treatmentTitle: string,
    note: string,
    doctorName?: string
  ) => void;
}

export const TreatmentDetailPage: React.FC<TreatmentDetailPageProps> = ({
  slug,
  lang,
  onChangeLang,
  onNavigate,
  onPrefillBooking,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [imgError, setImgError] = useState(false);

  const treatments = getTreatments(lang);
  const clinic = getClinicInfo(lang);
  const d = UI_TEXT[lang].detailPage;

  const treatment = treatments.find((t) => t.slug === slug);

  if (!treatment) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl font-semibold text-[#0a1020]">
          {d.notFoundTitle}
        </h1>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'treatments' })}
          className="min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#2347e8] rounded-full cursor-pointer"
        >
          {d.notFoundBtn}
        </button>
      </div>
    );
  }

  const nextTreatment =
    treatments.find((t) => t.slug === treatment.nextSlug) || treatments[0];

  return (
    <div className="bg-[#f4f7fb]">
      {/* Hero */}
      <section className="py-10 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'treatments' })}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#566174] hover:text-[#0a1020] transition-colors min-h-[44px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{d.backToAll}</span>
            </button>
            <LanguageToggle lang={lang} onChangeLang={onChangeLang} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="text-sm font-mono-num font-medium text-[#2347e8]">
                {d.servicePrefix} {treatment.number}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold text-[#0a1020] leading-[1.06] [text-wrap:balance]">
                {treatment.title}
              </h1>
              <p className="text-lg sm:text-xl text-[#566174] leading-relaxed max-w-2xl">
                {treatment.tagline}
              </p>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <div className="text-xs text-[#566174]">{d.priceLabel}</div>
                  <div className="font-display text-xl font-semibold text-[#0a1020] font-mono-num mt-1">
                    {treatment.startingPrice}
                    {treatment.pricePerUnit ? ` ${treatment.pricePerUnit}` : ''}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#566174]">
                    {d.durationLabel}
                  </div>
                  <div className="font-display text-xl font-semibold text-[#0a1020] font-mono-num mt-1">
                    {treatment.duration}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#d8dfe9] space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#566174]">{d.visitsLabel}</span>
                  <span className="font-medium text-[#0a1020] font-mono-num">
                    {treatment.visits}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#566174] bg-[#f4f7fb] rounded-xl p-4 border border-[#d8dfe9]">
                {treatment.financeNote}
              </p>

              <button
                type="button"
                onClick={() =>
                  onPrefillBooking(
                    treatment.title,
                    `${treatment.title} (${treatment.startingPrice})`
                  )
                }
                className="w-full min-h-[48px] px-7 py-3 text-sm font-semibold text-white bg-[#2347e8] hover:bg-[#1734c2] rounded-full transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{d.bookBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Overview, Who It Is For, What Is Included */}
      <section className="bg-white py-16 sm:py-24 border-t border-[#d8dfe9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-6 space-y-8">
              <div className="space-y-3">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020]">
                  {d.howItWorks}
                </h2>
                <p className="text-base text-[#566174] leading-relaxed">
                  {treatment.overview}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#d8dfe9]">
                <h3 className="font-display text-xl font-semibold text-[#0a1020]">
                  {d.whoFor}
                </h3>
                <ul className="space-y-2.5">
                  {treatment.whoItIsFor.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm sm:text-base text-[#566174]"
                    >
                      <Check className="w-4 h-4 text-[#2347e8] mt-1 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#d8dfe9]">
                <h3 className="font-display text-xl font-semibold text-[#0a1020]">
                  {d.included}
                </h3>
                <p className="text-sm sm:text-base text-[#566174] leading-relaxed">
                  {treatment.whatIsIncluded}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#d8dfe9] bg-[#f4f7fb]">
                {!imgError ? (
                  <img
                    src={treatment.image}
                    alt={treatment.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 text-sm text-[#566174]">
                    {treatment.title} — {clinic.brand} {clinic.city}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Steps */}
      <section className="bg-[#f4f7fb] py-16 sm:py-24 border-t border-[#d8dfe9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#2347e8]">
              {d.stepByStepKicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0a1020]">
              {d.stepByStepTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {treatment.steps.map((step) => (
              <div
                key={step.number}
                className="bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-7 space-y-4"
              >
                <div className="font-mono-num text-sm font-semibold text-[#2347e8]">
                  {d.stepWord} {step.number}
                </div>
                <h3 className="font-display text-xl font-semibold text-[#0a1020]">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-[#566174] leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Treatment FAQs + Next Treatment */}
      <section className="bg-white py-16 sm:py-24 border-t border-[#d8dfe9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-sm font-medium text-[#2347e8]">
                {d.faqKicker}
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#0a1020]">
                {d.faqTitle}
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#d8dfe9] border-t border-b border-[#d8dfe9]">
              {treatment.faqs.map((faq, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={faq.question} className="py-2">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="w-full min-h-[54px] py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-display text-base sm:text-lg font-semibold text-[#0a1020]">
                        {faq.question}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-[#f4f7fb] border border-[#d8dfe9] flex items-center justify-center shrink-0">
                        {open ? (
                          <Minus className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                      </span>
                    </button>
                    {open && (
                      <div className="pb-4 pr-8 text-sm sm:text-base text-[#566174] leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div
            onClick={() =>
              onNavigate({
                page: 'treatment-detail',
                slug: nextTreatment.slug,
              })
            }
            className="bg-[#f4f7fb] hover:bg-[#e6ebff]/50 rounded-2xl border border-[#d8dfe9] hover:border-[#2347e8] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-colors cursor-pointer group"
          >
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[#2347e8]">
                {d.nextKicker} · {nextTreatment.number}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020]">
                {nextTreatment.title}
              </h3>
              <p className="text-sm sm:text-base text-[#566174]">
                {nextTreatment.tagline}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <div className="text-xs text-[#566174]">{d.priceLabel}</div>
                <div className="font-semibold text-[#0a1020] font-mono-num">
                  {nextTreatment.startingPrice}
                </div>
              </div>
              <span className="w-11 h-11 rounded-full bg-white border border-[#d8dfe9] group-hover:bg-[#2347e8] group-hover:text-white flex items-center justify-center transition-colors">
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
