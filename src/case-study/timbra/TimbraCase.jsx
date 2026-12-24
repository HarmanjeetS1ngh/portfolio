import HeroCover from '../HeroCover.jsx';
import { motion } from 'framer-motion';
import NextProjects from '../NextProjects.jsx';
import ToolStack from '../ToolStack.jsx';
import ScrollVideoCard from '../ScrollVideoCard.jsx';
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
  { label: 'Timeline', values: ['~3 weeks'] },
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
          Turning my phone into a webcam that just works
        </motion.h1>
        <motion.p
          variants={fadeUp} initial="hidden" animate="show" custom={1}
          className="mb-12 font-body text-lg leading-[1.4] font-medium md:text-2xl"
        >
          It began with a blurry laptop camera. It became Timbra, a free app that lets a Windows laptop use an Android phone’s camera.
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
        <SectionDivider label="Context" />
        <H3>I just wanted to record a study-with-me video</H3>
        <P>My plan was simple: sit down, study and record it. Then I looked at what my Windows laptop’s webcam was giving me, and it wasn’t something I wanted to publish.</P>
        <P>My phone, a Galaxy S22, had a far better camera. But I wanted to control it from the laptop and save the videos there. So I went looking for a free way to connect the two.</P>
      </Reveal>

      <Reveal>
        <SectionDivider label="Problem" />
        <H3>The camera could do 4K. The apps got in the way.</H3>
        <P>I tried DroidCam and even paid for Pro, but on my phone it stopped at 1080p. It also never told me that only one app could use the camera at a time, so I was left guessing why OBS wouldn’t work.</P>
        <P>Then I tried scrcpy. It worked, but setting it up again and again was tiring. I wanted something I could plug in, turn on and forget about. I couldn’t find it, so I decided to build it with Claude.</P>
        <DesignChallenge>How might I make a phone work as a high-quality laptop camera that is free and just works when plugged in?</DesignChallenge>
      </Reveal>

      <Reveal>
        <SectionDivider label="Process" />
        <H3>The first version was just a terminal</H3>
        <P>I started around 20 November, and three days later I had something that worked. It had no interface, only a terminal, and it could only send video to OBS.</P>
        <P>It proved the idea, but using it was frustrating. I couldn’t change the resolution, frame rate or bitrate, let alone ISO or shutter speed. The first interface, generated with AI, came next. Over the following three weeks or so, I refined it into something I actually wanted to use.</P>
        <FigFrame>
          <HighlightCard n="2" src="/work/timbra/first-ui.webp" alt="The first desktop interface, named UsbCam, with a video preview and camera status" width={1118} height={706}>The first interface, when it was still called UsbCam</HighlightCard>
        </FigFrame>
        <H3>A cable, because delay mattered most</H3>
        <P>Wi-Fi would have been more convenient, but a wire keeps the delay much lower. For a camera you use live, that trade was worth it.</P>
        <H3>You should never have to guess what’s happening</H3>
        <P>The confusion I’d had with DroidCam shaped this part. The desktop app moves from idle, to camera off once the phone is plugged in, to connecting, to live. On the phone, a green card with an animated signal icon confirms that the camera is working.</P>
        <P>OBS users can add Timbra as a source without opening the desktop app at all. If the app is open, it tells them to close it first.</P>
        <FigFrame>
          <HighlightCard n="3" src="/work/timbra/phones.webp" alt="Phone app: streaming status and advanced settings" width={1600} height={900}>Streaming status and settings on the phone</HighlightCard>
        </FigFrame>
        <H3>Simple first, control when you want it</H3>
        <P>Presets cover the everyday choice. When I want a particular look, or the light is tricky, I can adjust ISO, shutter speed, exposure, focus and white balance.</P>
        <FigFrame>
          <HighlightCard n="4" src="/work/timbra/controls.webp" alt="Manual camera controls in landscape" width={1600} height={900}>Manual controls in landscape</HighlightCard>
        </FigFrame>
        <H3>From a utility to Timbra</H3>
        <P>The early interface leaned on Google’s Material theme. It worked, but it looked like something I had seen a hundred times. I wanted it to have its own personality.</P>
        <P>I was thinking about beavers, which build dams and, in a way, create links across water. The beaver-inspired name I wanted was already taken by a similar app, so I chose Timbra, a nod to timber. I paired it with a warm orange, partly inspired by Claude.</P>
      </Reveal>

      <Reveal>
        <SectionDivider label="The twist" />
        <H3>Then my voice arrived before my lips</H3>
        <P>I had designed Timbra for recording, where I didn’t need sound. But once I thought about video calls, a new problem showed up: the audio reached the other side before the picture did.</P>
        <P>So I added automatic sync, which holds the sound back to match the video’s delay. Small −10 ms and +10 ms buttons let you fine-tune it.</P>
        <P>Later, I added the option to use the phone’s microphone too. Picture and sound now come from the same device, sound better and stay almost perfectly in sync.</P>
      </Reveal>

      <Reveal>
        <SectionDivider label="Result" />
        <H3>From my desk to a friend’s call</H3>
        <P>On my S22, the app measured a delay of about 87 ms at 1080p and 127 ms at 4K, both at 30 fps and 60 Mbps. At 720p with the lowest bitrate, it can drop to about 75 ms. I haven’t measured other apps the same way, so my claim isn’t that Timbra is faster. It’s that it is free and easier to use.</P>
        <P>I recorded my study-with-me video with it, which is where this all began. I’ve also run it on a Galaxy S21 FE, Moto G73 and Realme 7, and friends have used it on a Galaxy S25 and a Vivo phone.</P>
        <P>Then came a test I hadn’t planned. On a WhatsApp call, we were complaining about a friend’s webcam. I shared Timbra, he installed it from GitHub without getting stuck, and we used it right there on the call. He is comfortable with tech, so I still need to see how a first-time user manages.</P>
        <P>Setup is one PowerShell command and a few prompts, plus installing VB-CABLE by hand. After that, both apps check for updates, so new features and fixes reach people without another trip to GitHub.</P>
        <FigFrame>
          <HighlightCard n="5" type="VID" video poster="/gurdaspur/assets/thumbs/through-the-wire.webp" src="/gurdaspur/assets/video/through-the-wire.mp4" alt="Timbra demo" width={1600} height={900}>Timbra in use</HighlightCard>
        </FigFrame>
      </Reveal>

      <Reveal>
        <SectionDivider label="Learnings" />
        <H3>There’s always an easier way</H3>
        <P>A working version was only the start. Every round of using it showed me something that could be simpler.</P>
        <H3>Real use changes the problem</H3>
        <P>I set out to record videos. Calls brought in sound, sync and needs I hadn’t planned for.</P>
        <H3>“Done” needs other people</H3>
        <P>A design can feel finished to me and still confuse someone else. Next, I want more people on more devices to try it, and to show me what I’ve missed.</P>
      </Reveal>

      <NextProjects nextProjects={next} />
      <ScrollToTop />
      <ScrollVideoCard />
    </div>
  );
}
