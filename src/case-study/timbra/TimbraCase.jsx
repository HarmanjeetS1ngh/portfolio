import HeroCover from '../HeroCover.jsx';
import { motion } from 'framer-motion';
import NextProjects from '../NextProjects.jsx';
import ToolStack from '../ToolStack.jsx';
import Icon from '../Icon.jsx';
import Reveal from '../securelancer/components/Reveal.jsx';
import ScrollToTop from '../securelancer/components/ScrollToTop.jsx';
import { SectionDivider, H3, P, HighlightCard, FigFrame, DesignChallenge, toneAt } from '../ui.jsx';

// Paste your install video link to show its button.
const videoUrl = '';
const repoUrl = 'https://github.com/HarmanjeetS1ngh/usbcam';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' } }),
};
const rows = [
  { label: 'Type', values: ['Personal project'] },
  { label: 'Status', values: ['Live'] },
  { label: 'Role', values: ['Design Engineer'] },
];
const tools = [
  { title: 'Figma', src: '/work/securelancer/figma-logo.svg' },
  { title: 'Claude', src: '/tools/claude-mark.svg' },
];
const stats = [
  ['Frown', 'Problem', 'A poor laptop webcam, and free or paid alternatives that capped quality or took effort to set up.'],
  ['Wrench', 'Solution', 'A wired phone-to-PC camera with clear status, OBS support and audio sync.'],
  ['PartyPopper', 'Results', '4K at 30 fps with 127 ms delay, free and live on GitHub.'],
];
const next = [
  { title: 'TheSecureLancer', href: '/work/securelancer' },
  { title: 'Crunchyroll', href: '/work/crunchyroll' },
];

