import { useLayoutEffect } from 'react';
import { useTheme } from '../landingTheme.js';
import { CaseNavigation } from '../case-study/CaseStudyPage.jsx';
import { links } from '../config.js';
import { openNextCase } from '../caseTransition.js';
import './Resume.css';

const updated = '23 December 2026';

const experience = [
  {
    title: 'UX/UI Designer & Front-End Developer', org: 'Freelance', date: 'Jul 2026 – now',
    text: 'End-to-end website redesign for a cybersecurity consultancy as sole designer and developer in about 2 weeks, from UX audit and strategy to UI design and front-end build. Restructured 26 services across 5 categories into one guided user journey using AI-assisted workflows.',
  },
  {
    title: 'Video Editor', org: 'Freelance', date: 'Aug 2025 – Jun 2026',
    text: 'Delivered 40+ projects for international clients with 100% satisfaction through precise, cinematic storytelling. Streamlined stakeholder communication and requirements gathering, reducing revision cycles by 40%, and lifted client social media engagement by 25%.',
  },
];

const projects = [
  {
    title: 'TheSecureLancer Website Redesign', org: 'UX/UI case study', date: 'Aug 2026', href: '/work/securelancer',
    text: 'Compared 4 interaction models and chose a side drawer to explain each service without leaving the catalogue. Replaced a 5-field upfront contact form with a 3-step flow and added Recon, an AI helper limited to the site’s own content. Usability testing exposed and fixed a hidden issue in the contact flow.',
  },
  {
    title: 'Crunchyroll App Redesign', org: 'UX case study', date: 'Apr 2026 – May 2026', href: '/work/crunchyroll',
    text: 'Analysed 496 relevant user reviews to find key friction points: playback and controls (49%), queue and syncing (31%). Benchmarked JioHotstar, Prime Video and YouTube, then redesigned 3 key moments around visible shows, in-player controls and intent-based queue actions. Task success for removing a show rose from 20% to 100% in under 10 seconds.',
  },
  {
    title: 'Epic Gains', org: 'Gamified fitness app UX', date: 'May 2026', href: '/work/epic-gains',
    text: 'End-to-end UX for a beginner-focused fitness app in a 28-hour hackathon, placing 2nd in the Classic Track. Built a 5-step guided onboarding and a Pokémon companion that mirrors workout consistency; praised by judges for user journey and UI.',
  },
];

const education = [
  { title: 'Guru Nanak Dev University, Regional Campus', line1: 'Bachelor of Technology', line2: 'Computer Science & Engineering · CGPA 8.94', date: 'Aug 2022 – Jun 2026 · Gurdaspur' },
];

const certifications = [
  { title: 'Google UX Design Professional Certificate', line1: 'Coursera', line2: 'User research, wireframing, prototyping, journey mapping, usability testing', date: 'Jan 2025 – Oct 2026 · Online' },
  { title: 'Responsive Web Design', line1: 'FreeCodeCamp', line2: 'HTML, CSS, accessibility, responsive design', date: 'May 2024 – Jun 2024 · Online' },
];

const skills = [
  ['Design', 'Wireframing, Prototyping, Design Systems, Information Architecture'],
  ['Research', 'User Interviews, Usability Testing, Heuristic Evaluation, Journey Mapping, Behavioral Analysis'],
  ['Tools', 'Figma, FigJam, Notion, HTML, CSS, Adobe Lightroom'],
  ['AI Tools', 'Codex, Claude, Figma AI'],
  ['Soft Skills', 'Systems Thinking, Storytelling, Stakeholder Communication, Iterative Design'],
];

const achievements = [
  '2nd place at Protothon 2026 (Dubstech x Design Buddies) for designing a gamified fitness product.',
  'Founded the first book club at Guru Nanak Dev University, hosting weekly book discussions.',
];

const Arrow = ({ down }) => (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    {down ? <path d="M5 1v7M2 5.5 5 8.5 8 5.5" /> : <path d="M2.5 7.5l5-5M3 2.5h4.5V7" />}
  </svg>
);

function Item({ title, org, date, text, href }) {
  return (
    <div className="rs-item">
      <div>
        <h3 className="rs-h3">{href ? <a href={href} onClick={openNextCase}>{title}</a> : title}</h3>
        <p className="rs-sm rs-mt1">{org}</p>
        <p className="rs-xs rs-mt2">{date}</p>
      </div>
      <p className="rs-sm rs-span2">{text}</p>
    </div>
  );
}

