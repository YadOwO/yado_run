---
app: Yado Items
title: Privacy Policy
updated: 2027-01-02
effective: 2026-11-26
---

Yado Items ("the App") is an app for keeping a record of the things you own, developed and operated by the independent developer **YU JUNJIE** ("we", "us"). This policy explains in plain language what we collect, why, where it is stored, how long we keep it, who we share it with, and how you can control it.

**Please pay particular attention to the parts in bold.** If you have any questions, contact us using the details at the end.

## The short version

- **You can use every feature without signing in, and your items stay on your phone by default.**
- Your items and categories are synced to our servers only if you sign in with a Yado account.
- **Item photos stay on your device and are never uploaded to our servers.** Photo cutout and recognition happen on your device.
- The App has no third-party analytics, crash-reporting or advertising SDKs. We don't track you. **We do not sell or share your personal information.**
- You can export a backup, delete items or delete your account in the App at any time.

## 1. What we collect and why

Every feature of the App (items, categories, statistics, timeline, achievements, themes, warranty reminders and backup export) works without signing in. Your data then stays on your device and **we receive nothing**. If your device region is mainland China, the App asks whether to go online the first time you open it and **does not connect to the internet until you agree**; all of these features still work if you stay offline. Seeing prices, buying and restoring the Full Version need the internet, so the App asks again at that point. Below is what is processed when you sign in or use specific features.

### Account (optional)

Signing in lets you sync your items across devices, restore them on a new one, and send us feedback. The App uses a **Yado account**, the same account as in our other app, Yado Asset. Which servers hold your account depends on your App Store region when you sign in or sign up (see section 4): Guangzhou for mainland China, and the United States for all other regions. You can choose:

- **Sign in with Apple**: our sign-in service receives an account identifier from Apple and, if you agree on Apple's screen, your name and email address (if you choose "Hide My Email", we receive an Apple relay address instead).
- **Username and password**: you set them on our sign-in page. The password is stored only as a one-way hash in the sign-in service; the App itself never sees it.
- **Email**: you can sign up with your email, sign in with a code sent to your email, or reset your password by email. We collect your email address and send verification-code emails to it.

When you sign in, a random account ID is created, which our services use to tell users apart. You can also set a **nickname**. **For accounts in mainland China, your nickname is checked by Alibaba Cloud Content Moderation for illegal content before it is saved (see section 3)**; if it doesn't pass, it isn't saved. We record the result of each check (time, whether it passed and the risk category), but not the nickname itself. Accounts in other regions are not checked. Your profile page also shows the **profile photo** set in Yado Asset for the same account: it is kept in our object storage (Alibaba Cloud in Guangzhou for accounts in mainland China, Tencent Cloud in the United States for accounts in other regions), and the App reads its address through the sign-in service to display it; the App does not upload profile photos. We run our own sign-in service and don't use another company's account system (when you use Sign in with Apple, Apple verifies your identity; verification-code emails are sent for us by Alibaba Cloud DirectMail, see section 3).

**Your nickname, profile photo address and email address are kept in the Yado account sign-in service; the App's server doesn't store them.** Our servers use your account ID to tell which account your synced items and categories, feedback and other content belong to. See section 4 for how long each type of information is kept.

### Sync (on automatically when signed in)

When you are signed in, the App syncs your items and categories to our servers. The first time you sign in, the items and categories already on your device are uploaded to your account. We upload:

- **Items**: name, category, icon type (emoji, built-in icon, photo or cutout), icon value, status (in use, retired, sold), favorite flag, note, purchase price, sale price, purchase date, sale date, warranty end date, and when the item was created, changed or deleted;
- **Categories**: name, sort order, and when the category was created, changed or deleted.

**Item photos are not uploaded.** When an item's icon is a photo or cutout, we upload only the photo's file name (a random string) and its framing point. The photo itself stays on your device, so it won't appear if you sign in on another device. Achievements, themes and showcase settings are not uploaded either.

**This data is encrypted in transit but not end-to-end encrypted on our servers, which means we are technically able to access it.** We use it only to provide sync and will not view, analyze or use it for anything else, except to investigate a problem you report or as required by law.

When you delete an item or category in the App, it disappears from all your devices and the server record is marked as deleted; **it is erased completely when you delete your account**. When you sign out, the items and photos on your device are cleared. Your items and categories stay in your account and come back when you sign in again, but **photos are not uploaded and can't be recovered, so export a backup first**.

