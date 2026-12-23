import { links, profile } from './config.js';

export const origin = 'https://theharmonicone.me';
export const pages = {
  '/': {
    name: 'Harmanjeet Singh | UX Designer',
    description: 'Explore UX design work by Harmanjeet Singh in Punjab, India, from app redesigns and usability research to client websites and interactive prototypes.',
    summary: 'I turn user research into interfaces and working prototypes. My selected projects cover streaming, cybersecurity services and fitness.',
  },
  '/work/crunchyroll': {
    name: 'Crunchyroll App Redesign',
    description: 'A UX case study on making it easier to resume an episode, change playback speed and manage the watch queue in Crunchyroll.',
    summary: 'I analysed user reviews, compared streaming apps and tested a redesign with one-tap resume, visible playback controls and an undo action for queue removal.',
  },
  '/work/securelancer': {
    name: 'TheSecureLancer Website Redesign',
    description: 'How Harmanjeet Singh redesigned a cybersecurity consultancy website to help visitors compare services and book a consultation.',
    summary: 'I compared four ways to present service details, designed a side drawer and replaced the upfront contact form with a guided three-step flow.',
  },
  '/work/timbra': {
    name: 'Timbra Phone Webcam App',
    description: 'A mini case study on designing and building a free wired app that turns an Android phone into a webcam for a Windows laptop.',
    summary: 'I built Timbra to use my phone camera on my laptop, with low delay over USB, OBS support and audio sync controls.',
  },
  '/work/epic-gains': {
    name: 'Epic Gains Fitness App',
    description: 'A UX case study about helping first-time gym members get started with guided onboarding and a workout companion in a 28-hour hackathon.',
    summary: 'Our team designed a prototype for beginners that connects workout consistency to a virtual companion. Epic Gains placed second in the Classic Track at ProtoThon 2026.',
  },
  '/resume': {
    name: 'Harmanjeet Singh | UX Designer Resume',
    description: 'Read Harmanjeet Singh’s UX design resume, including freelance experience, usability research, prototyping, education and selected projects.',
    summary: 'My work combines a computer science background with user research, interaction design, Figma prototyping and front-end development.',
  },
  '/lab': {
    name: 'Design Lab and Experiments',
    description: 'Explore Harmanjeet Singh’s interactive map of Gurdaspur, featuring photography, short films, interface experiments and creative coding projects.',
    summary: 'Open a map marker to view the work behind it. The interactive map requires JavaScript.',
  },
};

export function metadata(path) {
  const { name, description } = pages[path];
  const project = path.startsWith('/work/');
  const title = path === '/' || path === '/resume' ? name :
    name + (project ? ' | UX Case Study' : '') + ' | ' + profile.fullName;
  const url = origin + path;
  const person = { '@type': 'Person', '@id': origin + '/#person', name: profile.fullName,
    url: origin + '/', jobTitle: profile.role, sameAs: [links.linkedin, links.github, links.medium] };
  const site = { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/',
    name: 'Harmanjeet Singh', creator: { '@id': person['@id'] } };
  const page = { '@type': 'WebPage', '@id': url + '#page', url, name: title, description,
    isPartOf: { '@id': site['@id'] }, author: { '@id': person['@id'] } };
  if (project) page.mainEntity = { '@type': 'CreativeWork', '@id': url + '#project',
    name, description, url, creator: { '@id': person['@id'] } };
  if (path === '/' || path === '/resume') page.about = { '@id': person['@id'] };
  const schema = { '@context': 'https://schema.org', '@graph': [person, site, page] };
  return { title, description, url, schema };
}

export function syncHead(path) {
  const { title, description, url, schema } = metadata(path);
  document.title = title;
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('link[rel="canonical"]').href = url;
  document.querySelector('#portfolio-schema').textContent = JSON.stringify(schema);
}
