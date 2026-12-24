import { scrollReveal } from './sheet/curl.js';
import { motion, useReducedMotion } from 'framer-motion';
import { projects, workRange } from '../config.js';
import { APPEAR_EASE } from './Appear.jsx';
import { openProject } from '../heroTransition.js';
import FluidHover from './FluidHover.jsx';

/**
 * "Selected work" — modelled on the td-royfolio Framer site:
 *  - 6-column grid, 20px gaps: row 1 = one full-width card (span 6, ratio 1.54),
 *    row 2 = wide (span 4, ratio 1.27) + tall (span 2, ratio .618), so both end up the same height.
 *  - Flexible covers lift in perspective while their grid anchors stay fixed.
 *  - 2 columns at <=810px, 1 column at <=520px.
 */
const SHADOW_REST =
  '0.24px 0.48px 0.97px -1.17px rgba(0,0,0,0.08), 0.92px 1.83px 3.68px -2.33px rgba(0,0,0,0.07), 4px 8px 16.1px -3.5px rgba(0,0,0,0.04)';
function Card({ project, index }) {
  const reduce = useReducedMotion();
  // Locked projects render as a plain block: no link, nothing happens on press.
  const Root = project.locked ? motion.div : motion.a;
  return (
    <Root
      href={project.locked ? undefined : project.href}
      onClick={project.locked ? undefined : (e) => openProject(e, project)}
      className={`work-card group block no-underline ${project.span === 6 ? 'work-card--full' : project.span === 4 ? 'work-card--wide' : 'work-card--tall'}`}
      {...scrollReveal(index % 2 === 1 ? .15 : 0, APPEAR_EASE, reduce)}
    >
      <div
        className="work-media relative w-full rounded-[4px]"
        style={{ '--work-ratio': project.ratio, '--resting-project-shadow': SHADOW_REST, boxShadow: SHADOW_REST }}
      >
          <span aria-hidden="true" className="bp-grain" />
        <FluidHover index={index}>
            <img
              src={project.image}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="work-img block size-full object-cover"
            />

          {/* optional hero mockup, a separate layer above the background so it can carry its own drop shadow */}
          {project.mockup && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <img
                src={project.mockup}
                width={project.mockupSize[0]}
                height={project.mockupSize[1]}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                className={`work-mockup project-mockup mock-${project.slug} block select-none`}
                style={project.mockupWidth ? { width: project.mockupWidth, height: 'auto' } : { height: project.mockupHeight || '78%', width: 'auto' }}
              />
            </div>
          )}
        </FluidHover>
      </div>

      {/* caption: description on the left, project · type year on the right */}
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-1">
        <span className="font-display text-lg leading-snug font-semibold tracking-[-0.01em] text-ink-0 md:text-xl">
          {project.blurb}
        </span>
        <span className="project-meta font-body text-sm whitespace-nowrap text-ink-2/80 md:text-base">
          {project.title} · {project.locked ? 'Coming soon' : `${project.type} ${project.year}`}
        </span>
      </div>
    </Root>
  );
}

export default function Work({ className = 'pt-16 md:pt-32' }) {
  const reduce = useReducedMotion();
  const fade = (delay) => ({
    ...scrollReveal(delay, APPEAR_EASE, reduce),
  });

  return (
    <section id="selected-work" className={`relative mx-auto flex w-full max-w-[1000px] flex-col items-center gap-8 pb-44 ${className}`}>
      <div className="flex flex-col items-center gap-2 px-6 text-center">
        <motion.h2
          {...fade(0)}
          className="font-display text-[clamp(28px,3.4vw,36px)] leading-[1.3] font-semibold tracking-[-0.03em] text-ink-0"
        >
          Selected work
        </motion.h2>
        <motion.p {...fade(0.15)} className="font-body text-base text-ink-2">
          {workRange}
        </motion.p>
      </div>

      <div className="work-grid w-full p-6">
        {projects.map((p, i) => (
          <Card key={p.slug} project={p} index={i} />
        ))}
      </div>
    </section>
  );
}