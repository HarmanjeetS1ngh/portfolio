import ToolStack from '../../ToolStack.jsx';
import { motion } from 'framer-motion';
import HeroCover from '../../HeroCover.jsx';
import { meta } from '../content.js';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' } }),
};

export default function Hero() {
  return (
    <>
      <HeroCover slug="securelancer" />

      <header>
        <motion.h1
          variants={fadeUp} initial="hidden" animate="show" custom={0}
          className="mb-6 font-display text-4xl leading-[1.1] font-extrabold tracking-[-0.02em] text-ink-0 md:text-[64px] md:leading-[1.05]"
        >
          {meta.title}
        </motion.h1>
        <motion.p
          variants={fadeUp} initial="hidden" animate="show" custom={1}
          className="mb-12 font-body text-lg leading-[1.4] font-medium md:text-2xl"
        >
          {meta.subtitle}
        </motion.p>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1.5} className="mb-12 -mt-6">
          <a
            href={meta.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bp-chip inline-flex items-center gap-2 rounded-[2px] bg-line px-6 py-2.5 font-body text-sm font-semibold text-ink transition-colors duration-300 hover:bg-accent-soft"
          >
            View live website <span aria-hidden="true">↗</span>
          </a>
        </motion.div>

        <motion.div
          variants={fadeUp} initial="hidden" animate="show" custom={2}
          className="grid grid-cols-2 gap-6 border-t border-line pt-6 md:grid-cols-3 md:gap-10"
        >
          {meta.rows.map((row) => (
            <div key={row.label} className="flex flex-col gap-2">
              <span className="font-mono-ui text-xs leading-normal tracking-[0.04em] text-ink-2 uppercase md:text-sm">
                {row.label}
              </span>
              {row.values.map((v) => (
                <span key={v} className="font-mono-ui text-xs leading-normal tracking-[0.04em] md:text-sm">
                  {v}
                </span>
              ))}
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <span className="font-mono-ui text-xs leading-normal tracking-[0.04em] text-ink-2 uppercase md:text-sm">
              Tools
            </span>
            <ToolStack tools={meta.tools} branded />
          </div>
        </motion.div>
      </header>
    </>
  );
}