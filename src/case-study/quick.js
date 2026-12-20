// 60-second versions: one headline, three facts, 3-4 visuals, and the skill each visual proves.
// media: { img } or { video, poster }. Paths are existing files in /public/work.
const w = (s, f) => `/work/${s}/${f}`;

export const quick = {
  securelancer: {
    eyebrow: '60-second version · Full revamp',
    headline: 'Rebuilt an AI-generated site into a brand clients trust, and a contact flow they actually finish.',
    facts: [['Role', 'Sole designer + front-end'], ['Time', '~2 weeks'], ['Stack', 'Figma · Claude · Notion']],
    beats: [
      { tag: 'Inherited', title: 'Generic and scattered', line: '26 services, no identity, nothing to build trust.', skill: 'UX audit', media: { img: w('securelancer', 'before-homepage.webp') } },
      { tag: 'Rebuilt', title: 'A brand with a point of view', line: 'New identity, trust signals and a clear path from discovery to booking.', skill: 'Brand identity · UI', media: { img: w('securelancer', 'hero_image.webp') } },
      { tag: 'Interaction', title: 'Side drawer, not 26 pages', line: 'Compare services without leaving the catalogue. Four patterns weighed, one chosen.', skill: 'Interaction design', media: { video: w('securelancer', 'highlight-1.mp4'), poster: w('securelancer', 'highlight-1-poster.webp') } },
      { tag: 'Contact', title: '5 upfront fields → 3 easy steps', line: 'Added "I need guidance" and straight-to-calendar booking. Testing caught a hidden scroll issue; fixed.', skill: 'Flow design · Testing', media: { video: w('securelancer', 'highlight-2.mp4'), poster: w('securelancer', 'highlight-2-poster.webp') } },
      { tag: 'AI', title: 'Recon, a guarded AI helper', line: 'Asks one or two questions, suggests one real service, never invents pricing.', skill: 'AI integration', media: { video: w('securelancer', 'fig10-recon-use.mp4'), poster: w('securelancer', 'fig10-poster.webp') } },
    ],
  },
  crunchyroll: {
    eyebrow: '60-second version · Self-initiated redesign',
    headline: 'Fixed the three moments that frustrate anime viewers, and proved it with testing.',
    facts: [['Role', 'UI/UX designer'], ['Time', '~3 weeks'], ['Research', '496 reviews analysed']],
    beats: [
      { tag: 'Resume', title: 'Ongoing shows back in view', line: '20% of complaints were about finding what to watch next.', skill: 'Research synthesis', media: { img: w('crunchyroll', 'home-screen-before-after.webp') } },
      { tag: 'Control', title: 'Controls where viewers watch', line: 'Playback was the top complaint (49%). Speed options now sit in the player.', skill: 'Competitive analysis · UI', media: { img: w('crunchyroll', 'player-before-after.webp') } },
      { tag: 'Proof', title: '5/5 vs 1/5', line: 'All five removed a show in under 10 seconds. On the original, four of five wiped their history.', skill: 'Usability testing', media: { img: w('crunchyroll', 'result-metrics.webp') } },
    ],
  },
  'epic-gains': {
    eyebrow: '60-second version · Hackathon',
    headline: 'Built a beginner-friendly fitness app in 28 hours and placed 2nd.',
    facts: [['Role', 'UX, UI + presentation'], ['Time', '28 hours'], ['Result', '2nd, ProtoThon 2026']],
    beats: [
      { tag: 'Before', title: 'Overwhelming for beginners', line: 'Unfamiliar jargon, competing prompts, a separate log.', skill: 'Problem framing', media: { img: w('epic-gains', 'original-epic-gains.webp') } },
      { tag: 'After', title: 'One clear starting point', line: "Today's workout leads, contrast raised, one obvious action to start.", skill: 'Visual hierarchy · Accessibility', media: { img: w('epic-gains', 'fig8-4-dashboard.webp') } },
      { tag: 'Delight', title: 'A companion that reacts to you', line: 'Moods follow consistency. The celebration moved to the end so it never competes with the exercise.', skill: 'Motivation design', media: { img: w('epic-gains', 'moods.webp') } },
    ],
  },
};
