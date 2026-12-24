import { mountPanel } from './useSmoothScroll.js';
import { LandingSurface } from './components/LandingTheme.jsx';
import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import HeroGrid from './components/HeroGrid.jsx';
import Hero from './components/Hero.jsx';
import Work from './components/Work.jsx';
import About from './components/About.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Dock from './components/Dock.jsx';
import useRoute from './useRoute.js';


const Lab = lazy(() => import('./components/Lab.jsx'));
const Resume = lazy(() => import('./components/Resume.jsx'));
const CaseStudyPage = lazy(() => import('./case-study/CaseStudyPage.jsx'));
const CrunchyrollCase = lazy(() => import('./case-study/crunchyroll/CrunchyrollCase.jsx'));
const SecurelancerCase = lazy(() => import('./case-study/securelancer/SecurelancerCase.jsx'));
const TimbraCase = lazy(() => import('./case-study/timbra/TimbraCase.jsx'));
const EpicGainsCase = lazy(() => import('./case-study/epic-gains/EpicGainsCase.jsx'));

function Home() {
  const [panel] = useState(() => matchMedia('(pointer: coarse), (hover: none) and (width < 768px)').matches);
  const scrollRef = useRef(null);
  useLayoutEffect(() => mountPanel(scrollRef.current), []);
  // Pause CSS animations in sections that are off screen.
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.toggleAttribute('data-offscreen', !e.isIntersecting);
    }, { rootMargin: '100px' });
    document.querySelectorAll('.landing-hero, #about').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const content = (
    <>
      <LandingSurface>
        <HeroGrid />
        <Hero scrollRef={panel ? scrollRef : undefined} />
        <div className="relative rounded-b-[20px]">
          <Work className="pt-16 md:pt-12 !pb-24 md:!pb-32" />
          <About />
        </div>
      </LandingSurface>
      <Footer />
    </>
  );
  if (!panel) return content;
  return (
    <div className="landing-window">
      <div id="landing-scroll" ref={scrollRef} role="region" aria-label="Portfolio" tabIndex={0}>
        <div className="landing-content">{content}</div>
      </div>
    </div>
  );
}

// A page that fails to load (e.g. a file changed by a new build) would otherwise
// unmount the whole app. Reload once; if it still fails, say so.
class PageBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) {
    console.error(error);
    try {
      const key = 'page-reload:' + location.pathname;
      if (Date.now() - Number(sessionStorage.getItem(key)) < 30000) return;
      sessionStorage.setItem(key, String(Date.now()));
      location.reload();
    } catch { /* storage blocked: keep the message below */ }
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <p style={{ padding: '40vh 24px', textAlign: 'center' }}>
        This page didn’t load. <a href={location.pathname} onClick={(e) => { e.preventDefault(); location.reload(); }}>Try again</a>
      </p>
    );
  }
}

const PAGES = {
  '/': Home,
  '/lab': () => <Lab />,
  '/resume': () => <Resume />,
  '/work/crunchyroll': () => (
    <CaseStudyPage blueprint>
      <CrunchyrollCase />
    </CaseStudyPage>
  ),
  '/work/securelancer': () => (
    <CaseStudyPage blueprint>
      <SecurelancerCase />
    </CaseStudyPage>
  ),
  '/work/timbra': () => (
    <CaseStudyPage blueprint>
      <TimbraCase />
    </CaseStudyPage>
  ),
  '/work/epic-gains': () => (
    <CaseStudyPage blueprint>
      <EpicGainsCase />
    </CaseStudyPage>
  ),
};

export default function App() {
  const route = useRoute();
  const Page = PAGES[route] ?? PAGES['/'];

  return (
    <>

      {route !== '/lab' && <Header route={route} />}
      {/* Keyed by route: a new page mounts fresh and replays the Jotter
          entrance (no exit animation, same as the reference site). */}
      <main key={route}>
        <PageBoundary>
          <Suspense fallback={null}>
            <Page />
          </Suspense>
        </PageBoundary>
      </main>
      {route !== '/lab' && <Dock route={route} />}
    </>
  );
}