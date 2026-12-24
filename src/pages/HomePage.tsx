import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Check,
  Phone,
  ShieldCheck,
  Droplets,
} from 'lucide-react';
import {
  getClinicInfo,
  getTreatments,
  getTechSteps,
  getResultCases,
  getTestimonials,
  getHomeFaqs,
  IMAGES,
} from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';
import type { ToothViewPreset } from '../components/ToothHeroCanvas';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { BookingSection } from '../components/BookingSection';
import { InstallmentCalculator } from '../components/InstallmentCalculator';
import { BishkekMapCard } from '../components/BishkekMapCard';

const ToothHeroCanvas = React.lazy(async () => {
  const module = await import('../components/ToothHeroCanvas');
  return { default: module.ToothHeroCanvas };
});
import { LanguageToggle } from '../components/LanguageToggle';
import { Reveal } from '../components/Reveal';
import type { AppRoute } from '../components/Navbar';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  prefillTreatment?: string;
  prefillDoctor?: string;
  prefillNote?: string;
  prefillNonce?: number;
  onPrefillBooking?: (
    treatmentTitle: string,
    note: string,
    doctorName?: string
  ) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  lang,
  onChangeLang,
  prefillTreatment,
  prefillDoctor,
  prefillNote,
  prefillNonce,
  onPrefillBooking,
}) => {
  const txt = UI_TEXT[lang];
  const clinic = getClinicInfo(lang);
  const treatments = getTreatments(lang);
  const techSteps = getTechSteps(lang);
  const resultCases = getResultCases(lang);
  const testimonials = getTestimonials(lang);
  const homeFaqs = getHomeFaqs(lang);

  const heroRef = useRef<HTMLElement | null>(null);
  const [scrollClean, setScrollClean] = useState(0);
  const [manualCleanOffset, setManualCleanOffset] = useState(0);
  const [viewPreset, setViewPreset] = useState<ToothViewPreset>('angle');

  const [activeTechIndex, setActiveTechIndex] = useState(0);
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [studioImgError, setStudioImgError] = useState(false);
  const [techImgError, setTechImgError] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const galleryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const hero = heroRef.current;
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(0, (-rect.top + 30) / Math.max(260, rect.height * 0.65))
      );
      setScrollClean(progress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cleanProgress = Math.min(1, scrollClean + manualCleanOffset);
  const isSparkling = cleanProgress > 0.65;

  const handleToothInteract = (delta: number) => {
    setManualCleanOffset((prev) => Math.min(1, prev + delta));
  };

  const featuredTreatments = treatments.slice(0, 4);

  const scrollGallery = (dir: -1 | 1) => {
    const el = galleryRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  const scrollToGalleryCard = (idx: number) => {
    const el = galleryRef.current;
    if (!el) return;
    const cardStep = Math.max(280, el.scrollWidth / featuredTreatments.length);
    el.scrollTo({ left: idx * cardStep, behavior: 'smooth' });
    setGalleryIndex(idx);
  };

  const handleGalleryScroll = () => {
    const el = galleryRef.current;
    if (!el) return;
    const cardStep = Math.max(280, el.scrollWidth / featuredTreatments.length);
    const idx = Math.min(
      featuredTreatments.length - 1,
      Math.max(0, Math.round(el.scrollLeft / cardStep))
    );
    setGalleryIndex(idx);
  };

  const activeTech = techSteps[activeTechIndex] || techSteps[0];
  const activeCase = resultCases[activeCaseIndex] || resultCases[0];
  const matchedCaseTreatment = treatments.find(
    (t) => t.slug === activeCase.treatmentSlug
  );

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section
        ref={heroRef}
        className="relative bg-[#f4f7fb] pt-6 sm:pt-10 lg:pt-14 pb-10 sm:pb-14 overflow-hidden"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 sm:pb-8">
            <p className="text-xs sm:text-sm font-medium text-[#2347e8]">
              {txt.hero.kicker}
            </p>
            <LanguageToggle lang={lang} onChangeLang={onChangeLang} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Hero Copy */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6 sm:space-y-8 order-2 lg:order-1">
              <div className="space-y-4">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-semibold text-[#0a1020] leading-[1.05] tracking-tight [text-wrap:balance]">
                  {txt.hero.title}
                </h1>
                <p className="text-base sm:text-lg text-[#566174] leading-relaxed max-w-xl">
                  {txt.hero.subtitle}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'home', hash: 'book' })}
                  className="min-h-[48px] px-7 py-3.5 text-sm font-semibold text-white bg-[#2347e8] hover:bg-[#1734c2] rounded-full transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{txt.hero.ctaPrimary}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'treatments' })}
                  className="min-h-[48px] px-7 py-3.5 text-sm font-semibold text-[#0a1020] bg-white hover:bg-[#edf1f6] border border-[#d8dfe9] rounded-full transition-colors inline-flex items-center justify-center cursor-pointer whitespace-nowrap shrink-0"
                >
                  {txt.hero.ctaSecondary}
                </button>
              </div>
            </div>

            {/* Interactive 3D WebGL Tooth Viewport */}
            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="relative rounded-3xl bg-gradient-to-b from-[#e6ebff]/80 via-[#edf1f6] to-white border border-[#d8dfe9] overflow-hidden h-[340px] sm:h-[430px] lg:h-[490px]">
                <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-10 pointer-events-none flex items-center gap-3 text-xs font-medium">
                  <span
                    className={`transition-colors ${
                      isSparkling ? 'text-[#2347e8]' : 'text-[#566174]'
                    }`}
                  >
                    {isSparkling ? txt.hero.cleanStateOn : txt.hero.cleanStateOff}
                  </span>
                  <span className="text-[#d8dfe9]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-num text-[#566174]">
                    {Math.round(cleanProgress * 100)}% {txt.hero.cleanPercent}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setManualCleanOffset((prev) => (prev >= 0.8 ? 0 : 0.9))
                  }
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-[#d8dfe9] text-xs font-medium text-[#0a1020] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Droplets className="w-3.5 h-3.5 text-[#2347e8]" />
                  <span>
                    {isSparkling
                      ? txt.hero.cleanActionReset
                      : txt.hero.cleanActionClean}
                  </span>
                </button>

                <React.Suspense fallback={<div className="absolute inset-0 grid place-items-center text-sm text-slate-600" role="status">{lang === 'kg' ? '3D модель жүктөлүүдө…' : 'Загрузка 3D-модели…'}</div>}>
                  <ToothHeroCanvas
                    cleanProgress={cleanProgress}
                    viewPreset={viewPreset}
                    onInteractClean={handleToothInteract}
                    lang={lang}
                  />
                </React.Suspense>

                <div className="absolute bottom-3.5 inset-x-3.5 sm:inset-x-5 flex flex-wrap items-center justify-between gap-2 z-10">
                  <div className="flex items-center gap-1 p-1 rounded-full bg-white/90 border border-[#d8dfe9]">
                    {(
                      [
                        { id: 'angle', label: txt.hero.presetAngle },
                        { id: 'front', label: txt.hero.presetFront },
                        { id: 'top', label: txt.hero.presetTop },
                      ] as const
                    ).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setViewPreset(preset.id)}
                        className={`min-h-[30px] px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          viewPreset === preset.id
                            ? 'bg-[#2347e8] text-white'
                            : 'text-[#566174] hover:text-[#0a1020]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {isSparkling ? (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({
                          page: 'treatment-detail',
                          slug: 'family-care',
                        })
                      }
                      className="text-xs font-semibold text-[#2347e8] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{txt.hero.cleanReadyLink}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-[11px] sm:text-xs text-[#566174] pointer-events-none">
                      {txt.hero.toothHint}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Full-width Proof Strip below Hero split */}
          <div className="mt-10 sm:mt-14 pt-6 border-t border-[#d8dfe9] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020] font-mono-num">
                {clinic.rating}
              </div>
              <div className="text-xs sm:text-sm text-[#566174] mt-1">
                {txt.hero.statRating}
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020] font-mono-num">
                {clinic.reviewCount}
              </div>
              <div className="text-xs sm:text-sm text-[#566174] mt-1">
                {txt.hero.statReviews}
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020]">
                {txt.hero.statHoursTitle}
              </div>
              <div className="text-xs sm:text-sm text-[#566174] mt-1">
                {txt.hero.statHoursDesc}
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020]">
                {txt.hero.statFinanceTitle}
              </div>
              <div className="text-xs sm:text-sm text-[#566174] mt-1">
                {txt.hero.statFinanceDesc}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT SECTION */}
      <section className="bg-white py-20 sm:py-28 border-t border-[#d8dfe9]">
        <Reveal className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
              <div className="space-y-3">
                <p className="text-sm font-medium text-[#2347e8]">
                  {txt.aboutSection.kicker}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#566174]">
                  <span className="font-medium text-[#0a1020]">
                    {txt.aboutSection.lead}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{txt.aboutSection.specialists}</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#0a1020] leading-[1.12] [text-wrap:balance]">
                  {txt.aboutSection.headline}
                </h2>
              </div>

              <p className="text-base sm:text-lg text-[#566174] leading-relaxed">
                {txt.aboutSection.body}
              </p>

              <ul className="space-y-3 pt-2">
                {[
                  txt.aboutSection.p1,
                  txt.aboutSection.p2,
                  txt.aboutSection.p3,
                ].map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm sm:text-base text-[#0a1020]"
                  >
                    <Check className="w-4 h-4 text-[#2347e8] mt-1 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#2347e8] hover:text-[#1734c2] transition-colors cursor-pointer min-h-[44px]"
                >
                  <span>{txt.aboutSection.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-[#d8dfe9] bg-[#f4f7fb]">
                {!studioImgError ? (
                  <img loading="lazy" decoding="async"
                    src={IMAGES.studioInterior}
                    alt={txt.aboutPage.photoAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setStudioImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 text-sm text-[#566174]">
                    {clinic.brand} — {clinic.addressFull}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3. TREATMENTS HORIZONTAL GALLERY */}
      <section className="bg-[#f4f7fb] py-20 sm:py-28 border-t border-[#d8dfe9]">
        <Reveal className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <p className="text-sm font-medium text-[#2347e8]">
                {txt.treatmentsSection.kicker}
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0a1020] leading-[1.08] [text-wrap:balance]">
                {txt.treatmentsSection.title}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => scrollGallery(-1)}
                aria-label="Предыдущие услуги"
                className="w-11 h-11 rounded-full bg-white border border-[#d8dfe9] hover:border-[#0a1020] text-[#0a1020] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollGallery(1)}
                aria-label="Следующие услуги"
                className="w-11 h-11 rounded-full bg-white border border-[#d8dfe9] hover:border-[#0a1020] text-[#0a1020] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'treatments' })}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-white border border-[#d8dfe9] hover:border-[#0a1020] text-sm font-semibold text-[#0a1020] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {txt.treatmentsSection.allBtn}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div
              ref={galleryRef}
              onScroll={handleGalleryScroll}
              className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory hide-scrollbar"
            >
              {featuredTreatments.map((item) => (
                <article
                  key={item.slug}
                  onClick={() =>
                    onNavigate({ page: 'treatment-detail', slug: item.slug })
                  }
                  className="snap-start shrink-0 w-[85vw] sm:w-[340px] lg:w-[360px] bg-white rounded-2xl border border-[#d8dfe9] hover:border-[#2347e8] p-6 sm:p-7 flex flex-col justify-between gap-8 transition-colors cursor-pointer group"
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between text-xs text-[#566174]">
                      <span className="font-mono-num font-semibold text-[#2347e8]">
                        {item.number}
                      </span>
                      <span className="font-mono-num">{item.duration}</span>
                    </div>
                    <div className="space-y-2.5">
                      <h3 className="font-display text-2xl font-semibold text-[#0a1020] group-hover:text-[#2347e8] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#566174] leading-relaxed">
                        {item.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-[#d8dfe9] flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#566174]">
                        {txt.treatmentsSection.priceLabel}
                      </div>
                      <div className="text-base font-semibold text-[#0a1020] font-mono-num">
                        {item.startingPrice}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2347e8]">
                      <span>{txt.treatmentsSection.moreBtn}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2">
                {featuredTreatments.map((item, idx) => (
                  <button
                    key={item.slug}
                    type="button"
                    aria-label={item.title}
                    onClick={() => scrollToGalleryCard(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      galleryIndex === idx
                        ? 'w-7 bg-[#2347e8]'
                        : 'w-2 bg-[#d8dfe9] hover:bg-[#566174]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-mono-num text-[#566174]">
                0{galleryIndex + 1} / 0{featuredTreatments.length}
              </span>
            </div>
          </div>

          {/* Primary Consultation Callout */}
          <div className="bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-medium text-[#2347e8]">
                {txt.treatmentsSection.chatKicker}
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0a1020]">
                {txt.treatmentsSection.chatTitle}
              </h3>
              <p className="text-sm sm:text-base text-[#566174]">
                {txt.treatmentsSection.chatBody}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home', hash: 'book' })}
              className="min-h-[48px] px-7 py-3 text-sm font-semibold text-white bg-[#2347e8] hover:bg-[#1734c2] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {txt.treatmentsSection.chatCta}
            </button>
          </div>

          {/* KGS 0% Installment Calculator */}
          <InstallmentCalculator
            lang={lang}
            onSelectPlan={(title, summary) => {
              if (onPrefillBooking) {
                onPrefillBooking(title, summary);
              } else {
                onNavigate({ page: 'home', hash: 'book' });
              }
            }}
          />
        </Reveal>
      </section>

      {/* 4. TECHNOLOGY SECTION (Dark Navy #0a1020) */}
      <section
        id="technology"
        className="bg-[#0a1020] text-white py-20 sm:py-28 scroll-mt-16"
      >
        <Reveal className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="max-w-2xl space-y-4">
            <p className="text-sm font-medium text-[#bcd6fa]">
              {txt.techSection.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-white leading-[1.08] tracking-wide [text-wrap:balance]">
              {txt.techSection.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              {techSteps.map((step, idx) => {
                const isActive = idx === activeTechIndex;
                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => setActiveTechIndex(idx)}
                    className={`w-full text-left p-5 sm:p-6 rounded-2xl border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#141c2e] border-[#2347e8]'
                        : 'bg-[#141c2e]/40 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`font-mono-num text-sm font-semibold mt-0.5 ${
                          isActive ? 'text-[#bcd6fa]' : 'text-white/45'
                        }`}
                      >
                        {step.number}
                      </span>
                      <div className="space-y-1.5">
                        <h3 className="font-display text-lg sm:text-xl font-semibold text-white">
                          {step.title}
                        </h3>
                        <p className="text-sm text-white/65">{step.subtitle}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-[#141c2e] rounded-2xl border border-white/10 overflow-hidden">
              <div className="aspect-[16/9] bg-[#0a1020] overflow-hidden border-b border-white/10">
                {!techImgError ? (
                  <img loading="lazy" decoding="async"
                    src={
                      activeTechIndex === 1
                        ? IMAGES.alignerHero
                        : activeTechIndex === 2
                          ? IMAGES.studioInterior
                          : IMAGES.scanner3D
                    }
                    alt={activeTech.title}
                    referrerPolicy="no-referrer"
                    onError={() => setTechImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 text-sm text-white/60">
                    {activeTech.title}
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono-num text-[#bcd6fa]">
                    {txt.techSection.stepPrefix} {activeTech.number} ·{' '}
                    {activeTech.badge}
                  </span>
                </div>
                <p className="text-base sm:text-lg text-white/85 leading-relaxed">
                  {activeTech.description}
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10">
                  {activeTech.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2 text-xs sm:text-sm text-white/75"
                    >
                      <Check className="w-4 h-4 text-[#bcd6fa] mt-0.5 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#bcd6fa] shrink-0" />
              <span className="font-display text-base sm:text-lg font-semibold text-white">
                {txt.techSection.safetyTitle}
              </span>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {txt.techSection.safetyItems.map((item) => (
                <div
                  key={item}
                  className="text-xs sm:text-sm text-white/70 leading-relaxed"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 5. RESULTS BEFORE/AFTER SECTION */}
      <section
        id="results"
        className="bg-white py-20 sm:py-28 border-t border-[#d8dfe9] scroll-mt-16"
      >
        <Reveal className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-medium text-[#2347e8]">
                  {txt.resultsSection.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0a1020] leading-[1.08]">
                  {txt.resultsSection.title}
                </h2>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-[#f4f7fb] border border-[#d8dfe9] rounded-xl flex-wrap">
                {resultCases.map((rc, idx) => {
                  const active = idx === activeCaseIndex;
                  return (
                    <button
                      key={rc.id}
                      type="button"
                      onClick={() => setActiveCaseIndex(idx)}
                      className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-[#0a1020] shadow-xs border border-[#d8dfe9]'
                          : 'text-[#566174] hover:text-[#0a1020]'
                      }`}
                    >
                      {rc.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0a1020]">
                  {activeCase.title}
                </h3>
                <p className="text-sm sm:text-base text-[#566174] leading-relaxed">
                  {activeCase.summary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-5 border-t border-[#d8dfe9]">
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020] font-mono-num">
                    {activeCase.duration}
                  </div>
                  <div className="text-xs sm:text-sm text-[#566174] mt-1">
                    {txt.resultsSection.durationLabel}
                  </div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020] font-mono-num">
                    {activeCase.visits}
                  </div>
                  <div className="text-xs sm:text-sm text-[#566174] mt-1">
                    {txt.resultsSection.visitsLabel}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (onPrefillBooking && matchedCaseTreatment) {
                      onPrefillBooking(
                        matchedCaseTreatment.title,
                        `${matchedCaseTreatment.title} (${activeCase.label})`
                      );
                    } else {
                      onNavigate({ page: 'home', hash: 'book' });
                    }
                  }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#2347e8] hover:text-[#1734c2] transition-colors cursor-pointer min-h-[40px]"
                >
                  <span>{txt.resultsSection.caseCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#566174]">
                {txt.resultsSection.disclaimer}
              </p>
            </div>

            <div className="lg:col-span-7">
              <BeforeAfterSlider
                caseTitle={activeCase.title}
                beforeFilter={activeCase.beforeFilter}
                afterFilter={activeCase.afterFilter}
                lang={lang}
              />
            </div>
          </div>
        </Reveal>
      </section>

      {/* 6. PATIENT STORIES MARQUEE */}
      <section
        id="stories"
        className="bg-[#f4f7fb] py-20 sm:py-28 border-t border-[#d8dfe9] overflow-hidden scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="text-sm font-medium text-[#2347e8]">
                {txt.storiesSection.kicker}
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0a1020] leading-[1.08] [text-wrap:balance]">
                {txt.storiesSection.title}
              </h2>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-semibold text-[#0a1020] font-mono-num">
                {clinic.rating}
              </span>
              <span className="text-sm text-[#566174]">
                {txt.storiesSection.subtitle}
              </span>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="animate-marquee gap-5 px-4">
            {[...testimonials, ...testimonials].map((item, idx) => (
              <figure
                key={`${item.author}-${idx}`}
                className="w-[300px] sm:w-[360px] shrink-0 bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-7 flex flex-col justify-between gap-6"
              >
                <blockquote className="text-base sm:text-lg text-[#0a1020] leading-relaxed">
                  «{item.quote}»
                </blockquote>
                <figcaption className="pt-4 border-t border-[#d8dfe9] flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-[#0a1020] text-sm">
                      {item.author}
                    </div>
                    <div className="text-[#566174] mt-0.5">{item.treatment}</div>
                  </div>
                  <span className="text-[#566174]">{item.cityArea}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ ACCORDION */}
      <section
        id="faq"
        className="bg-white py-20 sm:py-28 border-t border-[#d8dfe9] scroll-mt-16"
      >
        <Reveal className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="space-y-3">
                <p className="text-sm font-medium text-[#2347e8]">
                  {txt.faqSection.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0a1020] leading-[1.08]">
                  {txt.faqSection.title}
                </h2>
                <p className="text-base text-[#566174] leading-relaxed">
                  {txt.faqSection.subtitle}
                </p>
              </div>

              <a
                href={clinic.phoneHref}
                className="inline-flex items-center gap-2.5 min-h-[46px] px-6 py-3 rounded-full bg-[#f4f7fb] hover:bg-[#e6ebff] border border-[#d8dfe9] text-sm font-semibold text-[#0a1020] transition-colors font-mono-num"
              >
                <Phone className="w-4 h-4 text-[#2347e8]" />
                <span>
                  {txt.faqSection.callPrefix} {clinic.phoneDisplay}
                </span>
              </a>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#d8dfe9] border-t border-b border-[#d8dfe9]">
              {homeFaqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question} className="py-2">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full min-h-[56px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="font-display text-base sm:text-lg font-semibold text-[#0a1020] group-hover:text-[#2347e8] transition-colors">
                        {faq.question}
                      </span>
                      <span className="w-9 h-9 rounded-full bg-[#f4f7fb] border border-[#d8dfe9] flex items-center justify-center shrink-0 text-[#0a1020]">
                        {isOpen ? (
                          <Minus className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="pb-5 pr-10 text-sm sm:text-base text-[#566174] leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 8. BISHKEK LOCATION MAP */}
      <section className="bg-[#f4f7fb] py-16 sm:py-20 border-t border-[#d8dfe9]">
        <Reveal className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#2347e8]">
                {txt.mapSection.kicker}
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-semibold text-[#0a1020]">
                {txt.mapSection.title}
              </h2>
            </div>
            <p className="text-sm text-[#566174]">
              {clinic.address} · {clinic.landmark}
            </p>
          </div>
          <BishkekMapCard lang={lang} />
        </Reveal>
      </section>

      {/* 9. BOOKING FORM */}
      <BookingSection
        defaultTreatment={prefillTreatment}
        defaultDoctor={prefillDoctor}
        prefillNote={prefillNote}
        prefillNonce={prefillNonce}
        lang={lang}
      />
    </div>
  );
};
