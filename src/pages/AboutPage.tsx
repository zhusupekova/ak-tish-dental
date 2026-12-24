import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  getClinicInfo,
  getTimelineStory,
  getTeamMembers,
  IMAGES,
} from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';
import { LanguageToggle } from '../components/LanguageToggle';
import type { AppRoute } from '../components/Navbar';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onBookDoctor?: (doctorName: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onNavigate,
  lang,
  onChangeLang,
  onBookDoctor,
}) => {
  const [studioErr, setStudioErr] = useState(false);
  const [teamErr, setTeamErr] = useState(false);
  const clinic = getClinicInfo(lang);
  const timeline = getTimelineStory(lang);
  const team = getTeamMembers(lang);
  const t = UI_TEXT[lang].aboutPage;

  return (
    <div className="bg-[#f4f7fb]">
      {/* Hero */}
      <section className="py-10 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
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

          <div className="rounded-3xl overflow-hidden border border-[#d8dfe9] bg-white aspect-[16/9] max-h-[520px]">
            {!studioErr ? (
              <img
                src={IMAGES.studioInterior}
                alt={t.photoAlt}
                referrerPolicy="no-referrer"
                onError={() => setStudioErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 text-sm text-[#566174]">
                {t.photoCaption} — {clinic.addressFull}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-white py-16 sm:py-24 border-t border-[#d8dfe9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="max-w-xl space-y-2">
            <p className="text-sm font-medium text-[#2347e8]">
              {t.storyKicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0a1020]">
              {t.storyTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {timeline.map((item) => (
              <div
                key={item.year}
                className="bg-[#f4f7fb] rounded-2xl border border-[#d8dfe9] p-6 space-y-3"
              >
                <div className="font-mono-num text-sm font-semibold text-[#2347e8]">
                  {item.year}
                </div>
                <h3 className="font-display text-lg font-semibold text-[#0a1020]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#566174] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="bg-[#f4f7fb] py-16 sm:py-24 border-t border-[#d8dfe9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-6 space-y-3">
              <p className="text-sm font-medium text-[#2347e8]">
                {t.teamKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0a1020] leading-[1.08]">
                {t.teamTitle}
              </h2>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#d8dfe9] bg-white aspect-[16/9]">
                {!teamErr ? (
                  <img
                    src={IMAGES.teamPortrait}
                    alt={t.teamPhotoAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setTeamErr(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 text-sm text-[#566174]">
                    {t.teamPhotoAlt}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {team.map((member) => (
              <div
                key={member.name}
                className="bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-7 flex flex-col justify-between gap-5"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#e6ebff] text-[#2347e8] font-display font-bold flex items-center justify-center shrink-0">
                    {member.initials}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-xl font-semibold text-[#0a1020]">
                      {member.name}
                    </h3>
                    <div className="text-sm font-medium text-[#2347e8]">
                      {member.role}
                    </div>
                    <div className="text-xs text-[#566174]">
                      {member.credentials}
                    </div>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#566174] leading-relaxed">
                  {member.bio}
                </p>

                <div className="pt-3 border-t border-[#d8dfe9] flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (onBookDoctor) {
                        onBookDoctor(member.name);
                      } else {
                        onNavigate({ page: 'home', hash: 'book' });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2347e8] hover:text-[#1734c2] transition-colors cursor-pointer min-h-[36px]"
                  >
                    <span>{t.bookWithDoctor}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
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
              className="min-h-[48px] px-7 py-3 text-sm font-semibold text-white bg-[#2347e8] hover:bg-[#1734c2] rounded-full transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.ctaBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
