---
title: "停看聽"
date: 2026-12-24
draft: false
description: "An iPhone scam-checking app for people in Taiwan, grandparents included. On-device message and call checks, picture-first checklists, step-by-step rescue, and daily risk updates."
repo: "https://github.com/Mikerpen22/tingkanting"
website: "https://mikerpen22.github.io/tingkanting/"
privacy: "https://mikerpen22.github.io/tingkanting/privacy.html"
icon: "/images/projects/tingkanting-icon.png"
image: "/images/projects/tingkanting-hero.webp"
stack:
  - "iPhone"
  - "SwiftUI"
  - "MIT"
weight: 6
---

Every child in Taiwan learns 「停、看、聽」 before crossing a road: stop, look, listen. 停看聽 brings that crossing signal to a suspicious text, a phone call from a fake prosecutor, or the panic right after wiring money. It is free, open source, requires no account, and checks everything on the phone.

![Five expressive character states of 停看聽: listening speech bubble, bandaged rescue bubble, raised stop hand, skeptical bubble, and ringing phone](/images/projects/tingkanting-hero.webp)

## The one rule: never say safe

A frightened 80-year-old holding a bank text does not read a security report, and a green "Safe" verdict would be the most dangerous feature we could ship. Scammers would test copy against it until a message cleared the filter.

So 停看聽 can recognize a scam, and it never claims a message is honest. Every check lands in one of four states:

| Verdict | Color | Guidance |
| :-- | :-- | :-- |
| 這是詐騙 / 很像詐騙 | Red | 不要點，不要回，先別刪掉。 |
| 先不要照做 | Amber | 先問過親友，或打電話查證。 |
| 還不能確定 | Grey | Asks one follow-up (「他有要這些嗎？」) so one tap settles it. |
| 沒找到詐騙特徵 | Grey | Always paired with 「不代表安全。別給錢，別給密碼。」 |

Red splits into two headlines because a single matched phrase can be misread. 「這是詐騙」 requires a confirmed scam link, two independent serious signs, or a tactic the person directly tapped from a live call. Green appears in only two places: calling a verified official number, and stepping through rescue after a loss.

Small copy decisions carried real safety weight. Version 1 told users to delete scam messages until a review pointed out that police need the evidence, so the rule changed to 「先別刪掉」. The family-help button used to display a saved contact label like 「問女兒」, which felt wrong on phones of people without a daughter; it now says 「問親友」 everywhere and masks OTP codes and account numbers automatically while keeping links, amounts, and phone numbers visible. If a user installed a scammer's app, rescue steps display numbers to dial from another phone rather than offering a tap-to-call button.

## From an LED alarm to warm paper

Our first design concept was an LED pedestrian crossing figure on pure black. It matched the name literally and failed the emotional test: someone opening a scam checker is already scared, and black-and-LED felt intimidating.

We stepped back and mocked three calm, light-paper directions side by side before writing production screens: a raised hand inside a speech bubble, a red proofreader pen circling bad links, and a Taiwan blue magpie.

{{< gallery cols="1" caption="Round-one exploration on warm paper: raised-hand speech bubble (chosen), red proofreader pen, and Taiwan blue magpie." >}}
![Three round-one UI directions for 停看聽 comparing the raised-hand speech bubble, proofreader pen, and Taiwan blue magpie on Home and Verdict screens](/images/projects/tingkanting-directions.webp)
{{< /gallery >}}

The raised hand won because the app's name gave us the entire character in one shape: the hand is 停 (stop), the eyes are 看 (look), and the speech bubble is 聽 (listen). Drawn in code (`PalmShape`), that single vector serves as the icon, greeting, thinking pause, and verdict across the app, widget, share sheet, and Siri card. When a scam is found, the color switches at once so blue never fades through meaningless purple, the middle finger leads as all five fingers spring open into a stop hand, and the suspicious host highlights in place. Under Reduce Motion, the transition fades cleanly instead of moving.

{{< video src="/images/projects/tingkanting-verdict.mp4" poster="/images/projects/tingkanting-verdict-poster.webp" label="Animation of the calm blue speech bubble scanning a fake Taipower phishing SMS, then snapping red into the five-finger stop hand and highlighting taipower-tw.top" >}}

## The picture is the button

The interface follows one rule: show first, say when asked. A panicked elder on a live call will not read eleven full sentences, but they can spot a ringing handset, a bank card, or a bandaged bubble in under a second.

{{< video src="/images/projects/tingkanting-moods.mp4" poster="/images/projects/tingkanting-moods-poster.webp" label="The four 停看聽 Home tiles acting out their situations: scanning a message, ringing phone handset, skeptical head tilt, and bandaged wince" >}}

- **Picture tiles with progressive detail.** Home presents four character scenes (收到訊息, 接到電話, 覺得怪怪的, 已經被騙了). Call and situation checklists pair each icon with two to five characters (帳戶涉案, 安全帳戶, 叫我保密). Tapping expands the full sentence. At Accessibility XL text sizes, tiles automatically switch to full-sentence rows, and VoiceOver always reads the full sentence.
- **One set of signs, two ways in.** Both pasted messages/screenshots and call checklists feed the same 32 `Sign` definitions. Tapping 「叫我保密」 during a call triggers the exact same verdict logic as pasting those words from a text.
- **Look at real screens at every size.** Reviewing simulator captures caught failures unit tests missed: the paste button went blank at Accessibility XL, the urgent action sat behind the tab bar on iPhone SE, and a 300-character message rendered as an empty grey box at XL text because the highlighter drew the whole block as one oversized bitmap.

