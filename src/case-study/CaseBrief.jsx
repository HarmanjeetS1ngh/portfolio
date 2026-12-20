import { useState } from 'react';
import { briefs, recordings, deliveredDemo } from './briefs.js';
import { SectionDivider } from './ui.jsx';

function Recording({ url, title }) {
  const [playing,setPlaying] = useState(false);
  if (!url) return null;
  const id = url.match(/^https:\/\/(?:www\.)?loom\.com\/(?:share|embed)\/([a-zA-Z0-9_-]+)/)?.[1];
  return <details className="case-recording" onToggle={e=>{setPlaying(e.currentTarget.open);}}>
    <summary>Watch my walkthrough</summary>
    {playing && (id ? <iframe src={'https://www.loom.com/embed/'+id} title={title+' walkthrough'} loading="lazy" allowFullScreen /> :
      <video controls playsInline preload="none" src={url} aria-label={title+' walkthrough'} />)}
    <a href={url} target="_blank" rel="noopener noreferrer">Open video in a new tab ↗</a>
  </details>;
}

export function CaseBrief({ slug, children }) {
  const data = briefs[slug];
  return <section className="case-brief" aria-label="Project summary">
    <Recording url={recordings[slug]} title={data.title} />
    <SectionDivider label="At a glance" />
    <div className="brief-grid">
      {data.facts.map(([label, text]) => <div key={label}><h2>{label}</h2><p>{text}</p></div>)}
    </div>
    {slug === 'securelancer' && deliveredDemo && <a className="brief-live" href={deliveredDemo} target="_blank" rel="noopener noreferrer">View my delivered version ↗</a>}
    {data.decisions.map(([heading, copy], i) => <article key={heading}>
      <h2>{heading}</h2><p>{copy}</p>{children[i]}
    </article>)}
    <aside><h2>{data.next[0]}</h2><p>{data.next[1]}</p></aside>
    <SectionDivider label="Explore the details" />
  </section>;
}

// Keep off-screen video players, canvases and diagrams unmounted until requested.
export function Detail({ title, children }) {
  const [open,setOpen] = useState(false);
  return <details className="case-detail" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>{title}</summary>
    {open && <div className="detail-content">{children}</div>}
  </details>;
}
