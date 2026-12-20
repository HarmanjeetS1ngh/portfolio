// Paste a Loom share URL or a direct MP4 URL. Empty entries stay hidden.
export const recordings = { securelancer: '', crunchyroll: '', 'epic-gains': '' };
export const deliveredDemo = '';

export const briefs = {
  securelancer: {
    title: 'TheSecureLancer',
    facts: [
      ['Problem', 'Visitors had to answer technical questions before they could speak to the consultant.'],
      ['My role', 'I redesigned the site in Figma and used AI tools to turn the approved designs into a working website.'],
      ['Delivered', 'A three-step booking flow with a guided option. The recordings show my handoff version. The live site has since changed.'],
    ],
    decisions: [
      ['What does the expert need before a first call?', 'I kept the essentials for booking and moved detailed diagnosis to the conversation. Visitors who are unsure which service to choose can select “I need guidance” and continue.'],
      ['Two people stopped in the same place', 'My sister and father both thought they had reached the end of the service list. I added a fade and a downward arrow to show that more choices were available.'],
    ],
    next: ['What I would measure', 'I don’t have reliable post-launch analytics. I’d track booking completion alongside the share of enquiries the consultant considers relevant, then check where visitors who request guidance drop out.'],
  },
  crunchyroll: {
    title: 'Crunchyroll',
    facts: [
      ['Research', 'I collected 900+ Google Play reviews and manually checked 496 relevant reviews after AI-assisted grouping.'],
      ['My role', 'I redesigned the home screen, player and queue in Figma and tested the original app and my prototype with separate groups of five.'],
      ['Usability finding', '1 of 5 removed the intended show on the original app. All 5 in the prototype group did it in under 10 seconds.'],
    ],
    decisions: [
      ['Removing one show shouldn’t clear a whole history', 'Four people cleared their viewing history by mistake. I separated “Remove from Continue Watching” from “Mark as watched” and added Undo so viewers could reverse a mistake.'],
      ['Keep the next episode in sight', 'When I replaced placeholder images with real artwork, the banner competed with Continue Watching. I resized it so viewers could resume a show and still see what was featured.'],
    ],
    next: ['What remains open', 'This was a small prototype test. I’d next check whether viewers can find an ongoing series faster without overlooking new releases.'],
  },
  'epic-gains': {
    title: 'Epic Gains',
    facts: [
      ['Challenge', 'First-time gym users faced unfamiliar exercise names, competing prompts and a separate workout log.'],
      ['My role', 'I led UX, UI and presentation in our two-person team. I designed the home screen and workout cards, shaped onboarding and checked accessibility.'],
      ['Result', 'Our Figma prototype placed second in the Classic Track at ProtoThon 2026. We had 28 hours from brief to presentation.'],
    ],
    decisions: [
      ['Give beginners one clear starting point', 'The first home screen gave the workout and supporting information similar visual weight. I made today’s workout easier to spot, increased contrast and enlarged the action to start training.'],
      ['Save the celebration for the end', 'Our companion competed with the exercise demonstration. We moved the reward to the completion screen so users could focus on movement during a set and see progress afterwards.'],
    ],
    next: ['What I would test', 'The judges recognised the concept. To learn whether it helps beginners build a habit, I’d follow users beyond their first week and ask how the app feels when they miss a workout.'],
  },
};
