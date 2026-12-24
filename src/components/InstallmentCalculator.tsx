import React, { useState, useEffect } from 'react';
import { Calculator, ArrowRight } from 'lucide-react';
import { getTreatments } from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';

interface CalcOption {
  slug: string;
  labelRu: string;
  labelKg: string;
  unitPrice: number;
  supportsUnits: boolean;
  unitLabelRu: string;
  unitLabelKg: string;
  maxUnits: number;
}

const CALC_OPTIONS: CalcOption[] = [
  {
    slug: 'dental-implants',
    labelRu: 'Имплантация зуба (под ключ)',
    labelKg: 'Тиш имплантациясы (толук)',
    unitPrice: 42000,
    supportsUnits: true,
    unitLabelRu: 'Количество имплантов',
    unitLabelKg: 'Имплант саны',
    maxUnits: 6,
  },
  {
    slug: 'clear-aligners',
    labelRu: 'Прозрачные элайнеры (курс)',
    labelKg: 'Тунук элайнерлер (курс)',
    unitPrice: 58000,
    supportsUnits: false,
    unitLabelRu: 'Курс',
    unitLabelKg: 'Курс',
    maxUnits: 1,
  },
  {
    slug: 'veneers',
    labelRu: 'Керамические виниры E.max',
    labelKg: 'E.max керамикалык винирлер',
    unitPrice: 19500,
    supportsUnits: true,
    unitLabelRu: 'Количество зубов',
    unitLabelKg: 'Тиш саны',
    maxUnits: 10,
  },
  {
    slug: 'emergency-care',
    labelRu: 'Коронка CEREC за 1 визит',
    labelKg: '1 визитте CEREC таажы',
    unitPrice: 16500,
    supportsUnits: true,
    unitLabelRu: 'Количество коронок',
    unitLabelKg: 'Таажы саны',
    maxUnits: 6,
  },
  {
    slug: 'teeth-whitening',
    labelRu: 'Клиническое отбеливание',
    labelKg: 'Коопсуз агартуу',
    unitPrice: 11500,
    supportsUnits: false,
    unitLabelRu: 'Курс',
    unitLabelKg: 'Курс',
    maxUnits: 1,
  },
];

const MONTHS_OPTIONS = [3, 6, 12] as const;
const DOWN_PAYMENT_PCTS = [0, 20, 30] as const;
const BANKS = ['MBank', 'DemirBank', 'Optima'] as const;

interface InstallmentCalculatorProps {
  onSelectPlan: (treatmentTitle: string, planSummary: string) => void;
  lang?: Lang;
  initialSlug?: string;
}

