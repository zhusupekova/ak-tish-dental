import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  MessageCircle,
  Copy,
  Check,
} from 'lucide-react';
import { getClinicInfo } from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';
import { BookingSection } from '../components/BookingSection';
import { BishkekMapCard } from '../components/BishkekMapCard';
import { LanguageToggle } from '../components/LanguageToggle';

interface ContactPageProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  lang,
  onChangeLang,
}) => {
  const [copiedPhone, setCopiedPhone] = useState(false);
  const clinic = getClinicInfo(lang);
  const c = UI_TEXT[lang].contactPage;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(clinic.phoneDisplay);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      // Ignore clipboard fallback
    }
  };

  return (
    <div className="bg-[#f4f7fb]">
      <section className="py-10 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-[#2347e8]">{c.kicker}</p>
              <LanguageToggle lang={lang} onChangeLang={onChangeLang} />
            </div>
            <div className="max-w-3xl space-y-4">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold text-[#0a1020] leading-[1.06] [text-wrap:balance]">
                {c.title}
              </h1>
              <p className="text-base sm:text-xl text-[#566174] leading-relaxed">
                {clinic.addressFull}. {clinic.landmark}.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Hours */}
            <div className="bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-7 space-y-4">
              <Clock className="w-5 h-5 text-[#2347e8]" />
              <h2 className="font-display text-xl font-semibold text-[#0a1020]">
                {c.hoursTitle}
              </h2>
              <div className="space-y-2 text-sm text-[#566174]">
                <div className="flex justify-between gap-4">
                  <span>{c.weekdays}</span>
                  <span className="font-medium text-[#0a1020] font-mono-num">
                    08:00 – 19:00
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>{c.sunday}</span>
                  <span className="font-medium text-[#0a1020]">
                    {c.sundayOff}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#d8dfe9] text-[#2347e8] font-medium">
                  {clinic.emergencyHours}
                </div>
              </div>
            </div>

            {/* Direct Contact */}
            <div className="bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-7 space-y-4">
              <Phone className="w-5 h-5 text-[#2347e8]" />
              <h2 className="font-display text-xl font-semibold text-[#0a1020]">
                {c.contactTitle}
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-[#566174]">{c.phoneLabel}</div>
                    <a
                      href={clinic.phoneHref}
                      className="text-base font-semibold text-[#0a1020] hover:text-[#2347e8] font-mono-num"
                    >
                      {clinic.phoneDisplay}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#f4f7fb] hover:bg-[#e6ebff] border border-[#d8dfe9] text-xs font-medium text-[#566174] inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    {copiedPhone ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2347e8]" />
                        <span className="text-[#2347e8]">{c.copiedBtn}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{c.copyBtn}</span>
                      </>
                    )}
                  </button>
                </div>
                <div>
                  <div className="text-xs text-[#566174]">
                    {c.whatsappLabel}
                  </div>
                  <a
                    href={clinic.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-base font-semibold text-[#2347e8] hover:text-[#1734c2]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{c.openChat}</span>
                  </a>
                </div>
                <div>
                  <div className="text-xs text-[#566174]">{c.emailLabel}</div>
                  <a
                    href={`mailto:${clinic.email}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0a1020] hover:text-[#2347e8]"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{clinic.email}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Address & Directions */}
            <div className="bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-7 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <MapPin className="w-5 h-5 text-[#2347e8]" />
                <h2 className="font-display text-xl font-semibold text-[#0a1020]">
                  {c.directionsTitle}
                </h2>
                <p className="text-sm text-[#566174] leading-relaxed">
                  {clinic.addressFull}
                  <br />
                  {c.directionsNote}
                </p>
              </div>
              <a
                href={`https://2gis.kg/bishkek/search/${encodeURIComponent(
                  clinic.address
                )}`}
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#f4f7fb] hover:bg-[#e6ebff] border border-[#d8dfe9] text-sm font-semibold text-[#0a1020] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>{c.route2gis}</span>
                <ExternalLink className="w-4 h-4 text-[#2347e8]" />
              </a>
            </div>
          </div>

          <BishkekMapCard lang={lang} />
        </div>
      </section>

      <BookingSection compact lang={lang} />
    </div>
  );
};
