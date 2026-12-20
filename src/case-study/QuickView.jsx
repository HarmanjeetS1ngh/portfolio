import { useEffect, useRef } from 'react';
import { quick } from './quick.js';
import './quick.css';

function Media({ media, alt }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  if (media.video) return <video ref={ref} muted loop playsInline preload="none" poster={media.poster} src={media.video} aria-label={alt} />;
  return <img src={media.img} alt={alt} loading="lazy" decoding="async" />;
}

export default function QuickView({ slug }) {
  const q = quick[slug];
  if (!q) return null;
  return (
    <section className="qv" aria-label="60-second summary">
      <p className="qv-eyebrow">{q.eyebrow}</p>
      <h2 className="qv-headline">{q.headline}</h2>
      <dl className="qv-facts">
        {q.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <div className="qv-beats">
        {q.beats.map((b, i) => (
          <figure className="qv-beat" key={b.title}>
            <div className="qv-media"><Media media={b.media} alt={b.title} /></div>
            <figcaption>
              <span className="qv-tag">{String(i + 1).padStart(2, '0')} · {b.tag}</span>
              <strong>{b.title}</strong>
              <span>{b.line}</span>
              <em className="qv-skill">{b.skill}</em>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="qv-more">Want the full process? Keep scrolling ↓</p>
    </section>
  );
}
