import { motion, useReducedMotion } from 'framer-motion';
import { useTheme } from '../landingTheme.js';
import { closeProject } from '../heroTransition.js';
import useHideOnScrollDown from '../useHideOnScrollDown.js';
import Icon from './Icon.jsx';
// TODO: re-enable once the case study videos are uploaded
// import ScrollVideoCard from './ScrollVideoCard.jsx';

export function CaseNavigation() {
  const reduce = useReducedMotion();
  const [hidden, reveal] = useHideOnScrollDown();
  return (
    <nav className="case-nav pointer-events-none sticky z-50" aria-label="Case study">
      <motion.a
        href="#/"
        onClick={closeProject}
        animate={{ opacity: hidden ? 0 : 1, y: hidden ? -20 : 0 }}
        transition={{ duration: reduce ? 0 : 0.28, ease: 'easeInOut' }}
        style={{ pointerEvents: hidden ? 'none' : 'auto' }}
        onFocus={reveal}
        aria-label="Back to selected work"
        className="case-pill group flex w-fit items-center gap-1.5 px-3 font-body text-[13px] font-medium normal-case no-underline outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Icon name="ArrowLeft" size={14} strokeWidth={2.25} className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5" />
        <span>Back</span>
      </motion.a>
    </nav>
  );
}

export default function CaseStudyPage({ children, blueprint = false }) {
  const theme = useTheme();
  return (
    <div data-theme={theme === 'blueprint' && !blueprint ? 'light' : theme} className="case-study relative z-10 min-h-screen bg-main pb-28 md:pb-32">
      <CaseNavigation />
      {children}
      {/* TODO: re-enable once the case study videos are uploaded */}
      {/* <ScrollVideoCard /> */}
    </div>
  );
}
