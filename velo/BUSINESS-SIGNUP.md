# Business sign ups: traders and adverts

Nothing here is live until it is pasted into the Wix editor and published, and the pages are merged to main.

## What happens by itself

**Traders.** Form on /advertise-with-us, saved as waiting, emails to the business and to Jack. Jack approves in /trader-admin. The listing goes
live and the business is emailed. If they asked for a paid plan, they are emailed a payment link, and the plan switches on once it is paid.
Founding traders pay nothing for 2027.

**Adverts.** Form on the same page, saved with a reference such as UKAG-2027-7K3M. Jack accepts or declines in the Adverts tab. The business gets
a private booking page (/business-booking) to agree the main points, pay and send artwork. Jack approves it or asks for changes.

**Every hour** a job checks payments and sends reminders: unpaid or not agreed at 3 and 7 days, artwork missing at 5 days, season ending from
1 October 2027. After 31 October 2027 paid and founding plans go back to free and adverts are marked ended. Nothing is ever charged again by itself.

**Still by hand:** putting an approved advert into the guide pages (also the adverts included in Headliner, Display Team and Finale), taking it out after
the season, visitor stats, staff logins, show week posts, invoices and refunds.

## 1. Packages to add in the Wix editor

Code panel, Packages & Apps, npm, the plus icon, Install npm package:

- `@wix/email-transmissions`
- `@wix/get-paid`
- `@wix/essentials`

Do this first. `traders.web.js` now needs them too, so without them the traders directory, the Trader Hub and the show page traders list would stop working.

## 2. Collections

Set all four to **admin only for read, create, update and delete**. The field IDs must match exactly. Wix adds `_id` and the dates itself.

**BusinessSettings** (one row)

| Field | Type |
|---|---|
| title | Text, for example "Settings" |
| paymentsOpen | Boolean, leave it off |

**AdvertBookings**

| Fields | Type |
|---|---|
| title, reference, stage, business, contactName, contactEmail, phone, website, category, requestedPackage, message, package, note, declineNote, agreedName, termsVersion, artworkNote | Text |
| season, amount, agreeRemindCount, artworkRound, seasonNotice | Number |
| confirmedTrader, artworkReminded | Boolean |
| submittedDate, acceptedDate, agreeRemindDate, agreedDate, paidDate, artworkDate, approvedDate | Date and time |
| requestedGuides, guides, uploads, tokenHashes | Array |
| artwork | Object |

**BusinessPayments**

| Fields | Type |
|---|---|
| title, recordType, recordId, item, itemName, reference, status, linkId, linkUrl, error, paidHow | Text |
| season, amount, links, sends, remindCount | Number |
| askedDate, expires, remindDate, paidDate | Date and time |

**BusinessEmails**

| Fields | Type |
|---|---|
| title, kind, recordType, recordId, paymentId, round, toEmail, status, error | Text |
| tries | Number |
| toJack, fromPublic | Boolean |
| sentDate | Date and time |

**Traders** (already there) gets two new text fields: `planUntil` and `seasonNotice`.

## 3. Secret and sender address

- Secrets Manager: `businessAlertEmail`, the address where Jack wants his alerts. Without it they go to contactus@ukairshowguide.co.uk. Never put the private address in this repo, it is public.
- Sender Emails in the Wix dashboard: verify contactus@ukairshowguide.co.uk. Until then emails come from Wix's own no reply address, and replies still go to contactus@.

## 4. Which file goes where

| File | Where in the Wix editor |
|---|---|
| `velo/backend/business-core.js`, `business-mail.js`, `business-pay.js`, `business-jobs.js` | Backend, new .js files with the same names |
| `velo/backend/business.web.js` | Backend, new web module |
| `velo/backend/jobs.config` | Backend, Scheduled Jobs. If the site already has one, add this job to its list |
| `velo/backend/traders.web.js`, `command.web.js` | Replace what is there. Check first that the live copy matches the old one in git |
| `velo/page-code/advertise-with-us.js`, `trader-admin.js` | Replace the code on those pages |
| `velo/page-code/business-booking.js` | Code for the new page below |

**New page:** address `/business-booking`, title "Your advert booking". Open to everyone (the private code in the link is the key), hidden from the menu and from
search engines. One HTML embed with ID `html1`, set to Website address `https://jskedge1.github.io/airshow-pages/traders/booking.html`, sized like the one on /trader-hub.

## 5. Order to switch on

1. Packages, collections, secret, sender address.
2. Backend files, page code and the new page. Save and use Test Site.
3. Publish the Wix site. Payments stay closed.
4. Merge this branch so GitHub Pages serves the new pages. The Wix part must go first: the old backend would quietly turn Display Team and Finale sign ups into free ones.
5. Send one trader sign up and one advert enquiry with your own address and follow them through.
6. Read `policies.html` section 5 (Traders and Paid Plans Terms). It still says paid plans are not on sale, describes plans that renew, and its VAT wording differs from the adverts page. Put that right before taking money.
7. Check the site can take payments in the Wix dashboard, then tick `paymentsOpen` in BusinessSettings. Make a real payment for the cheapest plan yourself and refund it.
8. In trader admin, Payments and emails, press Send payment link for anyone waiting.

## 6. How to undo it

- **Stop taking money:** untick `paymentsOpen`. Links already sent still work, so switch those off in the Wix dashboard, Payment Links.
- **Stop the reminders:** remove the job from `jobs.config` and publish.
- **Go back completely:** first revert this branch on main, then paste the old `traders.web.js`, `command.web.js`, `advertise-with-us.js` and `trader-admin.js` from commit 5aa2c30 and publish. Keep the collections, they hold real bookings.

## Good to know

- **Limits:** 190 automatic emails a month (Wix gives 200), of which the public forms can use 120, and 30 a day. One address gets at most 3 form emails a day. Anything held back is listed in trader admin with a Send again button. A sign up is always saved, even if its email fails.
- **Money:** prices are in `business-core.js` and nowhere else on the server. If the amount received is different, nothing switches on and Jack is told.
- **Refunds:** refund in the Wix dashboard, then set the trader's `plan` to free by hand and leave `planUntil` as it is, so the hourly job knows you meant it.
- **Private links:** only a scrambled copy of the code is saved, so nobody can look a link up. Sending an email again makes a new link.
- **Next season:** change `SEASON`, the prices and `TERMS_VERSION` at the top of `business-core.js`. The founding price of £12 starts by itself in 2028.
- **Wording:** the main points on the booking page are copied from advertise-with-us.html. A test fails if they stop matching.

## Tests

`node --test velo/tests/`

They use pretend Wix parts held in memory, so nothing is sent or charged. These could **not** be tested without the live site: real email delivery and the sender address, a real payment link and payment,
the three packages loading in this site's editor, picture uploads (a 4 MB picture is about 5.5 MB when sent, and I found no published limit), the hourly job running, and the Wix embed itself.