### Photos and on-device recognition

You can take a photo or pick one from your library as an item icon. Photos are stored in the App's storage on your device. The App uses the image recognition built into iOS to **cut out the item, choose the framing**, and detect whether a photo shows a car (to unlock an achievement). **All of this runs on your device without going online. Item photos are never sent to us or to any third party.**

### Warranty reminders

If you enter a warranty end date, the App schedules a local notification on your device to remind you before it ends. The notification includes the item name and is shown by iOS on your device **without going through our servers**. You can turn reminders off in the App's reminder settings or in iOS Settings.

### Backup export

You can export a backup file from the Profile tab. It contains your items, categories, photos, achievements and theme settings. You save or send it yourself through the iOS share sheet, and **we never receive it**. The backup file is not encrypted, so keep it safe.

### Data Linking with Yado Asset (off by default)

If you also use our app Yado Asset, you can authorize it in Data Linking (under Profile) in Yado Asset to show the value of your items on its Accounts screen. **Nothing is read unless you authorize it in Yado Asset.** Once you do:

- Yado Asset reads, through your Yado account, your **total purchase price of items** (in-use and retired separately) and your **item counts** (with and without a purchase price);
- **It does not read item names, photos, categories, notes or other details**;
- Our servers don't store these totals. They keep only the authorization record (when you authorized and revoked) until you delete your account;
- You can revoke the authorization at any time in Data Linking (under Profile) in Yado Asset, after which nothing more is read.

### Feedback

When you are signed in and send us feedback in the App, we receive what you write, along with the App version, iOS version, device model and App language, so we can look into the problem and reply. **Your item data is not attached automatically.**

**We may also message you first in the feedback chat**, for example to ask about a problem you ran into or to tell you how it was resolved. We don't use it for advertising. When you open the feedback page and see our messages, we record which ones have been read and when, so we know whether you have seen them.

You can attach images to your feedback (up to 4 per message). We only receive the ones you pick. They are compressed on your device before upload, which also removes extra information such as where a photo was taken. Images are stored in our database with no public link; only you and we can view them, and we use them only to look into the problem you reported. **Screenshots may show prices or notes, so please cover anything you don't want us to see before sending.**

### Server logs

To keep our services secure and stable, troubleshoot problems and meet legal log-retention requirements, our servers keep access logs including **IP address, time, the endpoint requested, the result and how long it took**; some logs also include your account ID. **Logs don't contain item names, notes, prices or other item content.**

### Device permissions

The App asks for a permission only when you use the related feature, and you can turn it off at any time in iOS Settings.

| Permission | Used for | If you don't allow it |
| --- | --- | --- |
| Camera | Taking a photo of an item to use as its icon | You can still pick a photo from your library or use an emoji or built-in icon |
| Notifications | Reminding you before a warranty ends | You won't get warranty reminders |

**About your photo library**: the App uses the iOS photo picker, which only gives the App the photos you choose. It can't see the rest of your library, so it doesn't need photo library permission.

### In-app purchases

The App can be used for free, and also offers a Full Version as a one-time purchase.

- **Purchases, payment and refunds are all handled by Apple through the App Store.** We never receive your payment method, Apple Account or contact details;
- The App uses Apple's StoreKit to get prices from the App Store, make purchases and check whether you have bought the Full Version. Purchase records are signed by Apple and verified on your device, **without going through our servers**, and are not linked to your Yado account;
- The App records on your device when you first reach the Home screen, only to work out how long the new-user price remains available. This is not sent to anyone;
- Apple gives us sales reports (for example, how many were sold and the proceeds in each country or region). These reports contain nothing that identifies you.

