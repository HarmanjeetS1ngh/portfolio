import { useEffect, useRef, useState } from 'react';
import layouts from './dots.json';
import { attachHologram } from './hologram.js';
import './projection.css';

function Figures({ layout }) {
  return <span className={`dot-layout dot-${layout}`}>
    {layouts[layout].map(([name, left, top, width, height], i) => (
      <span key={name} className="dot-sprite"
        style={{ left: left+'%', top: top+'%', width: width+'%', height: height+'%',
          animationDelay: (-i * .71)+'s', animationDuration: (4.6 + (i % 3) * .37)+'s' }}>
        <img alt="" draggable={false} decoding="async" src={`/work/dots/${name}.svg`} />
      </span>
    ))}
  </span>;
}

export default function Projection({ layout }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (visible) return attachHologram(ref.current);
  }, [visible, layout]);
  return <span ref={ref} aria-hidden="true" className="dot-figures" data-visible={visible}>
    <Figures layout={layout} />
    {layout === 'moods' && <Figures layout="mobile" />}
  </span>;
}
