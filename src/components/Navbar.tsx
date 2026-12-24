import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { getClinicInfo } from '../data/clinicData';
import { UI_TEXT, type Lang } from '../data/translations';

export type AppRoute =
  | { page: 'home'; hash?: string }
  | { page: 'about' }
  | { page: 'treatments' }
  | { page: 'treatment-detail'; slug: string }
  | { page: 'contact' }
  | { page: 'privacy' }
  | { page: 'terms' };

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  lang: Lang;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  lang,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = UI_TEXT[lang].nav;
  const clinic = getClinicInfo(lang);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleLink = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  const navItems: { label: string; route: AppRoute; active: boolean }[] = [
    {
      label: t.about,
      route: { page: 'about' },
      active: currentRoute.page === 'about',
    },
    {
      label: t.treatments,
      route: { page: 'treatments' },
      active:
        currentRoute.page === 'treatments' ||
        currentRoute.page === 'treatment-detail',
    },
    {
      label: t.technology,
      route: { page: 'home', hash: 'technology' },
      active:
        currentRoute.page === 'home' && currentRoute.hash === 'technology',
    },
    {
      label: t.results,
      route: { page: 'home', hash: 'results' },
      active: currentRoute.page === 'home' && currentRoute.hash === 'results',
    },
    {
      label: t.contact,
      route: { page: 'contact' },
      active: currentRoute.page === 'contact',
    },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-colors border-b ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-[#d8dfe9]'
          : 'bg-[#f4f7fb]/95 backdrop-blur-md border-[#d8dfe9]/80'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLink({ page: 'home' })}
          className="font-display text-lg font-bold tracking-tight text-[#0a1020] hover:text-[#2347e8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2347e8] rounded"
        >
          {clinic.brand}
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#566174]"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLink(item.route)}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2347e8] rounded-sm ${
                item.active
                  ? 'text-[#0a1020] border-[#2347e8]'
                  : 'border-transparent hover:text-[#0a1020] hover:border-[#d8dfe9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink({ page: 'home', hash: 'book' })}
            className="hidden md:inline-flex items-center justify-center min-h-[40px] px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2347e8] hover:bg-[#1734c2] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2347e8]"
          >
            {t.book}
          </button>

          <button
            type="button"
            aria-label={t.menuLabel}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#0a1020] hover:bg-[#edf1f6] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#d8dfe9] px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLink(item.route)}
              className={`w-full text-left px-3 py-3 rounded-xl text-base font-medium transition-colors cursor-pointer ${
                item.active
                  ? 'bg-[#e6ebff] text-[#2347e8]'
                  : 'text-[#0a1020] hover:bg-[#f4f7fb]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3 border-t border-[#d8dfe9] flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleLink({ page: 'home', hash: 'book' })}
              className="w-full min-h-[44px] py-2.5 px-4 text-sm font-semibold text-white bg-[#2347e8] hover:bg-[#1734c2] rounded-full transition-colors cursor-pointer"
            >
              {t.book}
            </button>
            <a
              href={clinic.phoneHref}
              className="w-full min-h-[44px] flex items-center justify-center text-sm font-medium text-[#566174] hover:text-[#0a1020] font-mono-num"
            >
              {clinic.phoneDisplay}
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