export default function Resume() {
  const theme = useTheme();
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const root = document.documentElement;
    root.classList.add('resume-intro');
    let t2;
    const t = setTimeout(() => {
      root.classList.remove('resume-intro');
      root.classList.add('resume-reveal');
      t2 = setTimeout(() => root.classList.remove('resume-reveal'), 1000);
    }, matchMedia('(min-width: 768px)').matches ? 2500 : 1400);
    return () => { clearTimeout(t); clearTimeout(t2); root.classList.remove('resume-intro', 'resume-reveal'); };
  }, []);
  return (
    <div className="case-study resume-page" data-theme={theme}>
      <CaseNavigation />
      <div className="rs-body">

      <div className="rs-sheet-wrap">
        <div className="rs-back-sheet" aria-hidden="true" />
        <div className="rs-arch" aria-hidden="true" />
        <main className="rs-paper">
          <section className="rs-head">
            <h1 className="rs-h1">Harmanjeet<br />Singh</h1>
            <div>
              <h2 className="rs-h4">Location</h2>
              <ul className="rs-sm rs-mt1"><li>Gurdaspur, Punjab, India</li><li>Available Remote</li></ul>
            </div>
            <div>
              <h2 className="rs-h4">Contact</h2>
              <ul className="rs-sm rs-mt1">
                <li><a href={links.email}>harmanjeet.singh.ux@proton.me</a></li>
                <li><a href="tel:+918360274066">+91 8360274066</a></li>
              </ul>
            </div>
            <div>
              <h2 className="rs-h4">Digital</h2>
              <ul className="rs-sm rs-mt1">
                <li><a href={links.linkedin} target="_blank" rel="noopener noreferrer">linkedin <Arrow /></a></li>
                <li><a href="https://www.behance.net/harmanjeetsingh25" target="_blank" rel="noopener noreferrer">behance <Arrow /></a></li>
                <li><a href={links.medium} target="_blank" rel="noopener noreferrer">medium <Arrow /></a></li>
                <li><a href={links.github} target="_blank" rel="noopener noreferrer">github <Arrow /></a></li>
              </ul>
            </div>
            <div className="rs-photo">
              <span aria-hidden="true" className="rs-grain" />
              <img src="/resume/harman.webp" alt="Harmanjeet Singh" width="288" height="432" decoding="async" />
            </div>
            <div className="rs-loop" aria-hidden="true" />
            <p className="rs-desc">
              UX Designer with a Computer Science background, specializing in research-driven, human-centered experiences. Driven by the goal to continuously evolve and deliver world-class UX solutions. Skilled in heuristic evaluation, journey mapping, and designing intuitive products that reduce friction and improve overall engagement, from first sketch to shipped front-end code.
            </p>
          </section>

          <section className="rs-sec">
            <h3 className="rs-h3 rs-upper rs-title">Experience</h3>
            <div className="rs-rows">{experience.map((e) => <Item key={e.title + e.date} {...e} />)}</div>
          </section>

          <section className="rs-sec">
            <h3 className="rs-h3 rs-upper rs-title">Projects</h3>
            <div className="rs-rows">{projects.map((p) => <Item key={p.title} {...p} />)}</div>
          </section>

          <section className="rs-sec">
            <h3 className="rs-h3 rs-upper rs-title">Education</h3>
            <div className="rs-cols">
              {education.map((e) => (
                <div key={e.title}>
                  <h3 className="rs-h3">{e.title}</h3>
                  <p className="rs-sm rs-mt1">{e.line1}</p>
                  <p className="rs-sm">{e.line2}</p>
                  <p className="rs-xs rs-mt2">{e.date}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rs-sec">
            <h3 className="rs-h3 rs-upper rs-title">Certifications</h3>
            <div className="rs-cols">
              {certifications.map((e) => (
                <div key={e.title}>
                  <h3 className="rs-h3">{e.title}</h3>
                  <p className="rs-sm rs-mt1">{e.line1}</p>
                  <p className="rs-sm">{e.line2}</p>
                  <p className="rs-xs rs-mt2">{e.date}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rs-sec">
            <h3 className="rs-h3 rs-upper rs-title">Proficiencies</h3>
            <div className="rs-rows rs-tight">
              {skills.map(([k, v]) => (
                <div className="rs-item" key={k}><h4 className="rs-h3">{k}</h4><p className="rs-sm rs-span2">{v}</p></div>
              ))}
            </div>
          </section>

          <section className="rs-sec">
            <h3 className="rs-h3 rs-upper rs-title">Achievements</h3>
            <div className="rs-rows rs-tight">
              {achievements.map((a) => <p className="rs-sm rs-ach" key={a}>{a}</p>)}
            </div>
          </section>
        </main>
      </div>

      <footer className="rs-foot">
        <p>Last updated: {updated}</p>
        <a href="/resume.pdf" download="Harmanjeet-Singh-Resume.pdf">Download PDF <Arrow down /></a>
      </footer>
      </div>
    </div>
  );
}
