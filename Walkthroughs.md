# Harmanjeet Singh — three case study walkthroughs

Aim for 60–90 seconds each. Start with the product on screen. Use your own voice, leave room for the viewer to see each change, and cut long pauses. These are speaking notes, so feel free to paraphrase. Keep captions clear of buttons and controls.

## 1. TheSecureLancer — simplifying the first consultation

**0–15 seconds | Show the technical questions in the old form**

Imagine you need help with a security issue. Before you can speak to anyone, the website asks you to diagnose it yourself. That was the problem I wanted to solve for TheSecureLancer.

**15–35 seconds | Show the delivered form, including “I need guidance”**

I was the sole designer. I asked what the consultant actually needed before a first conversation. I kept the essentials, moved deeper questions to the call and added a way to continue when someone wasn’t sure which service to choose. I designed this in Figma and used AI tools to build the working site.

**35–55 seconds | Pause on the service list, then scroll to reveal the remaining options**

I asked two family members to try the flow. Both stopped here. They thought they’d seen the entire list. I added a soft fade and a downward arrow to show that there was more below.

**55–75 seconds | End on the delivered booking screen**

This recording shows the version I delivered. The client has made changes since then. I don’t have comparable booking data. I’d want to know how many visitors finished booking and whether those enquiries were a good fit for the consultant.

Use the original recordings. Avoid showing private client information, personal data, calendar details or real enquiries. If you publish an archived demo later, confirm permission and disable live services.

## 2. Crunchyroll — removing a show without losing your history

**0–12 seconds | Show the old queue and its history controls**

When I asked five people to remove one show from Continue Watching, four accidentally cleared their entire history. That was the clearest sign I found that the controls weren’t communicating what they did.

**12–30 seconds | Show the review themes and a single anonymised review**

This was a self-initiated redesign. I collected more than 900 Google Play reviews, used AI to help group them and checked 496 relevant reviews myself. I focused on resuming a show, managing the queue and controlling playback.

**30–55 seconds | Open the redesigned menu, remove one item and undo the action**

I separated two intentions. I can take a series out of my queue, or I can mark an episode as watched and move on. If I remove the wrong show, I can undo it here.

**55–75 seconds | Show the two groups and finish on the revised home screen**

I tested the Figma prototype with a different group of five. All five removed the intended show in under ten seconds. That’s encouraging for this task. Next I’d check whether putting ongoing shows higher on the home screen makes new releases harder to discover.

Keep the two groups separate in your results graphic. Avoid turning this into a claim about retention or the wider Crunchyroll audience.

## 3. Epic Gains — designing a first workout in 28 hours

**0–15 seconds | Show the final home screen, then the first draft**

Our team had 28 hours at ProtoThon to design a better first gym experience. For someone walking in for the first time, the most important question was simple. What do I do today?

**15–35 seconds | Switch between versions of the workout card**

I led UX, interface design and our presentation. I designed the home screen and workout cards in Figma. My teammate Sukhjeet helped structure the workout experience and supported the visual assets. I made today’s workout easier to find and gave the start button more prominence.

**35–55 seconds | Show the companion beside the exercise, then the revision**

One of our favourite ideas was also a distraction. The companion was cheering beside the exercise demonstration, right where beginners needed to concentrate. We saved the celebration for the end of the workout.

**55–75 seconds | Show the completion screen, then the award**

We placed second in the Classic Track. We didn’t have time to test long-term behaviour. I’d like to see how people respond after they miss a session. Does the companion help them come back, or make them feel guilty?

## Adding the videos

Use viewable Loom share links with embedding allowed, or direct MP4 links. Test each link in a signed-out browser and review the captions. The portfolio hides empty video entries.

In the source package, open `src/case-study/briefs.js` and paste the links into the matching entries in `recordings`. Keep `deliveredDemo` empty until a separate approved demo is ready. Rebuild with `npm run build`. For a direct MP4, include open captions or use a player with a caption track. Keep large files on a video host.
