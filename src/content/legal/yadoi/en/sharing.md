---
app: Yado Items
title: Third-Party Sharing List
updated: 2026-12-18
effective: 2026-11-26
---

This list is part of our [Privacy Policy](/legal/yadoi/privacy/). It covers every case in which the App provides personal information to third parties or has it processed by service providers, and every third-party library in the App.

When the list changes, we update this page and the date at the top. **If we add a new recipient, we will ask for your permission again before you next use the related feature.**

## 1. Sign-in

| Third party | Operator | When | Information | Notes |
| --- | --- | --- | --- | --- |
| Sign in with Apple | Apple Inc. | When you choose Sign in with Apple | Apple account identifier; the name and email address you agree to share (which may be an Apple relay address) | Apple verifies your identity and provides this information to our sign-in service |

This service is covered by [Apple's Privacy Policy](https://www.apple.com/legal/privacy/).

Photo cutout, framing and recognition in the App use the image recognition built into iOS. **They run entirely on your device and nothing is sent to Apple or any third party.**

## 2. Service providers (cloud)

| Provider | Operator | Purpose | Information | Location |
| --- | --- | --- | --- | --- |
| Tencent Cloud (servers) | Tencent Cloud Computing (Beijing) Co., Ltd. (a Chinese company; the service in the US region is provided by its overseas affiliates) | Running our servers, database and sign-in service | Account information, synced items and categories, Data Linking authorization records, server logs | Santa Clara (Silicon Valley), California, United States |
| Tencent Cloud Object Storage (profile photos) | Tencent Cloud Computing (Beijing) Co., Ltd. (a Chinese company; the service in the US region is provided by its overseas affiliates) | Stores the profile photo you set in Yado Asset for the same Yado account; this App only reads it to display it | Profile photo | California (Silicon Valley), United States |
| Alibaba Cloud DirectMail | Alibaba Cloud Computing Co., Ltd. | Sending verification-code emails for signing in, signing up and resetting your password | Your email address, the verification code | China |

Daily backups are kept on the server itself in the United States and on our own devices in the United States, and are not given to any other third party. These cloud providers supply infrastructure on our instructions and do not use your information for their own purposes. Item photos are not uploaded, so they are not included.

## 3. Third-party libraries (SDKs) in the App

These libraries are all open-source software that runs only on your device and **sends no data to any third party**.

| Library | Provider | Purpose | Information |
| --- | --- | --- | --- |
| Logto Swift SDK | Silverhand Inc. (open-source project Logto) | Connects to our own sign-in service to sign you in and keep you signed in | Sign-in tokens, sent only to our own sign-in service |
| JOSESwift | airsidemobile (open-source project) | Verifies sign-in tokens | Sign-in tokens, processed only on your device |
| KeychainAccess | kishikawakatsumi (open-source project) | Stores sign-in tokens in the iOS Keychain | Sign-in tokens, processed only on your device |
| Lottie | Airbnb (open-source project) | Plays animations in the App | No personal information |

The App has **no** analytics, crash-reporting, advertising or push notification SDKs.

## 4. Between Yado apps

Yado Items and Yado Asset are developed and operated by the same developer, and a Yado Asset account on our US servers is the same Yado account as in the App, so data moving between them is **not provided to a third party**. We still list it here so you know what moves between the two apps.

| Read by | Information read | Purpose | How to stop it |
| --- | --- | --- | --- |
| Yado Asset | Total purchase price of in-use items and of retired items, and item counts (with and without a purchase price) | Showing item value on Yado Asset's Accounts screen and, if you choose, counting it in your net worth | Revoke under Profile → Data Linking in Yado Asset |

- Yado Asset reads these totals through the Yado shared service only after you **authorize it** under Profile → Data Linking in Yado Asset; without authorization, nothing is read;
- It **does not read** item names, photos, categories, notes or other details;
- You can revoke the authorization at any time in the same place, after which nothing more is read;
- Yado Asset accounts on our Guangzhou servers (App Store region mainland China when you signed in or signed up) can't use Data Linking for now;
- The two apps share one Yado account, so the nickname and profile photo you set in Yado Asset appear on the profile pages of both apps; this is not Data Linking and needs no authorization.

## 5. Services used by our website

The items below have nothing to do with the App itself. They are involved only when you open the documents on our website:

| Service | Operator | When | Information | Location |
| --- | --- | --- | --- | --- |
| Alibaba Cloud (website hosting) | Alibaba Cloud Computing Co., Ltd. | You open the support page, Privacy Policy, Terms of Use or this list on `my.yadoapp.top`, in the App or in a browser | Your IP address, browser and system information, the time and the page requested | Mainland China |
| Vercel (website hosting) | Vercel Inc. | You open the corresponding pages on `my.yado1225.top`, in the App or in a browser | Your IP address, browser and system information, the time and the page requested | United States (served through a global network) |

These pages contain no analytics, advertising or tracking code and set no cookies. These providers only host our website as part of their services.
