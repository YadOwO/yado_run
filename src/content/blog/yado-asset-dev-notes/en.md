---
title: "Why I Built a Ledger That Listens: Yado Asset Dev Notes"
description: "Why I built Yado Asset, an iOS 18 voice expense tracker and net-worth ledger centered on accounts, with iOS speech recognition (audio never sent to our servers), local-first storage, and clear privacy boundaries."
published: 2026-12-18
product: yadoa
tags:
  - Yado Asset
  - iOS
  - Voice Expense Tracker
  - Net Worth
  - Indie Dev
---

My reason for building a bookkeeping app was simple: I couldn't stick with one myself.

It wasn't that I didn't want to track my spending—it was the friction. After paying for something, you open an app, tap plus, pick a category, pick an account, type the amount, and confirm. Five or six steps per entry. Whenever life got busy, I told myself I would log it later, and later never came. Worse, even after logging transactions for months, I still couldn't answer the most basic questions: how much is left in each account, and what is my actual net worth?

So when I started building Yado Asset, I set two rules: **the home screen is the ledger itself, and everything centers on accounts and net worth.**

## One sentence, multiple entries

I wanted logging an expense to feel effortless enough that it never takes willpower. Hold the microphone and say *"Lunch 32, taxi 28"*—it splits the sentence into two entries, assigns categories, and records them into the right accounts. When you can't speak, you can type, scan a receipt, or import Alipay and WeChat Pay bills. Made a mistake? No digging through lists—one sentence lets you edit, delete, or query past entries.

The very first screen you see is your ledger. Cash, debit cards, credit cards, virtual accounts, investments, liabilities, and receivables live in one place, with net worth totaled directly on the Accounts tab. Subscriptions and recurring entries sit alongside them, reminding you before renewals and logging rent or salary automatically on schedule.

## Hard privacy boundaries

I drew a few firm lines around privacy from day one:

- **Works without an account**: Core manual bookkeeping, accounts, net worth, charts, and local backup export all work on-device without signing in, and your data stays on your phone by default.
- **Cloud sync is off by default**: Even if you sign in, nothing uploads automatically—you choose whether to turn sync on.
- **Your recordings never reach our servers**: Speech-to-text is handled by iOS: on-device on supported iPhones, or by Apple on older devices without on-device dictation. Your voice recordings are never sent to or stored on our servers; only the resulting text or a receipt photo you choose is sent for AI parsing.

## Clear boundaries for AI & Plus

Without signing in, each device gets 5 tries of AI bookkeeping. After that, signing in lets you use AI Points, which you can also earn via daily check-ins. Yado Asset Plus includes 300 monthly AI Points and unlocks category breakdowns, asset analytics, foreign-currency entries, and unlimited subscription and recurring rules—while core bookkeeping stays unlocked.

For the visual design, I chose the feel of paper and ink. Tracking your finances is something you stick with for years, so it helps when the space feels calm every time you open it.

---

Yado Asset is now available on the App Store, including China mainland (iPhone, iOS 18+). If anything feels rough or gets in your way, let me know—the best part of indie development is that every piece of feedback goes straight to the person building it.

- Product page: [Yado Asset](/works/yadoa/)
- FAQ & privacy details: [Yado Asset FAQ & Specs](/works/yadoa/faq/)
- App Store: [Download on the App Store](https://apps.apple.com/app/id6835818369)
