import Cartridge from './Cartridge.jsx';
import { SectionDivider } from './ui.jsx';
import { useEffect, useRef } from 'react';
import { warm } from '../warmCaseStudy.js';
import { openNextCase } from '../caseTransition.js';

function ProjectCard({ project }) {
  const { title, href } = project;

  return (
    <a
      href={href}
      onClick={openNextCase}
      aria-label={`Next project: ${title} case study`}
      className="media-inset flex justify-center rounded-2xl no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <Cartridge slug={href.split('/').pop()} title={title} />
    </a>
  );
}

export default function NextProjects({ nextProjects }) {
  const footer = useRef(null);
  useEffect(() => {
    if (navigator.connection?.saveData || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      for (const project of nextProjects) warm(project.href.split('/').pop(), true);
    }, { rootMargin: '500px 0px' });
    observer.observe(footer.current);
    return () => observer.disconnect();
  }, [nextProjects]);
  return (
    <div id="next-projects" ref={footer}>
      <SectionDivider label="Next Projects" />
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        {nextProjects.map((p) => (
          <ProjectCard key={p.title} project={p} />
        ))}
      </div>
    </div>
  );
}
