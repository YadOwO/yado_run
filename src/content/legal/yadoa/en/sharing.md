---
app: Yado Asset
title: Third-Party Sharing List
updated: 2026-12-30
effective: 2026-11-09
---

This list is part of our [Privacy Policy](/legal/yadoa/privacy/). It covers every case in which the App provides personal information to third parties or has it processed by service providers, and every third-party library in the App.

When the list changes, we update this page and the date at the top. **If we add a new recipient, we will ask for your permission again before you next use the related feature.**

## 1. AI model providers

AI bookkeeping needs a large language model to understand what you say and the images you send. Depending on the model tier you choose, the request (for example, whether it includes an image) and each provider's availability, we use one or more of the providers below. **We will ask for your explicit permission before you first use AI bookkeeping. If you don't use AI bookkeeping, none of your ledger content is sent to these providers (except the subscription icon lookup when you're signed in, which may send only a subscription name, and the AI format check when importing bills; see "Subscription icon lookup" and "Importing bills from other apps" below).**

**What is sent** (the same for every provider):

- The text of what you said or typed, and images you send;
- Your account list (name, type, balance, whether inactive) and category list;
- The habits the App remembers for you: merchant names you have corrected or chosen a category or account for (up to 40), payment methods (up to 20, only when you send images), and the category and account for each, not including amounts or dates;
- The context of the conversation, including transactions, recurring rules and subscriptions the AI looked up to answer you;
- The current time, time zone and App language.

**Never sent:** your account ID, nickname, email, device identifier or IP address. Our server sends the information over an encrypted connection; the provider uses it to produce the result and processes it under its own terms and privacy policy.

Which providers we use depends on the region of your App Store account when you signed in or signed up (or, when trying it without an account, its current region): **accounts in mainland China use only the providers in China: Alibaba Cloud Model Studio or the DeepSeek Open Platform, depending on the model you choose and our settings; accounts in all other regions use OpenRouter (United States), including when the DeepSeek model is chosen.** The same list applies to members and non-members, and agreeing once covers all of the providers and models below.

**Under its own terms, the DeepSeek Open Platform may use de-identified content and replies to train and improve its models.** If you don't agree, you can leave AI bookkeeping off; manual entry and other features are not affected. The notice you agreed to before either didn't list DeepSeek or said content goes to DeepSeek only when a member chooses the DeepSeek model, so after you update the App, accounts in mainland China will be asked to agree again before the next use of AI.

OpenRouter forwards each request to a host that runs the model. We only allow hosts that don't keep request content beyond processing it and don't use it to train models; these hosts may be in the United States or in other countries or regions.

| Provider | Operated by | Location | Used for users in | Website |
| --- | --- | --- | --- | --- |
| Alibaba Cloud Model Studio (Bailian) | Alibaba Cloud Computing Co., Ltd. | China | Mainland China | [aliyun.com](https://www.aliyun.com) |
| DeepSeek Open Platform | Hangzhou DeepSeek Artificial Intelligence Basic Technology Research Co., Ltd. | China | Mainland China | [deepseek.com](https://www.deepseek.com) |
| OpenRouter | OpenRouter, Inc. | United States | Outside mainland China | [openrouter.ai](https://openrouter.ai) |

In mainland China, AI services are powered by Qwen (Algorithm Filing No.: **网信算备330110507206401230035号**) and DeepSeek (Algorithm Filing No.: **网信算备110108970550101240011号**).

### Help Improve AI

If you turn on Help Improve AI, or agree to attach a sentence when you give a thumbs-down, **the sentences the AI got wrong** are kept on our servers. The AI providers above rewrite them as practice questions and have the model that made the mistake try again: Alibaba Cloud Model Studio for mainland China accounts (and DeepSeek Open Platform if that sentence was handled by DeepSeek), OpenRouter for all other regions. **What is sent does not include your account ID, images, balances or the last four digits of bank cards; account names you made up, card numbers and phone numbers have already been masked on your phone.** For what is kept, for how long, and how to withdraw, see section 1 of the [Privacy Policy](/legal/yadoa/privacy/).

### Subscription icon lookup

When you're signed in and open the Subscriptions page, our server looks up icons for subscriptions not looked up yet. **Only the subscription name and the App Store region code are sent** (and when you tap "Wrong icon", only that subscription's name), with no amount, dates or account ID; nothing is sent in offline mode. The icon library only remembers names, not which user had them.

| Recipient | Operated by | Purpose | Notes |
| --- | --- | --- | --- |
| Our server (yado_ai) | Us | Checks our own icon library first | The same regional server as AI bookkeeping above |
| Apple App Store search and image CDN (mzstatic.com) | Apple Inc. | Search when the library has no match; download icon images | Covered by Apple's Privacy Policy |
| Alibaba Cloud Model Studio (Bailian) / OpenRouter | As above | Identifies the service name when search finds nothing | Always Alibaba Cloud Model Studio for accounts in mainland China, OpenRouter for all other regions |

### Importing bills from other apps

When you import bills from WeChat, Alipay or other bookkeeping apps, the file is read and converted on your device. Only when the App doesn't recognize the format, or needs merchant names to pick categories, our server sends the following to the AI provider above (used by region, same as AI bookkeeping): **at most the first 30 lines of the file as written, the values of a few category columns, merchant names that need a category with the item description from their first appearance, your category list, ledger currency and App language.** The whole bill and your account ID are not sent, and our server doesn't keep this content after processing.

## 2. Sign-in and system services

| Third party | Operated by | When | Information | Notes |
| --- | --- | --- | --- | --- |
| Sign in with Apple | Apple Inc. | When you choose to sign in with Apple | Your Apple identifier, and the name and email you choose to share (which may be an Apple relay address) | Apple verifies your identity and provides this information to us |
| Apple speech recognition | Apple Inc. | Voice bookkeeping on devices or iOS versions without on-device recognition | Your speech | Sent by iOS directly to Apple; we are not involved and never receive the audio |
| Free-trial abuse prevention (DeviceCheck) | Apple Inc. | When you try AI bookkeeping without an account | A one-time device token from Apple DeviceCheck; a "used up" marker when the trial runs out | Apple confirms the request comes from a genuine Apple device and keeps whether the trial is used up for that device; Apple doesn't tell us who the device belongs to |
| In-app purchases | Apple Inc. | When you buy points or become a member in the App | A randomly generated purchase identifier (contains none of your account information); payment details are handled by Apple and never reach us | Apple handles payment through the App Store and uses the identifier to tell which account a purchase belongs to |

These services are covered by [Apple's Privacy Policy](https://www.apple.com/legal/privacy/).

## 3. Service providers (cloud)

Which set of servers you use depends on the region of your App Store account when you sign in or sign up. The two sets don't share accounts or data; see section 4 of our [Privacy Policy](/legal/yadoa/privacy/).

| Service provider | Operated by | Purpose | Information | Location |
| --- | --- | --- | --- | --- |
| Alibaba Cloud (servers, database, object storage) | Alibaba Cloud Computing Co., Ltd. | Mainland China App Store accounts: runs our servers, database and sign-in service, and holds daily backups | Account information, Sync data, AI point and membership records, announcement records, feedback (including images), Data Linking authorization records, content check records for nicknames and profile photos, server logs | Guangzhou, Guangdong, China |
| Tencent Cloud (servers) | Tencent Cloud Computing (Beijing) Co., Ltd. (a Chinese company; the service in the US region is provided by its overseas affiliates) | App Store accounts in all other regions: runs our servers, database and sign-in service | Account information, Sync data, AI point and membership records, announcement records, feedback (including images), Data Linking authorization records, server logs | Santa Clara (Silicon Valley), California, United States |
| Alibaba Cloud DirectMail | Alibaba Cloud Computing Co., Ltd. | All regions: sends verification-code emails for signing in, signing up and resetting your password | Your email address, the verification code | China |
| Alibaba Cloud Object Storage (profile photos) | Alibaba Cloud Computing Co., Ltd. | Mainland China App Store accounts: stores the profile photo you set | Profile photo | Guangzhou, Guangdong, China |
| Tencent Cloud Object Storage (profile photos) | Tencent Cloud Computing (Beijing) Co., Ltd. (a Chinese company; the service in the US region is provided by its overseas affiliates) | App Store accounts in all other regions: stores the profile photo you set | Profile photo | California (Silicon Valley), United States |
| Alibaba Cloud Content Moderation | Alibaba Cloud Computing Co., Ltd. | Mainland China App Store accounts: checks nicknames and profile photos for illegal content when you change them | Nickname text (without your account ID); profile photo (sent as a temporary download link that expires within minutes; the link contains your account ID) | China |

Daily backups for accounts in all other regions are kept on the server itself in the United States and on our own devices in the United States, and are not given to any other third party. These cloud providers supply infrastructure on our instructions and do not use your information for their own purposes.

## 4. Third-party libraries (SDKs) in the App

These are open-source libraries that run on your device and **send no data to any third party**.

| Library | Provided by | Purpose | Information |
| --- | --- | --- | --- |
| Logto Swift SDK | Silverhand Inc. (Logto open-source project) | Connects to our own sign-in service and keeps you signed in | Sign-in tokens, sent only to our own sign-in service |
| JOSESwift | airsidemobile (open-source project) | Verifies sign-in tokens | Sign-in tokens, processed on device only |
| KeychainAccess | kishikawakatsumi (open-source project) | Stores sign-in tokens in the iOS Keychain | Sign-in tokens, processed on device only |
| TOCropViewController | TimOliver (open-source project) | Crops the image when you change your avatar | The image you pick, processed on device only |

The App has **no** analytics, crash reporting, advertising or push notification SDKs.

## 5. Between Yado apps

Yado Asset and Yado Items are developed and operated by the same developer, and a Yado Asset account on our US servers is the same Yado account as in Yado Items, so data moving between them is **not provided to a third party**. We still list it here so you know what flows between the two apps.

| Source app | Information read | Used for | How to revoke |
| --- | --- | --- | --- |
| Yado Items | The total purchase price of in-service items and of retired items, and the number of items (those with a purchase price and those without) | Showing the item value on the Accounts page of Yado Asset and, according to your settings, including it in your net worth | Revoke in Yado Asset in Data Linking (under Profile) |

- Only after you **authorize it yourself** in Yado Asset in Data Linking (under Profile) does Yado Asset read these totals, through the shared Yado services; if you don't authorize, nothing is read;
- Item names, photos, categories and other details are **never read**;
- You can revoke at any time in the same place, and nothing is read after that;
- Accounts on our Guangzhou servers (App Store region mainland China when you signed in or signed up) can't use Data Linking for now;
- On our US servers the two apps share one Yado account, so the nickname and profile photo you set in Yado Asset appear on the profile pages of both apps; this is not Data Linking and needs no authorization.

## 6. Services used by our website

The items below have nothing to do with the App itself. They are involved only when you open the documents on our website:

| Service | Operator | When | Information | Location |
| --- | --- | --- | --- | --- |
| Alibaba Cloud (website hosting) | Alibaba Cloud Computing Co., Ltd. | You open the support page, a how-to guide, the Privacy Policy, Terms of Use or this list on `my.yadoapp.top`, in the App or in a browser | Your IP address, browser and system information, the time and the page requested | Mainland China |
| Vercel (website hosting) | Vercel Inc. | You open the corresponding pages on `my.yado1225.top`, in the App or in a browser | Your IP address, browser and system information, the time and the page requested | United States (served through a global network) |

These pages contain no analytics, advertising or tracking code and set no cookies. These providers only host our website as part of their services.
