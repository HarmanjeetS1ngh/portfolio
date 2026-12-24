import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { recordings } from './briefs.js';
import VideoLightbox from './VideoLightbox.jsx';
import './scrollVideoCard.css';

const w = (s, f) => `/work/${s}/${f}`;
// Uses the recording from briefs.js when it is a direct MP4, otherwise the local walkthrough.
// Epic Gains has no video file yet, so it cycles its prototype screens instead.
const cards = {
  timbra: { head: 'See it live', line: 'Timbra in real use, with sound.', fromStart: true,
    video: '/gurdaspur/assets/video/through-the-wire.mp4', poster: '/gurdaspur/assets/thumbs/through-the-wire.webp' },
  securelancer: { head: 'Short on time?', line: 'See how I rebuilt a generic site into a brand clients trust.',
    video: w('securelancer', 'fig7-full-walkthrough.mp4'), poster: w('securelancer', 'fig7-poster.webp') },
  crunchyroll: { head: 'Short on time?', line: 'Three fixes, tested: 5 of 5 succeeded vs 1 of 5 on the original.',
    video: w('crunchyroll', 'full-walkthrough.mp4'), poster: w('crunchyroll', 'full-walkthrough-poster.webp') },
  'epic-gains': { head: 'Short on time?', line: 'A beginner gym app, built in 28 hours. 2nd place.',
    frames: ['fig8-2-onboarding-level', 'fig8-4-dashboard', 'fig8-7-session', 'fig8-8-completed'].map((f) => w('epic-gains', `${f}.webp`)),
    all: ['fig8-1-welcome', 'fig8-2-onboarding-level', 'fig8-3-onboarding-partner', 'fig8-4-dashboard', 'fig8-5-workout', 'fig8-6-todays-workout', 'fig8-7-session', 'fig8-8-completed', 'fig8-9-notification'].map((f) => w('epic-gains', `${f}.webp`)) },
};

const slugFromPath = () => window.location.pathname.match(/\/work\/([\w-]+)/)?.[1];

export default function ScrollVideoCard() {
  const slug = slugFromPath();
  const c = cards[slug];
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);
  const [closed, setClosed] = useState(false);
  const [lb, setLb] = useState(null);
  const cardRef = useRef(null);
  const cardVideo = useRef(null);
  const [frame, setFrame] = useState(0);

  // Visible once the opening cover has scrolled away (the title block is at or above the top).
  useEffect(() => {
    const head = document.querySelector('.case-study header');
    if (!head || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setShow(e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: '0px 0px -70% 0px' });
    io.observe(head);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!show || !c?.frames || reduce) return;
    const t = setInterval(() => setFrame((f) => (f + 1) % c.frames.length), 1800);
    return () => clearInterval(t);
  }, [show, c, reduce]);

  // Keep the small preview quiet while the full-screen player is open.
  useEffect(() => {
    const el = cardVideo.current;
    if (!el) return;
    if (lb) el.pause(); else if (!reduce) el.play().catch(() => {});
  }, [lb, reduce]);

  if (!c || closed) return null;
  const custom = recordings[slug]?.match(/\.(mp4|webm)(\?|$)/i) ? recordings[slug] : c.video;

  // The media box is what morphs; add back the hover lift so it is measured at rest.
  const measure = () => {
    const r = cardRef.current.querySelector('.svc-media').getBoundingClientRect();
    const lift = cardRef.current.matches(':hover') ? 3 : 0;
    return { left: r.left, top: r.top + lift, width: r.width, height: r.height };
  };
  const open = () => {
    const el = cardRef.current.querySelector('video,img');
    const ratio = (el.videoWidth ? el.videoWidth / el.videoHeight : el.naturalWidth / el.naturalHeight) || 16 / 9;
    const startIndex = c.all ? Math.max(0, c.all.indexOf(c.frames[frame])) : 0;
    setLb({ ratio, startIndex, startTime: c.fromStart ? 0 : cardVideo.current?.currentTime || 0 });
  };
  const closed_ = (end) => {
    if (cardVideo.current && typeof end === 'number') cardVideo.current.currentTime = end;
    if (c.frames && c.all) { const i = c.frames.indexOf(c.all[end]); if (i >= 0) setFrame(i); }
    setLb(null);
  };

  return (
    <>
      <AnimatePresence>
        {show && (
          <motion.aside
            ref={cardRef} className="svc case-pill" data-cursor="pointer" aria-label="Project in 60 seconds"
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut' }}
          >
            <button type="button" className="svc-main" onClick={open} aria-label="Open project video full screen">
              <span className="svc-media">
                {custom ? (
                  <video ref={cardVideo} src={custom} poster={c.poster} muted autoPlay={!reduce} loop playsInline preload="auto" />
                ) : (
                  <img src={c.frames?.[reduce ? 0 : frame]} alt="" />
                )}
              </span>
              <span className="svc-copy">
                <strong>{c.head}</strong>
                <span>{c.line}</span>
              </span>
            </button>
            <button type="button" className="svc-close" onClick={() => setClosed(true)} aria-label="Close preview">
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          </motion.aside>
        )}
      </AnimatePresence>
      {lb && <VideoLightbox src={custom} poster={c.poster} frames={c.all} {...lb} getTarget={measure} onClosed={closed_} />}
    </>
  );
}