Purchase information is handled by Apple under [its privacy policy](https://www.apple.com/legal/privacy/).

### What we don't do

- We don't collect your contacts, location, health data, clipboard or advertising identifier (IDFA);
- We don't upload your item photos;
- We don't track you across apps or websites, build profiles or show personalized ads;
- The App has no third-party analytics, crash-reporting or advertising SDKs;
- **We do not sell your personal information.**

## 2. Sensitive information

The App doesn't ask you for sensitive personal information. Note that notes you write and photos you take may contain sensitive content (for example, IDs or receipts). **Item photos stay on your device, but notes are uploaded when you sync, and images you attach to feedback are uploaded to us**, so write only what you're comfortable with.

**Personal information of children under 14 is sensitive personal information under Chinese law. The App is not intended for children under 14.**

## 3. Sharing

### Third parties we provide data to

We provide your information to third parties only in the cases below. See the [Third-Party Sharing List](/legal/yadoi/sharing/) for each recipient, what it receives and why.

- **Apple**: when you use Sign in with Apple, Apple verifies your identity and provides the information you agree to share to our sign-in service. When you view prices, buy or restore the Full Version, Apple handles your payment details and purchase records directly; we never receive your payment details or Apple Account.
- Other than this, the App does not provide your personal information to any third party.

**If we add a new recipient, we will update the list and ask for your permission again before you next use the related feature.**

### Service providers

We use two separate sets of servers, depending on your App Store region when you sign in or sign up:

- **Mainland China**: our servers, database and sign-in service run on **Alibaba Cloud** in Guangzhou, Guangdong, China;
- **All other regions**: our servers, database and sign-in service run on **Tencent Cloud** in Santa Clara (Silicon Valley), California, and your data is stored in the United States. **Tencent Cloud, which provides these servers, is a Chinese company** (our contract is with Tencent Cloud Computing (Beijing) Co., Ltd., and the service in the US region is provided by its overseas affiliates).

In addition, for all regions, verification-code emails for signing in, signing up and resetting your password are sent for us by **Alibaba Cloud DirectMail** in China, so your email address is transferred to China.

The profile photo you set in Yado Asset is stored in object storage: on **Alibaba Cloud** in Guangzhou, Guangdong, China for accounts in mainland China, and on **Tencent Cloud** in California (Silicon Valley), United States for accounts in other regions. When an account in mainland China changes its nickname, we use **Alibaba Cloud Content Moderation** (in China) to check it for illegal content. We send the nickname text, without your account ID.

These cloud providers supply infrastructure on our instructions and do not use your information for their own purposes.

### Third-party SDKs

The App uses only four open-source libraries: Logto Swift SDK, JOSESwift and KeychainAccess (for signing in and storing sign-in tokens securely) and Lottie (for playing animations). They run only on your device and **send no data to any third party**. See the list for details.

The sign-in page opens in an in-app browser and uses cookies to keep your sign-in session. These cookies are used only for signing in.

### Disclosure and transfer

We will not disclose your personal information publicly unless you give separate consent or the law, a court or a government authority requires it. If the App is taken over by another operator through a merger, transfer or similar event, we will tell you the recipient's name and contact details and require it to keep following this policy; if it changes the purpose or method of processing, it will ask for your consent again.

## 4. Where and how long we store data

**Location**: your account and data are kept on one of two separate sets of servers, depending on **your App Store region when you sign in or sign up**:

| Your App Store region | Servers, database and sign-in service | Daily backups |
| --- | --- | --- |
| Mainland China | Alibaba Cloud, Guangzhou, Guangdong, **stored in the People's Republic of China** | Alibaba Cloud's servers and object storage in Guangzhou |
| All other regions | Tencent Cloud, Santa Clara (Silicon Valley), California, **stored in the United States** | The server itself in the United States and our own devices in the United States |

Accounts and data are not shared between the two: an account registered on one can't sign in on the other, and we don't currently offer migration between regions.

Exception: **Yado accounts registered before December 3, 2026** (very few) temporarily have a copy of the account and data on both sets of servers. The two copies change separately from then on and are no longer synced. **We will later delete the copy you don't use.**

**Cross-border transfers**: whichever servers hold your account, verification-code emails for signing in, signing up and resetting your password are sent through Alibaba Cloud DirectMail in China, so your email address is transferred to China. If your account is on our US servers and you are outside the United States, your information is transferred to the United States for storage and processing, and data protection laws in the United States may differ from those where you live.

**Retention**: we keep your information only as long as needed:

| Information | How long |
| --- | --- |
| Items, categories, photos, achievements and settings on your device | On your device, under your control; items, categories and photos on the device are cleared when you sign out |
| Full Version purchase records | Kept by Apple, with a copy kept on your device by iOS, under Apple's rules |
| Items and categories synced to our servers (including deleted records) | Until you delete your account |
| Account information, nickname and profile photo | Until you delete your account |
| Content checks on nicknames (mainland China accounts only) | 180 days; deleted with your account |
| Feedback | Text and read records: until you delete your account. Images: 180 days, or until you delete your account if sooner |
| Data Linking authorization record | Until you delete your account |
| Server logs | 6 months |

After that, we delete or anonymize your information. Database backups are overwritten by newer backups at the end of each backup cycle. After you delete your account, we keep your account ID and the deletion time only to stop a deleted account from writing data again.

## 5. Security

- All network traffic uses HTTPS (TLS);
- Sign-in tokens are kept in the iOS Keychain, and passwords are stored only as one-way hashes;
- Servers expose only the ports they need, the database is not reachable from the internet, and only the developer has administrative access;
- Each service can access only its own data; the data link between Yado Items and Yado Asset only transfers totals, never item details;
- We minimize data: for example, item photos are never uploaded, and the App's server doesn't store your nickname or email address.

No system is perfectly secure, and **sync data is not currently end-to-end encrypted**. If a security incident affects your personal information, we will tell you promptly, as required by law, through the App or by email, including what happened, its possible impact, what we have done and what you can do.

## 6. Your choices and rights

- **Access and copy**: your items are always visible in the App, and you can **export a backup file** from the Profile tab for a complete copy.
- **Correct**: edit items, categories and your nickname directly in the App.
- **Delete**: delete any item or category in the App.
- **Withdraw consent**: sign out (the App then stops sending us your data), revoke Data Linking in Yado Asset, or revoke permissions in iOS Settings, at any time. This doesn't affect processing done before.
- **Delete your account**: delete your Yado account in the App's Settings. You sign in once more first so we can confirm it's you. We then delete, or anonymize, your account information (including your nickname and profile photo), all items and categories synced to our servers (including deleted records), your feedback (including images), your Data Linking authorization record and content check records. **All Yado apps share one Yado account: once deleted, it can't be used to sign in to any Yado app, and its cloud data and AI points in Yado Asset are deleted too. This cannot be undone, so export anything you want to keep first.** For the items and photos on your device, you choose whether to keep or erase them when you delete your account.
- **Ask and complain**: contact us for an explanation of this policy or how we handle your data.

For anything you can't do in the App, contact us using the details below. We will respond within **15 business days** after verifying your identity.

## 7. Children

**The App is not intended for children under 14.** If you are under 14, please don't sign in or use features that require personal information. If you are between 14 and 18, please use the App with your parent's or guardian's consent and guidance.

If we learn that we have collected personal information from a child under 14 without a guardian's consent, we will delete it as soon as possible. Parents and guardians with questions can contact us.

## 8. Additional information for users in the United States

- **Categories of personal information** we collect are described in section 1: identifiers (account ID, IP address), personal information you provide (name, email, username, nickname, feedback messages and the images you attach), device information sent with feedback (device model, iOS and App version, App language), which of our feedback messages you have read and when, the item records you sync (including purchase and sale prices and notes) and, if you turn on Data Linking in Yado Asset, item purchase-price totals and item counts.
- **We do not sell or "share" personal information** for cross-context behavioral advertising, and we have not done so in the past 12 months. We do not use sensitive personal information to infer characteristics about you.
- **Your rights**: depending on your state, you may have the right to know, access, correct and delete your personal information, and to obtain a portable copy. You can exercise most of these in the App, or by emailing us. You may use an authorized agent; we may ask you to verify your identity. **We will not discriminate against you for exercising your rights.**
- **Do Not Track**: the App does not track you across third-party websites or apps, so Do Not Track signals don't change how it works.
- **Data location**: if your App Store region is not mainland China, your information is stored in the United States; the email address used for verification codes is processed in China, as described in section 4.

## 9. Changes to this policy

We may update this policy when features or laws change. We will post the new version on this page and update the date at the top. **If a change significantly affects the purpose, method or scope of processing, we will notify you prominently in the App, for example with a pop-up, and ask for your consent again where required.**

## 10. Contact us

- Data controller: YU JUNJIE (independent developer)
- Email: yado.support@gmail.com

We will reply within 15 business days after receiving your email and verifying your identity. If you are not satisfied with our reply, you may contact your local data protection or consumer protection authority.