export const InstallmentCalculator: React.FC<InstallmentCalculatorProps> = ({
  onSelectPlan,
  lang = 'ru',
  initialSlug,
}) => {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialSlug && CALC_OPTIONS.some((o) => o.slug === initialSlug)
      ? initialSlug
      : 'dental-implants'
  );
  const [units, setUnits] = useState<number>(1);
  const [months, setMonths] = useState<3 | 6 | 12>(12);
  const [downPct, setDownPct] = useState<0 | 20 | 30>(0);
  const [bank, setBank] = useState<(typeof BANKS)[number]>('MBank');

  useEffect(() => {
    if (initialSlug && CALC_OPTIONS.some((o) => o.slug === initialSlug)) {
      setSelectedSlug(initialSlug);
      const opt = CALC_OPTIONS.find((o) => o.slug === initialSlug);
      if (opt && !opt.supportsUnits) setUnits(1);
    }
  }, [initialSlug]);

  const c = UI_TEXT[lang].calculator;
  const treatments = getTreatments(lang);
  const option =
    CALC_OPTIONS.find((o) => o.slug === selectedSlug) || CALC_OPTIONS[0];
  const optionLabel = lang === 'kg' ? option.labelKg : option.labelRu;
  const unitLabel = lang === 'kg' ? option.unitLabelKg : option.unitLabelRu;
  const effectiveUnits = option.supportsUnits ? units : 1;
  const totalKgs = option.unitPrice * effectiveUnits;
  const firstPayKgs = Math.round((totalKgs * downPct) / 100);
  const remainingKgs = totalKgs - firstPayKgs;
  const monthlyKgs = Math.round(remainingKgs / months);

  const formatSom = (val: number) =>
    `${val.toLocaleString('ru-RU')} ${c.somUnit}`;

  const handleApply = () => {
    const t = treatments.find((item) => item.slug === option.slug);
    const title = t ? t.title : optionLabel;
    const summary =
      lang === 'kg'
        ? option.supportsUnits
          ? `${bank} 0% (${months} ай, алдын ала ${downPct}%): ${optionLabel} (${effectiveUnits} даана), болжол менен ${formatSom(monthlyKgs)}/ай.`
          : `${bank} 0% (${months} ай, алдын ала ${downPct}%): ${optionLabel}, болжол менен ${formatSom(monthlyKgs)}/ай.`
        : option.supportsUnits
          ? `Рассрочка 0% через ${bank} на ${months} мес. (взнос ${downPct}%): ${optionLabel} (${effectiveUnits} шт.), ориентир ${formatSom(monthlyKgs)}/мес.`
          : `Рассрочка 0% через ${bank} на ${months} мес. (взнос ${downPct}%): ${optionLabel}, ориентир ${formatSom(monthlyKgs)}/мес.`;
    onSelectPlan(title, summary);
  };

  return (
    <div
      id="calculator"
      className="bg-white rounded-2xl border border-[#d8dfe9] p-6 sm:p-8 lg:p-10 scroll-mt-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#2347e8]">
              <Calculator className="w-4 h-4" />
              <span>{c.kicker}</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1020]">
              {c.title}
            </h3>
            <p className="text-sm sm:text-base text-[#566174]">{c.subtitle}</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#566174]">
                {c.directionLabel}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CALC_OPTIONS.map((opt) => {
                  const active = opt.slug === selectedSlug;
                  return (
                    <button
                      key={opt.slug}
                      type="button"
                      onClick={() => {
                        setSelectedSlug(opt.slug);
                        if (!opt.supportsUnits) setUnits(1);
                      }}
                      className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#e6ebff]/70 border-[#2347e8] text-[#0a1020]'
                          : 'bg-[#f4f7fb] border-[#d8dfe9] text-[#566174] hover:text-[#0a1020]'
                      }`}
                    >
                      {lang === 'kg' ? opt.labelKg : opt.labelRu}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              {option.supportsUnits ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#566174]">{unitLabel}</span>
                    <span className="font-mono-num font-semibold text-[#0a1020]">
                      {units} {c.unitSuffix}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={option.maxUnits}
                    value={units}
                    onChange={(e) => setUnits(Number(e.target.value))}
                    aria-label={unitLabel}
                    className="w-full accent-[#2347e8] cursor-pointer h-2 bg-[#edf1f6] rounded-lg"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="text-xs text-[#566174]">{c.formatLabel}</div>
                  <div className="text-sm font-medium text-[#0a1020] py-2">
                    {c.formatFull}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <span className="block text-xs text-[#566174]">
                  {c.monthsLabel}
                </span>
                <div className="flex items-center gap-1.5 p-1 bg-[#f4f7fb] border border-[#d8dfe9] rounded-xl">
                  {MONTHS_OPTIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMonths(m)}
                      className={`flex-1 min-h-[38px] text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer font-mono-num ${
                        months === m
                          ? 'bg-white text-[#0a1020] shadow-xs border border-[#d8dfe9]'
                          : 'text-[#566174] hover:text-[#0a1020]'
                      }`}
                    >
                      {m} {c.monthsUnit}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              <div className="space-y-2">
                <span className="block text-xs text-[#566174]">
                  {c.downPaymentLabel}
                </span>
                <div className="flex items-center gap-1.5 p-1 bg-[#f4f7fb] border border-[#d8dfe9] rounded-xl">
                  {DOWN_PAYMENT_PCTS.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDownPct(pct)}
                      className={`flex-1 min-h-[38px] text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer font-mono-num ${
                        downPct === pct
                          ? 'bg-white text-[#0a1020] shadow-xs border border-[#d8dfe9]'
                          : 'text-[#566174] hover:text-[#0a1020]'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs text-[#566174]">
                  {c.bankLabel}
                </span>
                <div className="flex items-center gap-1.5 p-1 bg-[#f4f7fb] border border-[#d8dfe9] rounded-xl">
                  {BANKS.map((bankName) => (
                    <button
                      key={bankName}
                      type="button"
                      onClick={() => setBank(bankName)}
                      className={`flex-1 min-h-[38px] text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        bank === bankName
                          ? 'bg-white text-[#0a1020] shadow-xs border border-[#d8dfe9]'
                          : 'text-[#566174] hover:text-[#0a1020]'
                      }`}
                    >
                      {bankName}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Output Card */}
        <div className="lg:col-span-5 bg-[#f4f7fb] rounded-2xl border border-[#d8dfe9] p-6 sm:p-7 space-y-6">
          <div className="space-y-1">
            <div className="text-xs text-[#566174]">
              {c.monthlyLabel} · {bank}
            </div>
            <div className="font-display text-3xl sm:text-4xl font-semibold text-[#0a1020] font-mono-num">
              {formatSom(monthlyKgs)}
              <span className="text-base font-normal text-[#566174]">
                {' '}
                {c.perMonth}
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#d8dfe9] border-t border-b border-[#d8dfe9] text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#566174]">{c.basePriceLabel}</span>
              <span className="font-semibold text-[#0a1020] font-mono-num">
                {formatSom(totalKgs)}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#566174]">{c.firstPayLabel}</span>
              <span className="font-semibold text-[#0a1020] font-mono-num">
                {formatSom(firstPayKgs)}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#566174]">{c.overpaymentLabel}</span>
              <span className="font-semibold text-[#2347e8] font-mono-num">
                {c.overpaymentValue}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApply}
            className="w-full min-h-[48px] px-6 py-3 text-sm font-semibold text-white bg-[#2347e8] hover:bg-[#1734c2] rounded-full transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{c.applyBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
