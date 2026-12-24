import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useMotionValue, useSpring } from 'framer-motion';
import Appear from './Appear.jsx';
import Stamp from './Stamp.jsx';
import Cat from './Cat.jsx';
import CursorWords from './CursorWords.jsx';
import { profile } from '../config.js';

/**
 * Hero: the name is laid out like a layer in a design tool (selection frame,
 * handles).
 */
// frame is "dragged out" like a Figma marquee: cursor goes top-left -> bottom-right, then it's selected
const DRAG_AT = 0.95; // s: right after the letters have landed
const DRAG_DUR = 0.65;
const DRAG_DONE = DRAG_AT + DRAG_DUR;

const DRAG_EASE = [0.65, 0, 0.35, 1];
const HANDLES = [[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]];

export default function Hero({ scrollRef }) {
  const reduce = useReducedMotion();
  // The cat and seal use the same travel envelope and spring.
  // Only the scroll offset matters here. Avoid measuring the entire scroll area.
  const raw = useMotionValue(0);
  useEffect(() => {
    const panel = scrollRef?.current;
    const target = panel || window;
    const update = () => {
      const y = panel ? panel.scrollTop : window.scrollY;
      raw.set(Math.min(1, Math.max(0, y / (window.innerHeight * .6))));
    };
    target.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      target.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [raw, scrollRef]);
  const progress = useSpring(raw, { stiffness: 400, damping: 40, mass: 0.1 });

  // hold the letters until their font is in, so it can't swap mid-drop (500ms at most)
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    // then wait two frames so the first paint is done before anything moves
    let started = false, id;
    const go = () => {
      if (started) return;
      started = true;
      id = requestAnimationFrame(() => { id = requestAnimationFrame(() => setFontReady(true)); });
    };
    const timer = setTimeout(go, 500);
    document.fonts.load('1em GroovyTextBox').then(go, go);
    return () => { started = true; cancelAnimationFrame(id); clearTimeout(timer); };
  }, []);

  // Groovy's glyphs run from the baseline up to 0.708em with nothing below, but its line box
  // reserves 0.25em of descender space. leading-[0.708] makes the h1 exactly as tall as the ink,
  // and top-[0.104em] on each letter slides the ink down into that box, so the selection
  // frame has the same padding above and below.
  return (
    <section className="landing-hero relative min-h-[86svh] overflow-hidden md:min-h-svh">

      {/* the red seal: floats at the hero's right side; lands together with the intro text below */}
      <Stamp progress={progress} reduce={reduce} startAt={DRAG_DONE + 0.2} />

      {/* hometown clock: the seal's counterpart on the left; lands a beat after it */}

      {/* lucky cat: the seal's mirror on the lower left; lands last */}
      <Cat progress={progress} reduce={reduce} startAt={DRAG_DONE + 0.5} />

      <div className="hero-copy relative z-10 mx-auto flex min-h-[86svh] max-w-[1100px] flex-col items-center justify-center px-6 pt-16 pb-32 text-center md:min-h-svh md:pb-44">
        {/* name as a selected layer */}
        <div className="relative">
          <h1
            aria-label={profile.name}
            // Reserve the GroovyTextBox advance width while the font downloads.
            style={{ width: (profile.name.length * 0.70533) + 'em', whiteSpace: 'nowrap' }}
            className="wordmark-stroke m-0 font-groovy text-[clamp(60px,16vw,200px)] leading-[0.708] font-normal text-ink-0"
          >
            {[...profile.name].map((ch, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={`relative top-[0.104em] inline-block ${reduce ? '' : 'hero-letter'}`}
                onAnimationEnd={e => { e.currentTarget.style.willChange = 'auto'; }}
                style={{ animationDelay: `${0.1 + i * 0.05}s`, animationPlayState: fontReady ? 'running' : 'paused' }}
              >
                {ch}
              </span>
            ))}
          </h1>

          {/* selection frame: dragged out from the top-left corner by a cursor, then handles appear */}
          <div aria-hidden="true" className="pointer-events-none absolute -inset-3" style={{ "--drag-delay": DRAG_AT+"s", "--drag-duration": DRAG_DUR+"s" }}>
            {/* A clipped pair of moving edges keeps the 1px stroke constant.
                The drag never resizes the frame or lays out its children. */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="marquee-travel absolute inset-0 border-r border-b border-[var(--hero-frame,#0055B3)]">
                <motion.div className="absolute inset-0 bg-[rgba(0,85,179,0.08)]"
                  initial={reduce ? false : { opacity: 1 }} animate={{opacity:0}}
                  transition={{delay:DRAG_DONE,duration:.3}} />
              </div>
              <div className="marquee-top absolute inset-x-0 top-0 border-t border-[var(--hero-frame,#0055B3)]" />
              <div className="marquee-left absolute inset-y-0 left-0 border-l border-[var(--hero-frame,#0055B3)]" />
            </div>
            <div className="absolute inset-0 border border-transparent">
              {HANDLES.map(([l, t], i) => (
                <motion.span
                  key={i}
                  className="absolute size-[7px] -translate-x-1/2 -translate-y-1/2 border border-[var(--hero-frame,#0055B3)] bg-white"
                  style={{ left: `${l}%`, top: `${t}%` }}
                  initial={reduce ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: DRAG_DONE + i * 0.03, type: 'spring', stiffness: 500, damping: 20 }}
                />
              ))}

              {/* the cursor rides the bottom-right corner while dragging, then lets go */}
              {!reduce && (
                <div className="marquee-travel absolute -inset-px">
                <motion.svg
                  viewBox="0 0 24 24"
                  className="absolute top-full left-full -mt-px -ml-px size-6 drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 1, 0] }}
                  transition={{ delay: DRAG_AT - 0.05, duration: DRAG_DUR + 0.45, times: [0, 0.04, DRAG_DUR / (DRAG_DUR + 0.45), 1] }}
                >
                  <path d="M3 2 L3 18 L7.2 14 L10 20.5 L12.6 19.4 L9.9 13 L15.5 13 Z" fill="#09090b" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
                </motion.svg>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* intro: the role is "selected" like text in an editor, once the frame has landed */}
        <Appear
          as="p"
          delay={DRAG_DONE + 0.2}
          data-cursor="default" // arrow, not the text beam, around the hover words
          data-word-zone=""
          className="mt-20 max-w-[30em] font-body text-[clamp(16px,2.05vw,23px)] leading-snug text-ink-2 md:mt-24"
        >
          <span className="font-semibold text-ink-0"><CursorWords text={profile.fullName} /></span> is a{' '}
          {/* the comma lives in the same no-wrap box as the role, so it never gets orphaned onto the next line */}
          <span className="whitespace-nowrap">
            <span className="relative isolate inline-block font-semibold text-ink-0">
              <motion.span
                aria-hidden="true"
                className="absolute -inset-x-1 inset-y-0 -z-10 rounded-[3px] bg-accent/20"
                style={{ originX: 0 }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: DRAG_DONE + 0.9, duration: 0.5, ease: DRAG_EASE }}
              />
              {profile.role}
            </span>
          </span>{' '}
          <CursorWords text={profile.tagline} />
        </Appear>
      </div>
    </section>
  );
}