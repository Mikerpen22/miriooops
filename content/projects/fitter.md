---
title: "Fitter"
date: 2026-12-28
draft: false
description: "A strength training app for iPhone, iPad, and Apple Watch. Deterministic workout planning, natural-language mid-workout adjustments, and a vector training partner across every screen."
appStore: "https://apps.apple.com/us/app/fitter-strength-training/id6851833633"
support: "https://mikerpen22.github.io/fitter-site/support.html"
privacy: "https://mikerpen22.github.io/fitter-site/privacy.html"
icon: "/images/projects/fitter-icon.png"
image: "/images/projects/fitter-hero.webp"
stack:
  - "iPhone, iPad, Watch"
  - "SwiftUI"
weight: 4
---

Fitter plans your strength workout, picks every weight and rep from what you lifted last time, and adjusts when you tell it your rack is taken or your shoulder hurts. It runs on iPhone, iPad, and Apple Watch with no server, no account, no ads, and no subscription.

![Fitter on iPad showing Today's Upper body plan, inline weight increases, the vector training partner lifting the screen, and the bottom coach bar](/images/projects/fitter-hero.webp)

## The customer problem

Before writing the planner, we looked at what frustrates people in existing gym apps like Fitbod. The same complaints came up over and over: workouts repeat without explanation, suggested weights jump unpredictably, changing a session mid-workout takes too many taps, and numbers on screen rarely say what they count.

Those complaints shaped the core split in the app. Think of a gym with two people working together:

- **The coach (`FitterCore`)** is plain Swift with no AI and no internal clock. It owns your log, muscle recovery, and every exercise, weight, and rep. Given the same history, it always gives the same plan, and every weight explains itself ("You did 47.5 kg × 7 last time. This is the next small step up.").
- **The interpreter (`FitterIntelligence`)** reads plain language and photos of machines. It turns "the rack is taken and I only have 30 minutes" into a typed `PlanRequest` for today, or a lasting `Note` for a bad knee or short Fridays.

The interpreter has no field for a weight or rep count. Language models sound confident about numbers, and a hallucinated weight lands on somebody's chest. Keeping the boundary in the types makes that failure impossible.

## Making the workout legible at arm's length

Early builds had a "?" button on Today that opened a guide explaining the app. We deleted it. A screen that needs a manual is the wrong screen.

To find where first-time lifters actually got stuck, we ran four rounds of blind usability tests. Fresh AI agents, given tasks drawn from Fitbod help pages and Reddit posts, drove a live simulator using only screenshots and a 15-action limit. We judged success from the final screenshot, never from whether the agent claimed to be done, and never recounted a fixed task.

![Fitter on iPad during an active Barbell row set, showing How to, Swap, and Count my reps under the title, plate math on each side, and a single Finish set button](/images/projects/fitter-follow.webp)

Roughly one in four new tasks failed in every round, and each round surfaced concrete UI fixes:

- **Put actions where people look.** Exercise demos used to hide behind tapping the exercise title, and finishing a workout sat inside a menu. Now **How to**, **Swap**, and **Count my reps** sit directly under the name, **End** stays on screen, and one primary button says **Finish set**.
- **Replace gym jargon with plain words.** "4 × 8" became "4 sets of 8", "Start" became "Start workout", and "Reps left in the tank?" became "How many more could you have done?".
- **Make every number say what it counts.** Three failures in one round had the same root cause: "10 reps" did not say whether it meant per arm, "20 kg" did not say one dumbbell or two, and a summary counting the last seven days sat above a bar chart counting a calendar week. Labels now specify "with each arm" and "in each hand", and adjacent figures count the same seven days.
- **Test extreme text and fast taps.** Turning Dynamic Type to the largest setting caught long exercise names truncating even at default sizes because system large titles never wrap. Detail screens now draw wrapping headers, and onboarding ignores stray double-taps for 0.4 seconds after a question advances.
- **Give beginners approachable moves first.** Simulating 54 hand-designed lifters and 300 random athletes across 20-week logs caught no math errors, yet a beginner still got a Bulgarian split squat on day one. Lifters in their first 24 sessions now start with machines, dumbbells, and cables they can copy from a picture.

## Designing for real gym friction

A clean workout screen falls apart the moment a real gym gets messy: the squat rack is occupied, rest stretches too long, or your phone stays in a locker.

{{< video src="/images/projects/fitter-rest.mp4" poster="/images/projects/fitter-rest-poster.webp" label="Fitter's draining water rest timer with the floating partner and dual-layer wave mask flipping digits from dark to white as time drains" >}}

- **A rest timer you can read from across the room.** The first build had a standard numeric countdown. Turning it into a tank of water that drains while your partner floats inside made rest legible from ten feet away. Two stacked copies of the text, masked by the rolling wave curve, flip digits from dark to white as the waterline passes, while motion sensors tilt the surface and eyes when you pick up the phone.
- **Reversible changes in plain speech.** Common edits like "only 20 minutes" settle on device in under a millisecond through rules. Harder requests go to a language model and are checked against the athlete's own words before anything changes. You see a diff of what moved in or out, an **Undo** button, and a duration option ("Just today" or "From now on").
- **Protecting sore joints by grammar, not blacklists.** A blacklist of pain words kept leaking ("fine-ish", "80% healed", "my elbow's been grumpy"). Crossing 100 complaint phrasings against every plan edit exposed over 4,000 cases where a sore joint was still trained or cleared. Switching to a strict whitelist for healing and grammatical roles for joints and lifts (`StandingGrammar`) brought dangerous readings in `fitter-lab pain` to 0 across 16,230 combinations.
- **Camera onboarding instead of 25 checkboxes.** Walking around your gym with the camera reads printed machine labels immediately, waits for a second angle before trusting a shape, and puts uncertain machines at the top of a confirmation grid so one tap fixes them.
- **Phone in the locker.** Every edit during a workout is an append-only `Session.Event` stamped by device and time. If you swap a lift on your phone and log sets on Apple Watch while disconnected, merging keeps the newer plan while rescuing every logged set and preserving any spared injuries.

{{< gallery cols="2" >}}
![Mid-workout adjustment card after saying the rack is taken and only 30 minutes remain, showing swapped dumbbell lifts with Undo and Just today controls](/images/projects/fitter-change.webp)

![Apple Watch logging Barbell row with plate breakdown while the paired iPhone rests inside a gym bag](/images/projects/fitter-watch.webp)
{{< /gallery >}}

## One character across every surface

The first training partner was a detailed 3D porcelain figure with a sculpted head. It felt busy and broke down at small sizes. Throwing all the 3D code away left a flat vector shape with two eyes that grows arms and legs when demonstrating a lift.

{{< video src="/images/projects/fitter-moves.mp4" poster="/images/projects/fitter-moves-poster.webp" label="Fitter's flat vector training partner animating back squat, barbell row, rowing machine, and stationary bike on the orange theme" >}}

One codebase (`FitterUI/Figure`) draws all 313 movements across iPhone, iPad, Apple Watch, Widgets, Live Activities, and even the App Store posters, so the character never drifts between surfaces. To verify the drawings honestly, we stripped the exercise names from 52 stretches and cardio poses and asked blind readers what each showed; 47 passed on the first run, the misses were redrawn, and a test checks that no foot ever clips below the floor.

The four tab icons come from the same vector system (`TabIcon`). iOS has no built-in way to animate a tab bar icon, so for 0.8 seconds after a tap Fitter feeds the tab bar a fresh frame: the dumbbell swings and its plates clank, the calendar days fill in one by one, the progress line climbs until its dot pops, and the tiny Exercises partner presses a bar while its eyes track whichever tab is active.

{{< video src="/images/projects/fitter-tabs.mp4" poster="/images/projects/fitter-tabs-poster.webp" label="Fitter's custom tab bar animating Today, Plan, Progress, and Exercises in turn while the Exercises partner watches the selected tab" >}}

Colors come from a single `Paint` table with blue and orange columns. Screens never hardcode white, black, or accent hex values. Because white text fails contrast on orange, the table automatically pairs orange fills with near-black ink, tints light and dark grounds slightly to match the chosen hue, and keeps the Watch pure black so the display meets the bezel.

Progress follows the same honesty rules. Strength scores, weekly volume, and streaks are computed fresh from the workout log so nothing can go stale or disagree. A half-finished month compares against the same number of days last month, and total session volume turns abstract totals like 8,400 kg into something concrete, like lifting a bus.

{{< gallery cols="2" >}}
![Progress answer to Is my squat getting stronger showing Up 18% in 11 weeks with the partner climbing the 221 lb strength curve](/images/projects/fitter-hill.webp)

![Post-workout summary turning total lifted tonnage into the training partner lifting a yellow school bus](/images/projects/fitter-bus.webp)
{{< /gallery >}}

## Privacy and architecture

| Boundary | How it works |
| :-- | :-- |
| Workout log and notes | Stored in SwiftData and synced through your own private iCloud database with encrypted fields from v1. |
| Apple Health | Reads cardio from other apps to rest tired legs (deduplicating Watch and Strava entries) and stores Health snapshots on device only, excluded from iCloud and backups under Guideline 5.1.3. |
| AI coach | Rules run on device first. Optional OpenAI, Anthropic, or Google keys stay in device Keychain with local prefix validation so stray passwords are never sent. Prompts include only the current message, up to three recent turns, and today's exercise names, never your log, weights, notes, or Health data. |
| Camera and voice | Rep counting, gym walks, and voice input run locally with Apple Vision and Speech. No video or audio leaves the phone. |
