---
title: "Automatic iPhone Expense Tracking with Back Tap & Shortcuts: How On-Device OCR and AI Work Together"
description: "Want to double-tap the back of your iPhone after paying to log an expense without cluttering Photos or risking lock-screen triggers? Here is how Screenshot Bookkeeping in Yado Asset works, and how on-device recognition and AI share the job."
published: 2026-12-20
product: yadoa
tags:
  - Yado Asset
  - Screenshot Bookkeeping
  - Back Tap
  - Action Button
  - iOS Shortcuts
  - Expense Tracker
  - iOS
---

Most people stop tracking expenses not because their app lacks charts, but because switching apps, tapping a plus button, and filling out a form right after paying feels like friction.

On iPhone, wiring **Back Tap (Double Tap)**—or the **Action button**—to a 2-action Shortcut is one of the lowest-friction ways to record payments without bank-linking: stay on the payment confirmation screen, double-tap the back of your phone, and a banner notification confirms what was logged a few seconds later without opening the app.

In practice, though, homemade screenshot shortcuts tend to run into the same four annoyances: a Photos library full of payment screenshots, accidental triggers while locked, double-logging when you tap twice, and uncertainty over where the image goes. In [Yado Asset](/works/yadoa/) v1.5, **Screenshot Bookkeeping (beta)** addresses each of those directly at the App Intents level.

## Your phone reads it first; AI helps only when unsure

Screenshot Bookkeeping is included with **Yado Asset Plus** (without Plus, each device can try it 10 times for free), and since v1.9 your phone always reads the screenshot first (earlier versions had you pick one of two modes). When every detail is clear, the payment is recorded right away; only when it isn’t sure does AI help. You can turn **Let AI help when unsure** on or off anytime inside **Profile › Bookkeeping › Screenshot Bookkeeping** without re-importing the shortcut:

| Aspect | Your phone, first | AI, when unsure |
| --- | --- | --- |
| How it reads | Apple Vision text recognition + parsing rules | AI reads merchant, amount, account, and category |
| Internet & sign-in | **Offline, no sign-in needed** | Requires internet and sign-in (plus one-time AI notice consent) |
| AI Points | **Uses no AI points** | Uses AI points only when AI is asked; the app shows how many (Plus includes 300 points/month; charged even if no bill is found) |
| Where the screenshot goes | Stays on your iPhone; never uploaded | Sent only to read this payment; the server does not retain the image |
| Supported screens | Common payment result and bill detail screens (CNY screens; auto-converts using cached rates if your ledger uses another currency) | Broad payment screens, digital receipts, and foreign-currency bills |
| Account & category matching | Matches by payment method or card last 4 digits; reuses the last category you picked for the same merchant | Matches against your accounts and categories; logged in local AI chat history |
| When it can't read a screen | Hands it to AI if “Let AI help when unsure” is on; otherwise a pop-up asks you for the missing detail | Asks you in a pop-up, or opens the manual entry form **with the screenshot pinned at the top for reference** |

If your daily payments are mostly standard confirmation screens, your phone handles them offline with zero points and zero uploads. If you frequently pay across diverse apps, web checkouts, or foreign currencies, keep **Let AI help when unsure** on. If you never want a screenshot to leave your phone, turn it off.

## Four App Intents details that make Back Tap practical

1. **No Photos or Clipboard clutter**: the preset Shortcut has two actions—`Take Screenshot` piped straight into Yado Asset's `Record from Screenshot` intent via `IntentFile`. Nothing is saved to your Photos library or copied to your clipboard.
2. **Blocked on the lock screen**: the App Intent requires device authentication, so bumping the back of your phone in a pocket or bag will not log random entries or spend AI points.
3. **24-hour duplicate protection**: Yado Asset crops out the top status bar / Dynamic Island area and hashes the pixels with SHA-256. Double-tapping the same payment screen twice within 24 hours will not duplicate the entry or spend points again (deleting that entry lets you capture it fresh).
4. **Quiet notification + instant widget sync**: results appear as a banner showing merchant, amount, and matched account, then dismiss on their own; tapping the banner opens the app straight to that receipt and scrolls the ledger to it, while home and lock screen widgets update immediately.

## 1-minute setup (Back Tap or Action button)

A 66-second walkthrough video and troubleshooting FAQ are on the [Screenshot Bookkeeping Guide](/works/yadoa/screenshot/). Setup is one-time:

1. **Add the preset Shortcut**: in Yado Asset, go to **Profile › Bookkeeping › Screenshot Bookkeeping**, choose whether to let AI help when unsure, and tap **Add Shortcut** (`Yado Asset Screenshot Bookkeeping`).
2. **Assign Back Tap or the Action button**: open **Settings › Accessibility › Touch › Back Tap › Double Tap** and choose **Yado Asset Screenshot Bookkeeping** under Shortcuts (or assign the same shortcut under **Settings › Action Button › Shortcut**).
3. **Turn on notifications**: enable banner notifications on the setup screen so results appear cleanly without needing to tap Done in a Shortcuts prompt every time.
4. **Try it**: open a payment screen and double-tap the back of your iPhone (tap Allow if prompted on the first run).

Screenshot Bookkeeping is currently in beta and may occasionally misread a screen; every recorded entry can be edited or deleted in the app.

---

- Video guide & setup steps: [Yado Asset Screenshot Bookkeeping Guide](/works/yadoa/screenshot/)
- Product page: [Yado Asset](/works/yadoa/)
- FAQ & privacy summary: [Yado Asset FAQ & Specs](/works/yadoa/faq/)
- App Store: [Download on the App Store](https://apps.apple.com/app/id6835818369)
