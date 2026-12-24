import React, { useState, useRef } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { IMAGES } from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';

interface BeforeAfterSliderProps {
  caseTitle: string;
  beforeFilter?: string;
  afterFilter?: string;
  lang?: Lang;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  caseTitle,
  beforeFilter = 'none',
  afterFilter = 'none',
  lang = 'ru',
}) => {
  const [position, setPosition] = useState(50);
  const [imgError, setImgError] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const txt = UI_TEXT[lang].resultsSection;

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(4, p - 6));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(96, p + 6));
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label={`${txt.before} / ${txt.after}: ${caseTitle}`}
        aria-valuemin={4}
        aria-valuemax={96}
        aria-valuenow={Math.round(position)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#e6ebff] border border-[#d8dfe9] select-none touch-none cursor-ew-resize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2347e8]"
      >
        {!imgError ? (
          <>
            <img
              src={IMAGES.smileAfter}
              alt={`${caseTitle} — ${txt.after}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              style={{ filter: afterFilter }}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />

            <div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <img
                src={IMAGES.smileBefore}
                alt={`${caseTitle} — ${txt.before}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                style={{ filter: beforeFilter }}
                className="w-full h-full object-cover"
              />
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#edf1f6] to-[#e6ebff] text-[#566174] text-sm p-6 text-center">
            {txt.fallbackPrefix} — {caseTitle}
          </div>
        )}

        <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-md bg-[#0a1020]/75 text-white text-xs font-medium pointer-events-none">
          {txt.before}
        </div>
        <div className="absolute top-3.5 right-3.5 px-3 py-1 rounded-md bg-[#2347e8]/90 text-white text-xs font-medium pointer-events-none">
          {txt.after}
        </div>

        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-sm pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-[#0a1020] shadow-md border border-[#d8dfe9] flex items-center justify-center">
            <MoveHorizontal className="w-4 h-4 text-[#2347e8]" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#566174]">
        <span>{txt.dragHint}</span>
        <div className="flex items-center gap-1.5">
          {[
            { label: txt.before, val: 92 },
            { label: '50 / 50', val: 50 },
            { label: txt.after, val: 8 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setPosition(preset.val)}
              className={`min-h-[30px] px-2.5 py-1 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                Math.abs(position - preset.val) < 6
                  ? 'bg-[#e6ebff] border-[#2347e8] text-[#2347e8]'
                  : 'bg-[#f4f7fb] border-[#d8dfe9] text-[#566174] hover:text-[#0a1020]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
