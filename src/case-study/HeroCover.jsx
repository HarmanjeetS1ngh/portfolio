import { coverSize, incomingCase, revealCase } from '../caseTransition.js';
import { useLayoutEffect, useRef } from 'react';
import { projects } from '../config.js';
import { hasHeroTransition, endHeroTransition } from '../heroTransition.js';

/** Responsive case-study header: the project's own thumbnail, same pixels the card grew into. */
export default function HeroCover({ slug }) {
  const ref = useRef(null);
  const p = projects.find((x) => x.href.endsWith('/' + slug));
  const incoming = useRef(incomingCase(slug)).current;
  const handoff = useRef(hasHeroTransition()).current;

  useLayoutEffect(() => {
    const el = ref.current;
    let alive = true;
    const imgs = [...el.querySelectorAll('img')];
    Promise.all(imgs.map((i) => i.decode().catch(() => {}))).then(() => {
      if (!alive) return;
      el.style.opacity = '1';
      if (incoming) revealCase(incoming);
      else if (handoff) endHeroTransition();
    });
    return () => { alive = false; };
  }, [handoff, incoming]);

  const size = coverSize(p);
  return (
    // spacer keeps the content below the cover; the cover itself is pinned to the top of the page
    <div aria-hidden="true" className="cover-space h-[calc(100svh-24px)] md:h-[calc(100svh-40px)]">
      <div
        ref={ref}
        className="hero-cover project-cover-frame"
        style={{ opacity: handoff || incoming ? 1 : 0, transition: 'opacity .5s ease' }}
      >
        <img src={p.image} alt="" decoding="async" className="absolute inset-0 block size-full object-cover" />
        {p.mockup && (
          <div className="absolute inset-0 flex items-center justify-center">
            <img src={p.mockup} alt="" decoding="async" className={`project-mockup mock-${p.slug}`} style={size} />
          </div>
        )}
      </div>
    </div>
  );
}
