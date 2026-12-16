---
title: "Glint"
date: 2026-12-13
draft: false
description: "A native macOS screenshot and screen recording app with a floating capture button you can drag onto any window or click for quick actions. Free, open source, and offline."
repo: "https://github.com/Mikerpen22/glint"
icon: "/images/projects/glint-icon.png"
image: "/images/projects/glint-bubble-poster.webp"
stack:
  - "macOS"
  - "Swift"
  - "MIT"
weight: 10
---

Glint is a free, open-source macOS app for screenshots and screen recordings. Instead of memorizing multi-key shortcuts or hunting through the menu bar, it puts a floating capture button on the edge of your screen — always one drag or click away.

## The floating capture button

Most screenshot tools assume you remember a three-key chord every time. Glint keeps a small floating button parked along the edge of your display with two direct gestures:

- **Drag onto any window** to capture that window immediately — drop it over the target and a floating preview card pops up.
- **Click to fan out a radial menu** for area capture, window capture, full display, on-device OCR, or screen recording.

{{< video src="/images/projects/glint-bubble.mp4" poster="/images/projects/glint-bubble-poster.webp" label="Clicking the floating capture button to fan out capture actions, then dragging it onto a window to capture it" >}}

## Capture, markup, and record

After every shot, Glint drops a floating preview card so you can copy, save, annotate, pin above all windows, or drag the file straight into another app.

{{< video src="/images/projects/glint-capture.mp4" poster="/images/projects/glint-capture-poster.webp" label="Selecting an area and marking up a capture in Glint" >}}

- **Frozen-screen capture** for an area, window, or full display — open menus and tooltips stay in place so crops are pixel-exact.
- **Built-in markup editor** with arrows, shapes, text, pen, highlighter, step counters, pixelate, spotlight, crop, and background frames.
- **On-device OCR** to copy text from anything on screen.
- **Screen recording** to MP4 or GIF, with click highlights, system audio, and microphone input.

## Default shortcuts

| Action | Shortcut |
| :-- | :-- |
| Capture Area | ⌥⇧⌘4 (Space switches to window) |
| Capture Fullscreen | ⌥⇧⌘3 |
| Record Screen | ⌥⇧⌘5 (press again to stop) |
| Capture Text (OCR) | ⌥⇧⌘2 |

The defaults leave macOS's built-in `⇧⌘3`, `⇧⌘4`, and `⇧⌘5` untouched, and every shortcut can be remapped in Settings.

## Privacy

Glint has no network code, analytics, or crash reporting. It runs in the App Sandbox and writes only to `Pictures/Glint` or a folder you pick.

## Build from source

Requires macOS 26 or later on Apple silicon, Xcode 26 or later, and [XcodeGen](https://github.com/yonaskolb/XcodeGen).

```bash
git clone https://github.com/Mikerpen22/glint.git && cd glint
Scripts/install.sh
```