{{< gallery cols="3" >}}
![停看聽 Home screen with the raised hand greeting and four character tiles for messages, calls, suspicious situations, and post-loss rescue](/images/projects/tingkanting-home.webp)

![Message verdict screen flagging a fake Taipower phishing link in red with Do not tap, Do not reply, Do not delete icons and a green button to call the real Taipower number](/images/projects/tingkanting-message.webp)

![Call checklist turning red with Hang up now after tapping Tell me to keep it secret, alongside green 165 call and Ask family buttons](/images/projects/tingkanting-call.webp)
{{< /gallery >}}

## Show the tap, don't describe it

Turning on iOS's SMS scam filter takes five taps inside the Messages app. Our first version listed five lines of instructions telling users to tap "a button in the top-right corner". Many older users never make it past step two.

We replaced the list with a miniature drawn phone where the app's own hand walks through each step, graying out everything except the single button to find, like a teacher covering the rest of the page with a ruler.

{{< video src="/images/projects/tingkanting-filter.mp4" poster="/images/projects/tingkanting-filter-poster.webp" class="media-portrait" label="Animated walkthrough where the 停看聽 hand demonstrates each tap inside iOS Messages to enable the SMS scam filter" >}}

Building that demo surfaced a dead end right beside it: when nothing is on the clipboard, the big **貼上** button sat disabled and silent. That empty state now plays a short copy-and-paste lesson and swaps into the paste button the moment text arrives. The same system powers a third guide for deleting a malicious configuration profile during a rescue.

## Rescue, daily risk, and making it feel personal

Not every visit happens before money moves, and an app nobody likes opening gets deleted from the Home Screen.

{{< gallery cols="3" >}}
![Green step-by-step rescue flow prompting the user to dial 165 with the exact transfer details police need](/images/projects/tingkanting-rescue.webp)

![Daily risk tab rendering 487 individual blue speech bubbles for one day of reported scams alongside total NT dollar losses and real police cases](/images/projects/tingkanting-risk.webp)

![Settings screen with four awake-or-asleep color options and six Taiwan-themed alternate app icons including bubble tea, Formosan black bear, grandma, pineapple, and blue-and-white slippers](/images/projects/tingkanting-yours.webp)
{{< /gallery >}}

- **One step at a time after a loss.** The green rescue flow walks through each action individually (打 165, freezing cards, gathering evidence) and remembers where you stopped if you leave mid-crisis.
- **Scale you can feel.** On the Risk tab, yesterday's 165 report count appears as a crowd of speech bubbles, one per person. Profiling caught the crowd freezing the main thread for nearly half a second when redrawing 487 bubbles; rendering it on the GPU with `drawingGroup()` cut frame pauses to 22 ms.
- **Colorblind-safe customization.** Users can pick from four colors (blue, sky, violet, orchid) and six icons drawn from the same character code: waving hand, bubble tea (珍珠奶茶), Formosan black bear (台灣黑熊), pineapple, grandma with a fresh perm, and blue-and-white slippers (藍白拖). We cut pink and brown because under red-green colorblindness they sit too close to verdict red, and chosen colors never override verdict red, amber, or rescue green.

## Honest accuracy and on-device architecture

Evaluating on our own AI-written test sets flattered the detector (75 to 88% recall) while missing real Taiwan scams (41% on the first real-world collection). To measure honestly, we froze the code and scored once against unseen real messages and posts from Taiwan:

| Unseen real Taiwan messages | Rules alone | Rules + word model |
| :-- | --: | --: |
| 113 scams noticed | 32% | **84%** |
| 83 ordinary posts and chats cautioned | 11% | **24%** |
| 120 service notices cautioned | 11% | **25%** |
| Honest messages called 「很像詐騙」 (of 203) | 4 | **4** |
| Honest messages called 「這是詐騙」 or hidden by SMS filter (of 203) | 0 | **0** |

We chose that tradeoff deliberately: a needless 「先不要照做」 costs a minute, while a missed scam can cost a family's savings. Behind the deterministic phrase and link rules sits `Wording`, a 70 KB character-n-gram model that runs in 0.03 ms and never turns a verdict red or hides an SMS on its own. We benchmarked Apple's on-device LLM against it on unseen messages; the 70 KB word model beat the LLM in pairwise scam ranking (88% vs 72%), runs offline on older iPhones, and keeps rules in front so highlights explain *why*.

The SMS filter moves a text to Junk strictly for confirmed scam or impostor links, never wording, because almost nobody checks Junk and hiding a real clinic or bank reminder causes real harm.

For daily risk stats, police blocklists (135,407 domains boiled down from 15 MB to 1 MB), and company breach filings, the backend separates a private Cloudflare D1 database from static content-hashed files served via Cloudflare, jsDelivr, and GitHub Pages. News-sourced breach claims publish only when `claims.py` verifies exact verbatim quotes in the source article, and hosted data can never make the app trust a phone number or website: verified numbers ship inside the app bundle. The app ships with zero third-party packages, and nothing you check leaves your phone unless you tap 「問親友」.
