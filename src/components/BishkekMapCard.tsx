import React, { useState } from 'react';
import {
  MapPin,
  Navigation,
  ExternalLink,
  Car,
  Copy,
  Check,
} from 'lucide-react';
import { getClinicInfo } from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';

interface BishkekMapCardProps {
  lang?: Lang;
}

export const BishkekMapCard: React.FC<BishkekMapCardProps> = ({
  lang = 'ru',
}) => {
  const [selectedId, setSelectedId] = useState<string>('clinic');
  const [copied, setCopied] = useState(false);
  const clinic = getClinicInfo(lang);
  const m = UI_TEXT[lang].mapSection;

  const landmarks =
    lang === 'kg'
      ? [
          {
            id: 'clinic',
            label: 'Клиника',
            title: 'AK-TISH — Раззаков көч., 18',
            detail:
              'Раззаков көчөсү тараптан кирүү, 1-кабат · Бейтаптар үчүн акысыз унаа токтотуучу жай',
            walk: 'Сиз бул жердесиз',
          },
          {
            id: 'erkindik',
            label: 'Эркиндик б-ры',
            title: 'Эркиндик бульвары',
            detail:
              'Клиникадан чыгыш тарапта 180 метр аралыктагы тынч сейилдөө аллеясы',
            walk: 'Жөө 2 мүнөт',
          },
          {
            id: 'chuy',
            label: 'Чүй пр.',
            title: 'Чүй проспектиси / Ала-Тоо аянты',
            detail:
              'Чүй проспектисинен жана Киев көчөсүнөн ыңгайлуу кирүү, транспорт аялдамалары жакын',
            walk: 'Жөө 5 мүнөт',
          },
        ]
      : [
          {
            id: 'clinic',
            label: 'Клиника',
            title: 'AK-TISH — ул. Раззакова, 18',
            detail:
              'Вход со стороны ул. Раззакова, 1 этаж · Бесплатная парковка для пациентов',
            walk: 'Вы здесь',
          },
          {
            id: 'erkindik',
            label: 'б-р Эркиндик',
            title: 'Бульвар Эркиндик',
            detail:
              'Тихая прогулочная аллея в 180 метрах к востоку от клиники',
            walk: '2 мин пешком',
          },
          {
            id: 'chuy',
            label: 'пр. Чуй',
            title: 'Проспект Чуй / Площадь Ала-Тоо',
            detail:
              'Удобный заезд с пр. Чуй и ул. Киевской, остановки транспорта рядом',
            walk: '5 мин пешком',
          },
        ];

  const active =
    landmarks.find((l) => l.id === selectedId) || landmarks[0];

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(clinic.addressFull);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#d8dfe9] overflow-hidden">
      <div className="relative aspect-[16/10] sm:aspect-[21/9] w-full bg-[#edf1f6] overflow-hidden">
        <svg
          viewBox="0 0 800 360"
          className="w-full h-full object-cover"
          aria-label={m.mapAria}
        >
          <rect width="800" height="360" fill="#edf1f6" />
          <rect x="40" y="30" width="170" height="110" rx="8" fill="#ffffff" />
          <rect x="240" y="30" width="180" height="110" rx="8" fill="#ffffff" />
          <rect x="455" y="30" width="150" height="110" rx="8" fill="#ffffff" />
          <rect x="640" y="30" width="130" height="110" rx="8" fill="#ffffff" />

          <rect x="40" y="175" width="170" height="145" rx="8" fill="#ffffff" />
          <rect x="240" y="175" width="180" height="145" rx="8" fill="#ffffff" />
          <rect x="455" y="175" width="150" height="145" rx="8" fill="#ffffff" />
          <rect x="640" y="175" width="130" height="145" rx="8" fill="#ffffff" />

          <rect
            x="426"
            y="16"
            width="24"
            height="328"
            rx="12"
            fill="#d9ebd8"
          />
          <line
            x1="438"
            y1="24"
            x2="438"
            y2="336"
            stroke="#98c49a"
            strokeWidth="2"
            strokeDasharray="6 6"
          />

          <line
            x1="0"
            y1="158"
            x2="800"
            y2="158"
            stroke="#d8dfe9"
            strokeWidth="14"
          />
          <line
            x1="225"
            y1="0"
            x2="225"
            y2="360"
            stroke="#d8dfe9"
            strokeWidth="14"
          />
          <line
            x1="622"
            y1="0"
            x2="622"
            y2="360"
            stroke="#d8dfe9"
            strokeWidth="10"
          />
          <line
            x1="0"
            y1="22"
            x2="800"
            y2="22"
            stroke="#d8dfe9"
            strokeWidth="12"
          />

          <text
            x="65"
            y="162"
            fill="#566174"
            fontSize="11"
            fontWeight="600"
            fontFamily="Manrope, sans-serif"
          >
            {lang === 'kg'
              ? 'Бөкөнбаев көч. / Киев көч.'
              : 'ул. Боконбаева / ул. Киевская'}
          </text>
          <text
            x="55"
            y="26"
            fill="#566174"
            fontSize="11"
            fontWeight="600"
            fontFamily="Manrope, sans-serif"
          >
            {lang === 'kg' ? 'Чүй проспектиси' : 'проспект Чуй'}
          </text>
          <text
            x="212"
            y="290"
            fill="#566174"
            fontSize="11"
            fontWeight="600"
            fontFamily="Manrope, sans-serif"
            transform="rotate(-90 212 290)"
          >
            {lang === 'kg' ? 'Раззаков көч.' : 'ул. Раззакова'}
          </text>
          <text
            x="442"
            y="290"
            fill="#2d6a3e"
            fontSize="11"
            fontWeight="600"
            fontFamily="Manrope, sans-serif"
            transform="rotate(-90 442 290)"
          >
            {lang === 'kg' ? 'Эркиндик бульвары' : 'бульвар Эркиндик'}
          </text>

          <path
            d="M 438 158 L 225 158 L 225 215"
            fill="none"
            stroke="#2347e8"
            strokeWidth="2.5"
            strokeDasharray="5 5"
          />
          <path
            d="M 330 22 L 225 22 L 225 215"
            fill="none"
            stroke={selectedId === 'chuy' ? '#2347e8' : '#bcd6fa'}
            strokeWidth={selectedId === 'chuy' ? '2.5' : '1.5'}
            strokeDasharray="5 5"
          />

          <g onClick={() => setSelectedId('chuy')} className="cursor-pointer">
            {selectedId === 'chuy' && (
              <circle cx="330" cy="22" r="20" fill="#2347e8" fillOpacity="0.16" />
            )}
            <circle
              cx="330"
              cy="22"
              r={selectedId === 'chuy' ? 11 : 8}
              fill={selectedId === 'chuy' ? '#2347e8' : '#0a1020'}
              stroke="#ffffff"
              strokeWidth="2.5"
            />
          </g>

          <g
            onClick={() => setSelectedId('erkindik')}
            className="cursor-pointer"
          >
            {selectedId === 'erkindik' && (
              <circle cx="438" cy="158" r="20" fill="#2347e8" fillOpacity="0.16" />
            )}
            <circle
              cx="438"
              cy="158"
              r={selectedId === 'erkindik' ? 11 : 8}
              fill={selectedId === 'erkindik' ? '#2347e8' : '#0a1020'}
              stroke="#ffffff"
              strokeWidth="2.5"
            />
          </g>

          <g onClick={() => setSelectedId('clinic')} className="cursor-pointer">
            <circle cx="225" cy="215" r="24" fill="#2347e8" fillOpacity="0.15" />
            <circle
              cx="225"
              cy="215"
              r="11"
              fill="#2347e8"
              stroke="#ffffff"
              strokeWidth="3"
            />
            <rect
              x="244"
              y="198"
              width="124"
              height="34"
              rx="8"
              fill="#0a1020"
            />
            <text
              x="256"
              y="219"
              fill="#ffffff"
              fontSize="12"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {lang === 'kg' ? 'AK-TISH · 18-үй' : 'AK-TISH · д. 18'}
            </text>
          </g>
        </svg>

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {landmarks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                selectedId === item.id
                  ? 'bg-[#0a1020] text-white'
                  : 'bg-white/95 text-[#0a1020] border border-[#d8dfe9] hover:bg-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-t border-[#d8dfe9]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#2347e8] font-medium">
            <MapPin className="w-3.5 h-3.5" />
            <span>{active.walk}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#566174]">
              <Car className="w-3.5 h-3.5" />{' '}
              {lang === 'kg' ? 'Кире бериште парковка' : 'Парковка у входа'}
            </span>
          </div>
          <div className="font-display text-base sm:text-lg font-semibold text-[#0a1020]">
            {active.title}
          </div>
          <p className="text-xs sm:text-sm text-[#566174]">{active.detail}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyAddress}
            className="min-h-[44px] px-4 py-2.5 rounded-full bg-white hover:bg-[#f4f7fb] border border-[#d8dfe9] text-xs sm:text-sm font-medium text-[#0a1020] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#2347e8]" />
                <span className="text-[#2347e8]">{m.copiedAddress}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#566174]" />
                <span>{m.copyAddress}</span>
              </>
            )}
          </button>

          <a
            href={`https://2gis.kg/bishkek/search/${encodeURIComponent(
              clinic.address
            )}`}
            target="_blank"
            rel="noreferrer"
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#f4f7fb] hover:bg-[#e6ebff] border border-[#d8dfe9] text-xs sm:text-sm font-semibold text-[#0a1020] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Navigation className="w-4 h-4 text-[#2347e8]" />
            <span>{m.open2gis}</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#566174]" />
          </a>
        </div>
      </div>
    </div>
  );
};
