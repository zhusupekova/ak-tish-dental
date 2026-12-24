import { useState, useEffect } from 'react';
import { Navbar, type AppRoute } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileStickyBar } from './components/MobileStickyBar';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { TreatmentsPage } from './pages/TreatmentsPage';
import { TreatmentDetailPage } from './pages/TreatmentDetailPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { getTreatments } from './data/clinicData';
import { UI_TEXT, type Lang } from './data/translations';

const LANG_STORAGE_KEY = 'aktish_kg_lang';

const pages = import.meta.env.MODE === 'pages';

function parseRouteFromLocation(): AppRoute {
  const hash = window.location.hash.slice(1);
  const rawPath = pages ? (hash.startsWith('/') ? hash : '/') : window.location.pathname;
  const path = rawPath.replace(/\/+$/, '') || '/';
  if (path === '/about') return { page: 'about' };
  if (path === '/treatments') return { page: 'treatments' };
  if (path.startsWith('/treatments/')) {
    const slug = path.replace('/treatments/', '');
    return { page: 'treatment-detail', slug };
  }
  if (path === '/contact') return { page: 'contact' };
  if (path === '/privacy') return { page: 'privacy' };
  if (path === '/terms') return { page: 'terms' };
  return { page: 'home', hash: hash.startsWith('/') ? undefined : hash || undefined };
}

function routeToUrl(route: AppRoute): string {
  switch (route.page) {
    case 'about':
      return '/about';
    case 'treatments':
      return '/treatments';
    case 'treatment-detail':
      return `/treatments/${route.slug}`;
    case 'contact':
      return '/contact';
    case 'privacy':
      return '/privacy';
    case 'terms':
      return '/terms';
    case 'home':
    default:
      return route.hash ? `/#${route.hash}` : '/';
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRouteFromLocation()
  );
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'kg' ? 'kg' : 'ru';
    } catch {
      return 'ru';
    }
  });
  const [bookingPrefill, setBookingPrefill] = useState<{
    treatment: string;
    doctor: string;
    note: string;
    nonce: number;
  }>({
    treatment: '',
    doctor: '',
    note: '',
    nonce: 0,
  });

  useEffect(() => {
    document.documentElement.lang = lang === 'kg' ? 'ky' : 'ru';
    const titles = UI_TEXT[lang].pageTitles;
    if (route.page === 'treatment-detail') {
      const found = getTreatments(lang).find((t) => t.slug === route.slug);
      document.title = found
        ? `${found.title} — AK-TISH Бишкек`
        : titles.detail;
    } else {
      document.title = titles[route.page] || titles.home;
    }
  }, [lang, route]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const id = route.page === 'home' ? route.hash : undefined;
    const frame = requestAnimationFrame(() => {
      const target = id && document.getElementById(id);
      if (target) target.scrollIntoView({block: 'start'});
      else window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [route]);

  const handleChangeLang = (next: Lang) => {
    setLang(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage error
    }
  };

  const handleNavigate = (next: AppRoute) => {
    const url = pages
      ? import.meta.env.BASE_URL + (next.page === 'home' ? (next.hash ? '#' + next.hash : '') : '#' + routeToUrl(next))
      : routeToUrl(next);
    if (window.location.pathname + window.location.hash !== url) {
      window.history.pushState({}, '', url);
    }
    setRoute(next);
  };

  const handlePrefillBooking = (
    treatmentTitle: string,
    note: string,
    doctorName = ''
  ) => {
    setBookingPrefill((prev) => ({
      treatment: treatmentTitle,
      doctor: doctorName,
      note,
      nonce: prev.nonce + 1,
    }));
    handleNavigate({ page: 'home', hash: 'book' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-[#0a1020] pb-14 md:pb-0">
      <Navbar
        currentRoute={route}
        onNavigate={handleNavigate}
        lang={lang}
      />

      <main className="flex-1">
        {route.page === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            lang={lang}
            onChangeLang={handleChangeLang}
            prefillTreatment={bookingPrefill.treatment}
            prefillDoctor={bookingPrefill.doctor}
            prefillNote={bookingPrefill.note}
            prefillNonce={bookingPrefill.nonce}
            onPrefillBooking={handlePrefillBooking}
          />
        )}
        {route.page === 'about' && (
          <AboutPage
            onNavigate={handleNavigate}
            lang={lang}
            onChangeLang={handleChangeLang}
            onBookDoctor={(doctorName) =>
              handlePrefillBooking('', '', doctorName)
            }
          />
        )}
        {route.page === 'treatments' && (
          <TreatmentsPage
            onNavigate={handleNavigate}
            lang={lang}
            onChangeLang={handleChangeLang}
            onPrefillBooking={handlePrefillBooking}
          />
        )}
        {route.page === 'treatment-detail' && (
          <TreatmentDetailPage
            slug={route.slug}
            lang={lang}
            onChangeLang={handleChangeLang}
            onNavigate={handleNavigate}
            onPrefillBooking={handlePrefillBooking}
          />
        )}
        {route.page === 'contact' && (
          <ContactPage lang={lang} onChangeLang={handleChangeLang} />
        )}
        {route.page === 'privacy' && (
          <LegalPage type="privacy" lang={lang} onNavigate={handleNavigate} />
        )}
        {route.page === 'terms' && (
          <LegalPage type="terms" lang={lang} onNavigate={handleNavigate} />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        lang={lang}
        onChangeLang={handleChangeLang}
      />

      <MobileStickyBar
        onBookClick={() => handleNavigate({ page: 'home', hash: 'book' })}
        lang={lang}
      />
    </div>
  );
}
