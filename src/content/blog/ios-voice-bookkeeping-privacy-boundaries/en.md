---
title: "Does iPhone Voice Bookkeeping Upload Your Audio? On-Device-First Privacy Boundaries"
description: "Many people want the speed of AI voice expense tracking without handing over audio recordings or being forced into a cloud account. Here is a clear breakdown of what stays on your iPhone and what leaves it in Yado Asset."
published: 2026-12-18
product: yadoa
tags:
  - Yado Asset
  - Voice Bookkeeping
  - Privacy
  - Local First
  - iOS
---

Personal finance data is intimate. What you earn, where you spend, what sits on each credit card, and how much you owe are things most people don't want sitting on an unknown server by default.

At the same time, speaking one sentence or snapping a receipt removes almost all the friction of logging expenses. So a fair question comes up right away: **if I use voice bookkeeping, does my audio get uploaded? And can I use the app without creating an account?**

In [Yado Asset](/works/yadoa/), the line between what stays on your iPhone and what is sent when you opt in is written down plainly. Here is how each part works, matching our privacy policy word for word.

## What stays on your iPhone vs. what is sent

| Feature | Account required? | Where the data goes |
| --- | --- | --- |
| Manual bookkeeping, accounts, net worth, categories, weekly/monthly/yearly charts, monthly reports, reminders | No | Stays on your iPhone by default; no ledger data is sent to Yado servers |
| Voice recording (speech-to-text) | No | Handled by iOS dictation (on-device on supported iPhones, or by Apple on older devices without on-device dictation); **audio recordings are never sent to or stored by Yado servers** |
| AI entry (recognized text, typed prompt, or a receipt photo you pick) | 5 free tries per device without sign-in; sign-in after that | Only when you trigger it: the transcribed text or chosen photo plus needed ledger context (accounts/categories, without your account ID) is sent for AI parsing; the server does not retain chat transcripts unless you turn on "Help Improve AI" or attach a sentence to a thumbs-down (only what the AI got wrong, without your account, deleted after 30 days) |
| Optional cloud sync | Sign-in + manual opt-in | **Off by default.** When enabled, syncs via Yado's own servers (not iCloud); encrypted in transit (HTTPS/TLS), not end-to-end encrypted on the server; turn off or delete cloud data anytime |
| Local backup export, Face ID / Passcode Lock | No | Runs entirely on-device; export all data locally and restore on a new iPhone anytime |
| Third-party analytics or ad tracking SDKs | — | None included in the app |

## Why cloud sync is off by default

Many expense trackers put a sign-up screen before the home page and upload your entire ledger automatically. That is convenient for multi-device sync, but unnecessary if you only track expenses on one iPhone.

Yado Asset flips that order:

1. **Start on-device**: Open the app and log right away with no account wall. Manual bookkeeping, accounts, net worth, basic charts, and local backup/restore all work offline on your phone.
2. **Signing in doesn't auto-upload**: Even if you sign in to use more AI Points, cloud sync stays turned off until you explicitly enable it in Settings.
3. **Plain about server encryption**: Optional cloud sync is encrypted in transit via HTTPS (TLS) and stored on Yado servers, not end-to-end encrypted. If you prefer your ledger never to leave your phone, simply keep cloud sync off and rely on local export backups.

*(To keep the Yado series distinct: the app with zero accounts, zero Yado servers, and optional pre-upload encrypted iCloud sync via CloudKit is our private photo vault, [Yado Vault](/works/yadov/). Yado Asset's optional cloud sync uses Yado's own servers, not iCloud.)*

## Trying AI bookkeeping before signing in

If you want to test how accurately voice or receipt entry works for your habits, each device gets **5 tries without signing in**. After that, signing in lets you use AI Points—available through welcome grants, daily check-ins, optional point packs (purchased points never expire), or Yado Asset Plus (300 monthly points valid for that month).

When every data flow is clear upfront, you can decide what to hand to AI for convenience and what to keep strictly on your own phone.

---

- Product page: [Yado Asset](/works/yadoa/)
- FAQ & privacy summary: [Yado Asset FAQ & Specs](/works/yadoa/faq/)
- Full privacy policy: [Yado Asset Privacy Policy](/legal/yadoa/privacy/)
- App Store: [Download on the App Store](https://apps.apple.com/app/id6835818369)
