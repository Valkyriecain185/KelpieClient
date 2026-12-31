import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Intro } from './components/Intro';
import { notFound, pages } from './routes';

export function App() {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const firstPage = useRef(true);
  const [intro, setIntro] = useState<'waiting' | 'playing' | 'done'>('waiting');

  // Whether to play is only known in the browser, so the prerendered page starts out undecided
  useClientLayoutEffect(() => {
    setIntro(document.documentElement.classList.contains('intro') ? 'playing' : 'done');
  }, []);

  useEffect(() => {
    document.title = (pages.find((page) => page.path === pathname) ?? notFound).title;
    if (firstPage.current) {
      firstPage.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      {intro !== 'done' && <Intro playing={intro === 'playing'} onEnd={() => setIntro('done')} />}
      <div className="page" inert={intro === 'playing'}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main" ref={main} tabIndex={-1}>
          <Routes>
            {[...pages, notFound].map((page) => (
              <Route key={page.path} path={page.path} element={page.element} />
            ))}
          </Routes>
        </main>
        <Footer />
      </div>
    </>
  );
}

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
