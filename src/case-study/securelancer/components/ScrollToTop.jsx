import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/** Floating "back to top" pill (same styling as the landing page footer), shown once Next Projects is reached. */
export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const section = document.getElementById('next-projects');
    if (!section) return;
    // Extend the top edge so the control stays available beyond this section.
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting || entry.boundingClientRect.top < 0);
    }, {rootMargin: '100% 0px 0px'});
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={() => (window.__lenis && !reduce ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }))}
          aria-label="Back to top"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="case-pill top-pill group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 inline-flex h-8 items-center justify-center gap-1.5 overflow-hidden rounded-[2px] px-3 font-body text-[13px] font-medium whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:right-8 md:bottom-8"
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full -skew-x-[18deg] will-change-transform bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[320%] group-hover:opacity-100" />
          <span className="top-label relative z-10">Back to top</span>
          <span aria-hidden="true" className="relative block size-3 overflow-hidden">
            {[0, 1].map((_, n) => (
              <svg key={n} viewBox="0 0 12 12" className={`absolute inset-0 size-3 will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${n ? 'translate-y-full group-hover:translate-y-0' : 'group-hover:-translate-y-full'}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" />
              </svg>
            ))}
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
