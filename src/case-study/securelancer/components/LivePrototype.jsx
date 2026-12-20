import { useEffect, useRef, useState } from 'react';

// Frozen snapshot of the build I designed and developed. The live site may evolve.
export const LIVE_PROTOTYPE_URL = 'https://thesecurelancer.pages.dev/';

export default function LivePrototype() {
  const ref = useRef(null);
  const [load, setLoad] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setLoad(true); io.disconnect(); }
    }, { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="breakout-lg mt-8 mb-4">
      <div ref={ref} className="overflow-hidden rounded-xl border border-black/10 bg-placeholder shadow-sm">
        <div className="flex items-center gap-3 border-b border-black/10 px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <i className="h-2.5 w-2.5 rounded-full bg-black/20" />
            <i className="h-2.5 w-2.5 rounded-full bg-black/20" />
            <i className="h-2.5 w-2.5 rounded-full bg-black/20" />
          </span>
          <span className="min-w-0 flex-1 truncate font-mono-ui text-[12px] text-ink-2">thesecurelancer.pages.dev</span>
          <a href={LIVE_PROTOTYPE_URL} target="_blank" rel="noopener noreferrer"
            className="shrink-0 font-mono-ui text-[12px] font-semibold underline underline-offset-4">
            Open in new tab ↗
          </a>
        </div>
        <div className="aspect-[4/5] w-full md:aspect-[16/10]">
          {load && (
            <iframe
              title="TheSecureLancer live prototype"
              src={LIVE_PROTOTYPE_URL}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="no-referrer"
              className="h-full w-full border-0 bg-white"
            />
          )}
        </div>
      </div>
      <p className="content-col mt-3 font-mono-ui text-[12px] leading-[1.5] text-ink-2">
        This is the version I designed and built, shared as a snapshot because the live website may change over time.
      </p>
    </div>
  );
}
