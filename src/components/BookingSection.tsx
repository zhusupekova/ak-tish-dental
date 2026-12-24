import React, { useState, useEffect } from 'react';
import {
  Check, MessageCircle,
  Phone,
  Mail,
  Clock,
  MapPin,
  Trash2,
  Copy,
  X,
} from 'lucide-react';
import {
  getClinicInfo,
  getTreatments,
  getTeamMembers,
} from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';

interface BookingRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  date: string;
  timeSlot: string;
  doctor: string;
  treatment: string;
  notes: string;
  createdAt: string;
}

interface BookingSectionProps {
  defaultTreatment?: string;
  defaultDoctor?: string;
  prefillNote?: string;
  prefillNonce?: number;
  compact?: boolean;
  lang?: Lang;
}

const STORAGE_KEY = 'aktish_kg_bookings';
const TIME_SLOTS = ['09:00', '11:30', '14:00', '16:30', '18:00'] as const;

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getNextOpenDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  if (d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  return toIsoDate(d);
}

function isSundayIso(iso: string): boolean {
  if (!iso) return false;
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3) return false;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.getDay() === 0;
}

function formatKgPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  let local = digits;
  if (local.startsWith('996')) {
    local = local.slice(3);
  } else if (local.startsWith('0')) {
    local = local.slice(1);
  }
  local = local.slice(0, 9);
  let formatted = '+996';
  if (local.length > 0) formatted += ' ' + local.slice(0, 3);
  if (local.length > 3) formatted += ' ' + local.slice(3, 5);
  if (local.length > 5) formatted += ' ' + local.slice(5, 7);
  if (local.length > 7) formatted += ' ' + local.slice(7, 9);
  return formatted;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  defaultTreatment = '',
  defaultDoctor = '',
  prefillNote = '',
  prefillNonce = 0,
  compact = false,
  lang = 'ru',
}) => {
  const b = UI_TEXT[lang].booking;
  const clinic = getClinicInfo(lang);
  const treatments = getTreatments(lang);
  const team = getTeamMembers(lang);

  const todayIso = toIsoDate(new Date());
  const quickToday = getNextOpenDate(0);
  const quickTomorrow = getNextOpenDate(1);
  const quickNext = getNextOpenDate(2);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState<string>('11:30');
  const [doctor, setDoctor] = useState<string>(defaultDoctor);
  const [treatment, setTreatment] = useState(defaultTreatment);
  const [notes, setNotes] = useState(prefillNote);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [savedList, setSavedList] = useState<BookingRecord[]>(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BookingRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [submittedBooking, setSubmittedBooking] = useState<BookingRecord | null>(
    null
  );

  useEffect(() => {
    if (prefillNonce > 0) {
      if (defaultTreatment) setTreatment(defaultTreatment);
      if (defaultDoctor !== undefined) setDoctor(defaultDoctor);
      if (prefillNote) setNotes(prefillNote);
      setSubmittedBooking(null);
      setError('');
    }
  }, [prefillNonce, defaultTreatment, defaultDoctor, prefillNote]);

  const handlePhoneChange = (val: string) => {
    if (val.replace(/\D/g, '').length === 0) {
      setPhone('');
      return;
    }
    setPhone(formatKgPhone(val));
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(clinic.phoneDisplay);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      // Ignore clipboard fallback
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      setError(
        lang === 'kg'
          ? 'Сураныч, аты-жөнүңүздү жазыңыз.'
          : 'Пожалуйста, укажите ваше имя.'
      );
      return;
    }

    const digits = cleanPhone.replace(/\D/g, '');
    if (digits.length < 9) {
      setError(
        lang === 'kg'
          ? 'Туура телефон номерин киргизиңиз (+996000000000).'
          : 'Введите корректный номер телефона (например, +996000000000).'
      );
      return;
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(
        lang === 'kg'
          ? 'Электрондук почтанын форматын текшериңиз.'
          : 'Пожалуйста, проверьте формат электронной почты.'
      );
      return;
    }

    if (date && date < todayIso) {
      setError(lang === 'kg' ? 'Өтүп кеткен күндү тандоого болбойт.' : 'Выберите сегодняшнюю или будущую дату.');
      return;
    }
    if (isSundayIso(date)) {
      setError(b.sundayWarning);
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      const record: BookingRecord = {
        id: `AT-${Date.now().toString().slice(-5)}`,
        fullName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        date: date || b.nearestDay,
        timeSlot,
        doctor: doctor || b.anyDoctor,
        treatment: treatment || b.freeChatOption,
        notes: notes.trim(),
        createdAt: new Date().toLocaleDateString('ru-RU'),
      };
      const nextList = [...savedList.slice(-4), record];
      setSavedList(nextList);
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage quota errors
      }
      setSubmitting(false);
      setSubmittedBooking(record);
      requestAnimationFrame(() => document.getElementById('booking-result')?.focus());
    }, 240);
  };

  const handleClearHistory = () => {
    setSavedList([]);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleRemoveSaved = (id: string) => {
    const nextList = savedList.filter((item) => item.id !== id);
    setSavedList(nextList);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section
      id="book"
      className={`${
        compact ? 'py-14 sm:py-20' : 'py-20 sm:py-28'
      } bg-[#edf1f6] border-t border-[#d8dfe9] scroll-mt-16`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-4">
              <p className="text-sm font-medium text-[#2347e8]">{b.kicker}</p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0a1020] leading-[1.08] [text-wrap:balance]">
                {b.title}
              </h2>
              <p className="text-base sm:text-lg text-[#566174] leading-relaxed max-w-md">
                {b.subtitle}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#d8dfe9] p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#2347e8] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-[#566174]">
                      {b.phoneLabelShort}
                    </div>
                    <a
                      href={clinic.phoneHref}
                      className="text-base font-semibold text-[#0a1020] hover:text-[#2347e8] transition-colors font-mono-num"
                    >
                      {clinic.phoneDisplay}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="min-h-[34px] px-3 py-1 rounded-lg bg-[#f4f7fb] hover:bg-[#e6ebff] border border-[#d8dfe9] text-xs font-medium text-[#566174] hover:text-[#0a1020] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  {copiedPhone ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#2347e8]" />
                      <span className="text-[#2347e8]">{b.copiedPhone}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{b.copyPhone}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-start gap-3.5">
                <MessageCircle className="w-5 h-5 text-[#2347e8] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-[#566174]">WhatsApp</div>
                  <a
                    href={clinic.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="text-base font-semibold text-[#0a1020] hover:text-[#2347e8] transition-colors"
                  >
                    {b.whatsappCta}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#2347e8] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-[#566174]">Email</div>
                  <a
                    href={`mailto:${clinic.email}`}
                    className="text-base font-medium text-[#0a1020] hover:text-[#2347e8] transition-colors"
                  >
                    {clinic.email}
                  </a>
                </div>
              </div>

              <div className="pt-4 border-t border-[#d8dfe9] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#566174]">
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#2347e8] mt-0.5 shrink-0" />
                  <span>{clinic.hours}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#2347e8] mt-0.5 shrink-0" />
                  <span>
                    {clinic.address}, {clinic.city}
                  </span>
                </div>
              </div>
            </div>

            {savedList.length > 0 && !submittedBooking && (
              <div className="bg-white rounded-2xl border border-[#d8dfe9] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0a1020]">
                    {b.savedHistoryTitle}
                  </span>
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="inline-flex items-center gap-1 text-xs text-[#566174] hover:text-[#0a1020] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{b.clearHistoryBtn}</span>
                  </button>
                </div>
                <div className="divide-y divide-[#d8dfe9]">
                  {savedList
                    .slice()
                    .reverse()
                    .slice(0, 3)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0a1020] truncate">
                            {item.treatment}
                          </div>
                          <div className="text-[#566174] font-mono-num">
                            {item.id} · {item.date} · {item.timeSlot}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleRemoveSaved(item.id)}
                            aria-label={b.removeItemLabel}
                            className="w-7 h-7 rounded-md hover:bg-[#f4f7fb] text-[#566174] hover:text-[#0a1020] inline-flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Right column: Interactive Booking Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-8 lg:p-10">
              {submittedBooking ? (
                <div id="booking-result" tabIndex={-1} role="status" className="space-y-6 py-4 scroll-mt-24 [overflow-wrap:anywhere]">
                  <div className="w-12 h-12 rounded-full bg-[#e6ebff] text-[#2347e8] flex items-center justify-center">
                    <Check className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs font-mono-num text-[#2347e8]">
                      {b.acceptedPrefix} {submittedBooking.id} {b.acceptedSuffix}
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020]">
                      {b.thankYou}, {submittedBooking.fullName}!
                    </h3>
                    <p className="text-base text-[#566174] leading-relaxed">
                      {b.coordinatorNote}{' '}
                      <span className="font-semibold text-[#0a1020] font-mono-num">
                        {submittedBooking.phone}
                      </span>
                      .
                    </p>
                  </div>

                  <div className="bg-[#f4f7fb] rounded-xl border border-[#d8dfe9] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-xs text-[#566174]">
                        {b.summaryService}
                      </div>
                      <div className="font-semibold text-[#0a1020] mt-0.5">
                        {submittedBooking.treatment}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#566174]">
                        {b.summaryDoctor}
                      </div>
                      <div className="font-semibold text-[#0a1020] mt-0.5">
                        {submittedBooking.doctor}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <div className="text-xs text-[#566174]">
                        {b.summaryDateTime}
                      </div>
                      <div className="font-semibold text-[#0a1020] mt-0.5 font-mono-num">
                        {submittedBooking.date} · {submittedBooking.timeSlot}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">

                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedBooking(null);
                        setNotes('');
                      }}
                      className="min-h-[46px] px-6 py-2.5 text-sm font-semibold text-[#0a1020] bg-[#f4f7fb] hover:bg-[#edf1f6] border border-[#d8dfe9] rounded-full transition-colors cursor-pointer"
                    >
                      {b.newBookingBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5" autoComplete="off">
                  <p className="rounded-xl bg-[#edf1ff] px-4 py-3 text-sm leading-relaxed text-[#19378b]">
                    {lang === 'kg'
                      ? 'Бул демо форма. Ойдон чыгарылган маалыматтарды киргизиңиз. Клиникага эч нерсе жөнөтүлбөйт.'
                      : 'Демозапись. Используйте вымышленные данные. Заявка останется в этой вкладке и не уйдёт в клинику.'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-name"
                        className="block text-sm font-medium text-[#0a1020]"
                      >
                        {b.nameLabel} <span className="text-[#2347e8]">*</span>
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={b.namePlaceholder}
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#f4f7fb] border border-[#d8dfe9] text-sm text-[#0a1020] placeholder:text-[#566174]/60 focus:outline-none focus:border-[#2347e8] focus:bg-white transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-phone"
                        className="block text-sm font-medium text-[#0a1020]"
                      >
                        {b.phoneLabel} <span className="text-[#2347e8]">*</span>
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        placeholder="+996000000000"
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#f4f7fb] border border-[#d8dfe9] text-sm text-[#0a1020] placeholder:text-[#566174]/60 focus:outline-none focus:border-[#2347e8] focus:bg-white transition-colors font-mono-num"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label
                        htmlFor="booking-date"
                        className="block text-sm font-medium text-[#0a1020]"
                      >
                        {b.dateLabel}
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: b.quickToday, iso: quickToday },
                          { label: b.quickTomorrow, iso: quickTomorrow },
                          { label: b.quickNextOpen, iso: quickNext },
                        ].map((chip) => (
                          <button
                            key={chip.iso}
                            type="button"
                            onClick={() => setDate(chip.iso)}
                            className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              date === chip.iso
                                ? 'bg-[#0a1020] border-[#0a1020] text-white'
                                : 'bg-[#f4f7fb] border-[#d8dfe9] text-[#566174] hover:text-[#0a1020]'
                            }`}
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                      <input
                        id="booking-date"
                        type="date"
                        min={todayIso}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#f4f7fb] border border-[#d8dfe9] text-sm text-[#0a1020] focus:outline-none focus:border-[#2347e8] focus:bg-white transition-colors"
                      />
                      {isSundayIso(date) && (
                        <p className="text-xs text-amber-700 font-medium">
                          {b.sundayWarning}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-sm font-medium text-[#0a1020]">
                        {b.slotLabel}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {TIME_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTimeSlot(slot)}
                            className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-medium font-mono-num transition-colors cursor-pointer ${
                              timeSlot === slot
                                ? 'bg-[#2347e8] border-[#2347e8] text-white'
                                : 'bg-[#f4f7fb] border-[#d8dfe9] text-[#566174] hover:text-[#0a1020]'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-treatment"
                        className="block text-sm font-medium text-[#0a1020]"
                      >
                        {b.treatmentLabel}
                      </label>
                      <select
                        id="booking-treatment"
                        value={treatment}
                        onChange={(e) => setTreatment(e.target.value)}
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#f4f7fb] border border-[#d8dfe9] text-sm text-[#0a1020] focus:outline-none focus:border-[#2347e8] focus:bg-white transition-colors"
                      >
                        <option value="">{b.chooseTreatment}</option>
                        <option value={b.freeChatOption}>
                          {b.freeChatOption}
                        </option>
                        {treatments.map((t) => (
                          <option key={t.slug} value={t.title}>
                            {t.title} ({t.startingPrice})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-doctor"
                        className="block text-sm font-medium text-[#0a1020]"
                      >
                        {b.doctorLabel}
                      </label>
                      <select
                        id="booking-doctor"
                        value={doctor}
                        onChange={(e) => setDoctor(e.target.value)}
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#f4f7fb] border border-[#d8dfe9] text-sm text-[#0a1020] focus:outline-none focus:border-[#2347e8] focus:bg-white transition-colors"
                      >
                        <option value="">{b.anyDoctor}</option>
                        {team.map((m) => (
                          <option key={m.name} value={m.name}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-email"
                      className="block text-sm font-medium text-[#0a1020]"
                    >
                      {b.emailLabel}
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.kg"
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#f4f7fb] border border-[#d8dfe9] text-sm text-[#0a1020] placeholder:text-[#566174]/60 focus:outline-none focus:border-[#2347e8] focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-notes"
                      className="block text-sm font-medium text-[#0a1020]"
                    >
                      {b.notesLabel}
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={b.notesPlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-[#f4f7fb] border border-[#d8dfe9] text-sm text-[#0a1020] placeholder:text-[#566174]/60 focus:outline-none focus:border-[#2347e8] focus:bg-white transition-colors resize-none"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto min-h-[48px] px-8 py-3 text-sm font-semibold text-white bg-[#2347e8] hover:bg-[#1734c2] disabled:opacity-60 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {submitting ? b.submitting : b.submit}
                    </button>
                    <p className="text-xs text-[#566174]">{b.noPrepay}</p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
