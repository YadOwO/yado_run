---
app: Yado Vault
title: Privacy Policy
updated: 2026-12-09
effective: 2026-12-09
---

Yado Vault ("the App") is a private space for your photos and videos that only you can open, developed and operated by the independent developer **YU JUNJIE** ("we", "us"). This policy explains in plain language what information the App handles, where it is kept, who is involved, and how you can control it.

**Please pay particular attention to the parts in bold.** If you have any questions, contact us using the details at the end.

## The short version

- **The App collects no data from you.** Your photos and videos live on your phone and, only if you turn it on, in your own iCloud, and they are encrypted in both places. **We run no servers and can neither see nor reach them.**
- No accounts, nothing to sign up for or sign in to. No ads, no analytics, no crash reporting, and no third-party SDKs of any kind.
- **The App talks only to Apple's servers: CloudKit, after you turn on iCloud, and the App Store, for in-app purchases.** Purchases are handled by Apple, and we never receive your payment details or Apple Account; see section 1, "In-app purchases". Opening this policy or the other documents in the App loads our website in the system's Safari view; see section 1, "Viewing these documents in the App".
- **Only you know your password and recovery key. If you lose both (and Face ID unlock doesn't work either), your content cannot be recovered, and we cannot help.**

## 1. What the App handles

### Photos and videos you store

You choose photos and videos (including the motion part of Live Photos) from your photo library and store them in the App. **They are encrypted as they are imported and stored in the App's own folder on your phone. Viewing decrypts in memory only. Unencrypted temporary files exist only briefly, while a photo is being imported or when you export, share or save it back to your photo library, and are deleted as soon as that is done.** Information inside the photos, such as when and where they were taken, is kept as-is inside the encrypted data, and we cannot see it.

You can create several spaces (for example "Photos" and "Travel"). Space names are encrypted too.

### Password and Face ID

The App has its own password, unrelated to your phone's passcode or your Apple Account password. **Your phone's passcode cannot open the App.**

- The master key used for encryption is protected by your password. **We don't know your password and cannot get the master key.** The App does not store the password itself.
- Face ID is handled by iOS. **The App never receives your face data**, only whether the check passed. When Face ID is on, a copy of the master key is kept in this phone's Keychain. It can be released only after a successful Face ID check, is not included in backups, and does not move to a new phone.

### Recovery key

When you set your password, the App generates a **recovery key** on your phone for you to write down and keep. If you forget your password, you can use the recovery key to set a new one.

- **We don't store or know your recovery key.** It is never sent to us or to any third party.
- **Anyone who has your recovery key can open your vault. Keep it as carefully as your password: don't keep a photo of it in your photo library, and don't send it to anyone.**
- You can generate a new recovery key in Settings; the new one replaces the old one on this phone and in iCloud. Old device backups, and other devices that haven't updated yet, can still be opened with the old key, just like an old password; delete backups you no longer need.
- **If you lose both your password and your recovery key (and Face ID doesn't work), the contents of your vault cannot be recovered, and we cannot help.**

### iCloud (optional, off by default)

iCloud is off by default. You can turn it on under Storage in the App. When it is on:

- Your encrypted photos, videos and keybag (the master key encrypted with your password) are stored in **the private iCloud database of your own Apple Account** (CloudKit), using your own iCloud storage;
- **Photo and video contents, space names and keys are stored in iCloud encrypted, so Apple and we can't see them.** To sync, a few technical details are not encrypted: whether an item is a photo or a video, when it was moved to Recently Deleted, the keybag's version number and a random vault ID; Apple can also see how many records there are and how large they are;
- We cannot access your iCloud and don't know your Apple Account.

iCloud is provided by Apple. It is a service you use yourself, and Apple's terms and privacy policy apply to it.

### Device permissions

The App asks for a permission only when you use the related feature, and you can turn it off at any time in iOS Settings.

| Permission | Used for | If you don't allow it |
| --- | --- | --- |
| Photos (full access) | **Requested only when you choose "Delete Originals"**, and used only to delete the photos you just imported | Originals can't be deleted for you; you can delete them yourself in Photos |
| Photos (add only) | Saving a photo or video back to your photo library | You can't save back to your library, but you can still export through the share sheet |
| Face ID | Unlocking with your face | You unlock with your password only |

**About your photo library**: photos and videos are chosen with the system picker, which gives the App only the items you select. It can't see the rest of your library, so **importing needs no photo library permission**. "Save to Photos" in the disguise saves the current wallpaper to your library, also with add-only permission.

### Disguise (optional, off by default)

You can turn on Disguise in Settings. The App then opens to a wallpaper app, and Face ID or your password appears only after you do what you set up: draw a shape, or follow a sequence of changing wallpapers and tapping "About".

- The shape you draw (the coordinates of a few strokes) and your sequence (as a salted hash) **are stored only in this phone's Keychain. They are not included in backups, not stored in iCloud, and never sent to us**;
- The Disguise settings, recognition strictness and the look of the wallpaper are stored on this phone;
- The shape and sequence only lead you to the door. They play no part in encryption, and Face ID or your password is still needed behind it.

### Viewing these documents in the App

This policy, the Terms of Use and the Third-Party Sharing List are published on our website. When you open one in the App, the App loads the page from our website in the system's Safari view. **This is the only time the App visits our website.**

- The request is made by the system's Safari view, just like opening a web page in a browser: our website's hosting provider receives your IP address, browser and system information, the time and the page requested, in order to deliver the page and keep the website secure;
- These pages contain **no analytics, advertising or tracking code and set no cookies**. The App attaches no identifier and cannot see what you do in the Safari view;
- Other than this, **the App itself never sends a request to our servers**.

### In-app purchases

The App can be used for free, and also offers a paid full version (monthly or yearly auto-renewing subscriptions, or a one-time lifetime purchase).

- **Purchases, payment, renewals, cancellations and refunds are all handled by Apple through the App Store.** We never receive your payment method, Apple Account or contact details;
- The App uses Apple's StoreKit to get prices from the App Store, make purchases and check what you have bought. Transactions are signed by Apple and verified on this phone, **without going through any server of ours**;
- The App records on this phone when you first set your password, only to work out how long the new-user price remains available. This is not sent to anyone;
- Apple gives us sales reports (for example, how many were sold and the proceeds in each country or region). These reports contain nothing that identifies you.

Purchase information is handled by Apple under its privacy policy.

### Feedback

Feedback is sent by email **from your own mailbox** to yado.support@gmail.com. We receive your email address and what you write, and use them only to reply to you. The App prefills one line in the email body with the App's version and, if iCloud sync failed in the last 7 days, one line with up to 3 recent sync error codes (only the error code, the time and which step was running). They are in the body, so you can see, edit or delete them before sending. **The App does not attach your photos, videos, space names or device information to the email.** If you attach anything yourself, we use it only to handle your feedback.

### What we don't do

- We don't collect your photos, videos, contacts, location, health data, clipboard or advertising identifier (IDFA);
- There are no accounts, and we don't track you across apps or websites, build profiles or show ads;
- The App has no third-party analytics, crash-reporting, advertising or other SDKs;
- **We do not sell your personal information.**

## 2. Sensitive information

The App doesn't ask you for any personal information. The photos and videos you store may contain sensitive content (for example IDs or private photos). They are encrypted on your phone and in your own iCloud, and **we can't see or process them**.

**Personal information of children under 14 is sensitive personal information under Chinese law. The App is not intended for children under 14.**

## 3. Sharing

**The App does not provide your personal information to any third party, does not have it processed by any service provider, and contains no third-party components.** iCloud is an Apple service you use yourself, not a service provider we engage. See the [Third-Party Sharing List](/legal/yadov/sharing/) for details.

The services used by our website and mailbox (website hosting and email) are also listed there.

We will not disclose your personal information publicly unless you give separate consent or the law, a court or a government authority requires it. Because we don't have your photos, videos, password or recovery key, we could not provide them even if asked. If the App is taken over by another operator through a merger, transfer or similar event, we will tell you the recipient's name and contact details and require it to keep following this policy.

## 4. Where and how long data is kept

| Information | Where | How long |
| --- | --- | --- |
| Photos, videos, spaces and keybag (all encrypted) | The App's folder on your phone | Under your control, until you delete them or delete the App |
| The above, encrypted (only if you turn on iCloud). With "Keep in iCloud", some originals are kept only here and the phone keeps just their thumbnails | The private iCloud database of your own Apple Account | Under your control, until you delete them, subject to Apple's terms |
| Copy of the master key used for Face ID | This phone's Keychain, not included in backups | Until you turn off Face ID, your face data changes, or you delete the App |
| Disguise shape and sequence | This phone's Keychain, not included in backups | Until you turn off Disguise or delete the App |
| Recovery key | Only wherever you wrote it down | Kept by you |
| Purchase records | Apple; a copy is kept on this phone by iOS | Under Apple's rules |
| Sync error log (error codes, times and steps only; no photos or names) | The App's folder on this phone, not included in backups | Only the latest 20 entries; deleted with the App |
| Feedback emails you send us | Our mailbox | As long as needed to handle your feedback; you can ask us to delete them |

**Device backups**: like other apps on your phone, the App's encrypted data is included in iCloud Backup, computer backups and phone-to-phone transfers (as ciphertext). Deleting the App does not delete existing backups.

## 5. Security

- Photos, videos and space names are encrypted as soon as they are imported or saved. Each item has its own random key, and viewing decrypts in memory only;
- **Encryption uses only components built into Apple's operating system** (CryptoKit, CommonCrypto) with industry-standard algorithms (such as AES-256-GCM and PBKDF2-HMAC-SHA256), and no third-party cryptography libraries;
- Files are also protected by iOS Data Protection: the index, keybag and similar files can't be read while your phone is locked. Photos and videos are already encrypted; so that uploads to iCloud can continue after you lock your phone, their encrypted files can be read once the phone has been unlocked after starting up;
- When the App locks, it discards the keys and decrypted images in memory, and it covers its screen in the app switcher.

**Please mind your password's strength.** Your keybag is included in device backups and, if you turn it on, in iCloud. Anyone who gets it can try passwords offline, and the App's wait-after-wrong-attempts can't stop that. A 6-digit passcode keeps out people around you, but not someone with your backup and the right tools. To protect against that, switch to a longer alphanumeric password in Settings.

## 6. Your choices and rights

- **Access, copy and export**: your photos and videos are always visible in the App, and you can export the originals or save them back to your photo library at any time, always for free.
- **Delete**: delete any photo, video or space in the App (it goes to Recently Deleted first, for 7 days in the free version or for as long as you choose in the full version, or you can delete it permanently right away).
- **Delete all your data**: the App has no accounts, so there is no account to delete. **Deleting the App deletes all of its data on this phone.** Your data in iCloud can be deleted under Storage in the App, or under Manage Storage for iCloud in iOS Settings. Old device backups have to be deleted by you in iOS. **If you use "Keep in iCloud", deleting your iCloud data also deletes the originals kept only there.**
- **Withdraw consent**: turn off iCloud, Face ID or Disguise, or revoke permissions in iOS Settings, at any time.
- **Feedback emails**: you can ask us to access, correct or delete emails you sent us.
- **Ask and complain**: contact us for an explanation of this policy.

For anything you can't do in the App, contact us using the details below. We will respond within **15 business days**.

## 7. Children

**The App is not intended for children under 14.** If you are between 14 and 18, please use the App with your parent's or guardian's consent and guidance. The App collects no personal information from anyone; if a child under 14 has sent us a feedback email, a parent or guardian can contact us to have it deleted.

## 8. Additional information for users in the United States

- **Categories of personal information**: the App itself collects none. We receive only what you send us by email (your email address and the content of your message), and our website hosting provider receives the technical information described in section 1 when you open these documents.
- **We do not sell or "share" personal information** for cross-context behavioral advertising, and we have not done so in the past 12 months. We do not use sensitive personal information to infer characteristics about you.
- **Your rights**: depending on your state, you may have the right to know, access, correct and delete your personal information. Your content is entirely under your control in the App; for feedback emails, email us. You may use an authorized agent; we may ask you to verify your identity. **We will not discriminate against you for exercising your rights.**
- **Do Not Track**: the App does not track you across third-party websites or apps, so Do Not Track signals don't change how it works.

## 9. Changes to this policy

We may update this policy when features or laws change. We will post the new version on this page and update the date at the top. **If a change significantly affects the purpose, method or scope of processing, we will notify you prominently in the App and ask for your consent again where required.**

## 10. Contact us

- Data controller: YU JUNJIE (independent developer)
- Email: yado.support@gmail.com

We will reply within 15 business days after receiving your email. If you are not satisfied with our reply, you may contact your local data protection or consumer protection authority.