export default function TimbraCase() {
  return (
    <div className="mx-auto flex max-w-[1000px] flex-col gap-10 px-4 py-6 md:gap-[60px] md:px-5 md:py-10">
      <HeroCover slug="timbra" />

      <header>
        <motion.h1
          variants={fadeUp} initial="hidden" animate="show" custom={0}
          className="mb-6 font-display text-4xl leading-[1.1] font-extrabold tracking-[-0.02em] text-ink-0 md:text-[64px] md:leading-[1.05]"
        >
          My phone, as a webcam
        </motion.h1>
        <motion.p
          variants={fadeUp} initial="hidden" animate="show" custom={1}
          className="mb-12 font-body text-lg leading-[1.4] font-medium md:text-2xl"
        >
          A free, wired webcam app that brings an Android phone’s camera to a Windows laptop.
        </motion.p>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1.5} className="mb-12 -mt-6">
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bp-chip inline-flex items-center gap-2 rounded-[2px] bg-line px-6 py-2.5 font-body text-sm font-semibold text-ink transition-colors duration-300 hover:bg-accent-soft"
          >
            View on GitHub <span aria-hidden="true">↗</span>
          </a>
        </motion.div>

        <motion.div
          variants={fadeUp} initial="hidden" animate="show" custom={2}
          className="grid grid-cols-2 gap-6 border-t border-line pt-6 md:grid-cols-3 md:gap-10"
        >
          {rows.map((row) => (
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
            <ToolStack tools={tools} branded />
          </div>
        </motion.div>
      </header>
      <Reveal className="my-2 grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-6">
        {stats.map(([icon, title, text], i) => (
          <div key={title} className={`flex flex-col gap-4 rounded-[10px] px-6 py-7 ${toneAt(i).card}`}>
            <span className={`flex size-10 items-center justify-center rounded-full ${toneAt(i).badge}`}><Icon name={icon} size={20} strokeWidth={2.25} /></span>
            <span className="font-display text-[22px] font-bold tracking-[-0.01em] text-ink">{title}</span>
            <p className="font-body text-[15px] leading-[1.55] text-ink-2">{text}</p>
          </div>
        ))}
      </Reveal>

      <Reveal>
        <SectionDivider label="Highlights" />
        <FigFrame>
          <HighlightCard n="1" type="VID" video poster="/work/timbra/desktop-poster.webp" src="/work/timbra/desktop.mp4" alt="Timbra desktop app" width={1600} height={900}>Desktop client</HighlightCard>
        </FigFrame>
      </Reveal>

      <Reveal>
        <SectionDivider label="Context & Problem" />
        <H3>A 4K camera in my pocket, a blurry one on my laptop</H3>
        <P>I wanted to record study-with-me videos, and my Windows webcam wasn’t usable for that. I wanted my Galaxy S22’s camera, with the files saved on my laptop.</P>
        <P>I paid for DroidCam Pro, but on my phone it stopped at 1080p. It also gave me no hint that only one app could use the feed, so I kept guessing why OBS wouldn’t work alongside it. scrcpy did the job, but was too fiddly to set up for every recording.</P>
        <DesignChallenge>How might I make a phone behave like a high-quality laptop camera that just works when plugged in, for free?</DesignChallenge>
      </Reveal>

      <Reveal>
        <SectionDivider label="Plug and play" />
        <H3>Wired, because delay mattered most</H3>
        <P>A cable is less convenient than Wi-Fi, but it keeps latency low. The phone shows plainly when the PC is receiving the picture, and that you can lock the screen. For OBS, the desktop app doesn’t need to be open; if it is, it tells you to close it first.</P>
        <FigFrame>
          <HighlightCard n="2" src="/work/timbra/phones.webp" alt="Phone app: streaming status and advanced settings" width={1600} height={900}>Streaming status and settings on the phone</HighlightCard>
        </FigFrame>
      </Reveal>

      <Reveal>
        <SectionDivider label="Lip sync" />
        <H3>A problem I found late: lips and voice didn’t match</H3>
        <P>I started with recording in mind. On video calls, the laptop mic’s sound arrived before the picture. I added automatic sync, plus −10 ms and +10 ms buttons for anyone who wants to fine-tune it.</P>
        <H3>Updates that find you</H3>
        <P>Installing takes one PowerShell command and a few prompts. Both apps then check for updates on their own, with a button to check any time.</P>
      </Reveal>

      <Reveal>
        <SectionDivider label="Camera controls" />
        <H3>The quality of the phone, with the controls to match</H3>
        <P>Presets keep the common choice simple. When the light is tricky, ISO, shutter, exposure, focus and white balance are one tap away.</P>
        <FigFrame>
          <HighlightCard n="3" src="/work/timbra/controls.webp" alt="Manual camera controls in landscape" width={1600} height={900}>Manual controls in landscape</HighlightCard>
        </FigFrame>
      </Reveal>

      <Reveal>
        <SectionDivider label="Outcome" />
        <H3>87 ms at 1080p, 127 ms at 4K</H3>
        <P>Measured on my Galaxy S22 at 30 fps and 60 Mbps. I’ve since published a study-with-me video recorded with it, and tried it on other devices.</P>
        <P>The test I didn’t plan: on a WhatsApp call we were complaining about a friend’s webcam quality. I shared Timbra, and we all ended up using it on that call, with good results.</P>
        <FigFrame>
          <HighlightCard n="4" type="VID" video poster="/gurdaspur/assets/thumbs/through-the-wire.webp" src="/gurdaspur/assets/video/through-the-wire.mp4" alt="Timbra demo" width={1600} height={900}>Timbra in use</HighlightCard>
        </FigFrame>
      </Reveal>

      <Reveal>
        <SectionDivider label="What’s next" />
        <P>The phone’s microphone isn’t supported yet: the driver route I found needs paid signing, and I wanted Timbra to stay free, so it uses the laptop’s or an external mic. I’m also working towards lip sync that reads the speaker’s lips and sets the delay itself.</P>
      </Reveal>

      <NextProjects nextProjects={next} />
      <ScrollToTop />
    </div>
  );
}
