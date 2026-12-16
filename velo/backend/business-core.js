// backend/business-core.js
// The rules behind the business sign up: prices, stages, checks on what people send, the wording of every
// email, and when reminders are due. No Wix imports, so it can be tested on a Mac (see velo/tests).
// Used by business-mail.js, business-pay.js, business.web.js, business-jobs.js and traders.web.js.

import { createHash, randomBytes } from "crypto";

/* ---------- the season: change these for 2028 ---------- */

export const SEASON = { year: 2027, start: "2027-03-01", end: "2027-10-31", text: "1 March to 31 October 2027" };
export const SITE = "https://www.ukairshowguide.co.uk/";
export const PUBLIC_EMAIL = "contactus@ukairshowguide.co.uk";
const DAY = 864e5;

/* ---------- prices ---------- */

// Trader plans, the same prices as the plans on /advertise-with-us.
export const TRADER_PLANS = {
  flypast: { name: "Flypast", price: 19, advert: "" },
  headliner: { name: "Headliner", price: 49, advert: "a Guide Listing advert in one show guide" },
  team: { name: "Display Team", price: 99, advert: "a Featured Partner advert in one show guide" },
  finale: { name: "Finale", price: 249, advert: "featured adverts in every show guide for the shows you attend" }
};
const FOUNDING_PRICE = 12;
const FOUNDING_PRICE_FROM = 2028;

// Advert packages for 12 months from the day they go live. from: Jack sets the amount himself, and it can't be lower
// than this. major: the price when the guide is one of MAJOR_GUIDES. Basic listing is free and skips payment and artwork.
export const PACKAGES = {
  basic: { name: "Basic listing", price: 0, guides: 1 },
  listing: { name: "Guide Listing", price: 29, major: 49, guides: 1 },
  featured: { name: "Featured Partner", price: 99, guides: 1 },
  regional: { name: "Regional Partner", price: 249, guides: 3 },
  main: { name: "Main Website Partner", from: 699, guides: 14 }
};
// The guides where a Guide Listing is £49 rather than £29, as on /advertise-with-us.
export const MAJOR_GUIDES = ["riat", "duxford", "cosford", "eastbourne", "wales", "photography"];
// Founding partners: the first 10 local businesses pay half price for their first year. Jack ticks it when he accepts.
export const FOUNDING_PARTNERS = 10;
export const UNSURE = "Not sure yet";
// requestedPackage when someone asks for a founding partner place and the package is still to agree
export const FOUNDING_ASK = "founding";
// Names the enquiry form may send for the free listing and the founding place
const ASKED = { "Basic listing (free)": "basic", "Founding partner (half price)": FOUNDING_ASK };
export const ADVERT_MONTHS = 12;
export const ADVERT_TERM = "12 months from the day your advert goes live";

// Show ids match SHOWS in traders.web.js. Names match the buttons on the advert form.
export const GUIDES = {
  riat: "Royal International Air Tattoo",
  cosford: "RAF Cosford",
  headcorn: "Headcorn",
  duxford: "IWM Duxford",
  shuttleworth: "Shuttleworth",
  midlands: "Midlands Air Festival",
  wales: "Wales Airshow",
  eastbourne: "Eastbourne",
  clacton: "Clacton",
  "little-gransden": "Little Gransden",
  blackpool: "Blackpool",
  southport: "Southport",
  ayr: "Ayr",
  photography: "Photography guides"
};

export const BUSINESS_TYPES = [
  "Hotel, B&B or guest house", "Campsite or holiday park", "Café, restaurant or pub", "Local attraction or museum",
  "Parking or transport", "Photography or video equipment", "Other"
];
// Traders now use the trader form, but an older copy of the page may still send this
const OLD_TYPES = ["Airshow trader or vendor"];

// The six points in "Advertising terms in brief" on /advertise-with-us, word for word.
// If that section changes, change it here too and give it a new version.
export const TERMS_VERSION = "2027 version 2";
export const TERMS = [
  ["Dates", "Local business packages run for 12 months from the day they go live. Trader plans run from 1 March to 31 October 2027. Your agreement will confirm your dates."],
  ["Approval", "All listings and adverts are reviewed for suitability and relevance. I may decline one that does not fit the guides."],
  ["Your content", "You confirm that your text, images and logos are accurate and that you have the right to use them."],
  ["Labelling", "Every paid placement is marked as an advertisement and kept apart from my independent advice."],
  ["Payment", "Adverts go live once payment is received. Any VAT that applies will be shown on your invoice."],
  ["No guarantees", "I provide the agreed space. I don't guarantee traffic, clicks, enquiries, bookings or sales."]
];

export function fixShowId(id) {
  return id === "gransden" ? "little-gransden" : id;
}

// What a trader pays for one season. null means there is nothing to pay.
export function traderPrice(plan, options) {
  const p = Object.prototype.hasOwnProperty.call(TRADER_PLANS, plan) ? TRADER_PLANS[plan] : null;
  if (!p) return null;
  const o = options || {};
  if (plan === "flypast" && o.founding) return (o.year || SEASON.year) >= FOUNDING_PRICE_FROM ? FOUNDING_PRICE : null;
  return p.price;
}

// What an advert costs. Fixed packages always use the table: the major price when any of the guides is a major one,
// and half price for a founding partner. Only Main Website Partner takes Jack's amount, never halved.
export function packagePrice(id, jacksAmount, options) {
  const p = Object.prototype.hasOwnProperty.call(PACKAGES, id) ? PACKAGES[id] : null;
  if (!p) return null;
  const o = options || {};
  if (typeof p.price === "number") {
    const major = p.major && (o.guides || []).some((g) => MAJOR_GUIDES.includes(g));
    const full = major ? p.major : p.price;
    return o.founding ? Math.round(full * 50) / 100 : full;
  }
  const n = Number(jacksAmount);
  if (!Number.isFinite(n) || n < p.from || n > 20000) return null;
  return Math.round(n * 100) / 100;
}

export function pounds(n) {
  const v = Number(n) || 0;
  return "£" + (Number.isInteger(v) ? String(v) : v.toFixed(2)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/* ---------- cleaning and checking what people send ---------- */

export function clean(value, max) {
  if (typeof value !== "string") return "";
  let out = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    const control = (code < 32 && code !== 9 && code !== 10) || code === 127;
    if (!control) out += ch;
  }
  return out.trim().slice(0, max);
}

export function cleanLine(value, max) {
  return clean(String(typeof value === "string" ? value : "").replace(/\s+/g, " "), max);
}

export function cleanEmail(value) {
  // a long address is refused, never shortened: a shortened one could belong to somebody else
  const v = cleanLine(value, 1000).toLowerCase();
  if (v.length > 150) return "";
  return /^[^\s@<>,;:"'()\\]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(v) ? v : "";
}

// Web addresses are kept without https:// and shown with it added back.
export function cleanUrl(value) {
  const v = cleanLine(value, 250).replace(/^https?:\/\//i, "");
  return /^[a-z0-9.-]+\.[a-z]{2,}([/?][^\s<>"']*)?$/i.test(v) ? v : "";
}

export function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

// The forms are public, so somebody could type a web address as a "business name" to get it emailed to a stranger.
// Anything an email app might turn into a link counts: a dot with letters straight after it, anywhere in the name,
// the two other dots browsers accept, or four numbers with dots. A name like St.Mary is left out too, which does no harm.
export function safeName(name, instead) {
  const v = cleanLine(name, 80);
  const dots = v.replace(/[\u3002\uFF0E\uFF61]/g, ".");
  return !v || /:\/\/|www\.|[^\s.]\.[^\s.\d]{2}|\d\.\d+\.\d+\.\d/i.test(dots) ? instead : v;
}

// Checks the advert form. Returns { error } or { booking }.
export function checkAdvert(input) {
  const i = input || {};
  const booking = {
    business: cleanLine(i.business, 120),
    contactName: cleanLine(i.person, 100),
    contactEmail: cleanEmail(i.email),
    phone: cleanLine(i.phone, 30),
    website: cleanLine(i.website, 250),
    category: BUSINESS_TYPES.includes(i.category) || OLD_TYPES.includes(i.category) ? i.category : "",
    requestedPackage: "",
    requestedGuides: cleanGuides(i.guides),
    message: clean(i.message, 2000),
    confirmedTrader: i.trader === true
  };
  const asked = cleanLine(i.package, 40);
  if (asked === UNSURE) booking.requestedPackage = "unsure";
  else booking.requestedPackage = ASKED[asked] || Object.keys(PACKAGES).find((k) => PACKAGES[k].name === asked) || "";
  // the page sends these two as "Not sure yet" plus wanted, so that an older copy of this code still takes them
  if (booking.requestedPackage === "unsure" && (i.wanted === "basic" || i.wanted === FOUNDING_ASK)) booking.requestedPackage = i.wanted;
  if (!booking.business) return { error: "Please add your business name." };
  if (!booking.contactName) return { error: "Please add your name." };
  if (!booking.contactEmail) return { error: "Please add an email address I can reply to." };
  if (!booking.category) return { error: "Please choose your type of business." };
  if (!booking.requestedPackage) return { error: "Please choose a package, or Not sure yet." };
  if (!booking.message) return { error: "Please add a few words about your business." };
  if (i.agree !== true) return { error: "Please tick the box about approval and available space." };
  return { booking };
}

export function cleanGuides(list) {
  const ids = (Array.isArray(list) ? list : []).map((x) => fixShowId(cleanLine(x, 40)));
  return [...new Set(ids)].filter((id) => Object.prototype.hasOwnProperty.call(GUIDES, id));
}

// Checks what Jack chose when he accepts a booking.
export function checkAccept(input) {
  const i = input || {};
  const id = cleanLine(i.package, 20);
  if (!Object.prototype.hasOwnProperty.call(PACKAGES, id)) return { error: "Please choose the package." };
  const p = PACKAGES[id];
  const guides = cleanGuides(i.guides);
  if (!guides.length) return { error: "Please choose at least one guide." };
  if (guides.length > p.guides) return { error: `${p.name} covers ${p.guides === 1 ? "one guide" : "up to " + p.guides + " guides"}. Please untick some.` };
  const foundingPartner = i.founding === true && id !== "basic" && id !== "main";
  const amount = packagePrice(id, i.amount, { guides, founding: foundingPartner });
  if (amount === null) return { error: `Please set the amount for ${p.name}, from ${pounds(p.from)}.` };
  return { package: id, guides, amount, foundingPartner, note: clean(i.note, 500) };
}

// The last day of an advert: 12 months from the day it went live, less a day. Before that, or for an advert from
// before this rule, the end of the 2027 season.
export function advertUntil(r) {
  const d = r && r.approvedDate ? new Date(r.approvedDate) : null;
  if (!d || isNaN(d.getTime())) return SEASON.end;
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + ADVERT_MONTHS, d.getUTCDate()) - DAY);
  return end.toISOString().slice(0, 10);
}

export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_IMAGES = 6;
export const MAX_UPLOADS = 20;

// Checks one picture: real JPG, PNG or WEBP (by its contents, not just its name) and no more than 4 MB.
export function checkImage(dataUrl) {
  const s = typeof dataUrl === "string" ? dataUrl : "";
  const m = /^data:image\/(jpeg|png|webp);base64,/.exec(s);
  if (!m) return { error: "Please choose a JPG, PNG or WEBP picture." };
  const b64 = s.slice(m[0].length);
  if (b64.length > Math.ceil(MAX_FILE_BYTES / 3) * 4 + 4) return { error: "That picture is over 4 MB. Please try a smaller one." };
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return { error: "That picture could not be read. Please try another." };
  const buffer = Buffer.from(b64, "base64");
  if (buffer.length > MAX_FILE_BYTES) return { error: "That picture is over 4 MB. Please try a smaller one." };
  const head = buffer.slice(0, 12);
  const real = {
    jpeg: head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff,
    png: head.slice(0, 4).toString("hex") === "89504e47",
    webp: head.slice(0, 4).toString("latin1") === "RIFF" && head.slice(8, 12).toString("latin1") === "WEBP"
  };
  if (!real[m[1]]) return { error: "Please choose a JPG, PNG or WEBP picture." };
  return { buffer, mime: `image/${m[1]}`, ext: m[1] === "jpeg" ? "jpg" : m[1] };
}

export function checkArtwork(input, uploaded) {
  const i = input || {};
  const mine = new Set(uploaded || []);
  const images = [...new Set(Array.isArray(i.images) ? i.images : [])].filter((u) => mine.has(u));
  const out = { images, headline: cleanLine(i.headline, 60), description: clean(i.description, 400), link: cleanUrl(i.link) };
  if (!images.length) return { error: "Please add at least one picture." };
  if (images.length > MAX_IMAGES) return { error: `Please send up to ${MAX_IMAGES} pictures.` };
  if (!out.headline) return { error: "Please add a headline." };
  if (!out.description) return { error: "Please add a description." };
  if (!out.link) return { error: "Please add a website or booking link, for example yourbusiness.co.uk." };
  return { artwork: out };
}

/* ---------- the stages of an advert booking ---------- */

// new > accepted > agreed > paid > artwork > approved > ended, with changes looping back to artwork.
const MOVES = {
  accept: { from: ["new"], to: "accepted" },
  list: { from: ["new"], to: "approved" },
  decline: { from: ["new", "accepted"], to: "declined" },
  agree: { from: ["accepted"], to: "agreed" },
  pay: { from: ["agreed"], to: "paid" },
  upload: { from: ["paid", "changes"], to: null },
  sendArtwork: { from: ["paid", "changes"], to: "artwork" },
  askForChanges: { from: ["artwork"], to: "changes" },
  approve: { from: ["artwork"], to: "approved" },
  end: { from: ["approved"], to: "ended" }
};

export const STAGE_NAMES = {
  new: "New", accepted: "Waiting for them to agree", agreed: "Waiting for payment", paid: "Waiting for artwork",
  artwork: "Artwork to check", changes: "Waiting for new artwork", approved: "Approved", declined: "Declined", ended: "Season ended"
};

// The stage a booking moves to, or null when that step isn't allowed yet.
export function nextStage(stage, action) {
  const m = MOVES[action];
  if (!m || !m.from.includes(stage)) return null;
  return m.to || stage;
}

/* ---------- references, private links and fixed ids ---------- */

const LETTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function makeReference() {
  let out = "";
  while (out.length < 4) {
    const b = randomBytes(1)[0];
    if (b < 248) out += LETTERS[b % 31];
  }
  return `UKAG-${SEASON.year}-${out}`;
}

export function cleanReference(value) {
  const v = cleanLine(value, 20).toUpperCase();
  return /^UKAG-\d{4}-[2-9A-Z]{4}$/.test(v) ? v : "";
}

export function hashToken(token) {
  return createHash("sha256").update(String(token)).digest("hex");
}

export function isToken(value) {
  return typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
}

// 256 random bits. Only the hash is ever saved.
export function makeToken() {
  const token = randomBytes(32).toString("hex");
  return { token, hash: hashToken(token) };
}

// The same parts always give the same GUID, so one email or payment can only be recorded once.
export function fixedGuid(...parts) {
  const h = createHash("sha256").update(parts.join("|")).digest("hex");
  const variant = ((parseInt(h[16], 16) & 3) | 8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/* ---------- payment links ---------- */

// advert: a local business package, which runs for 12 months from going live rather than for the season
export function paymentPayload({ itemName, amount, reference, now, advert }) {
  const month = new Date(now).getTime() + 30 * DAY;
  return {
    title: `UK Airshow Guide: ${itemName}`,
    description: advert ? `One payment for ${ADVERT_TERM}. Reference ${reference}.` : `One payment for the ${SEASON.year} season, ${SEASON.text}. Reference ${reference}.`,
    currency: "GBP",
    paymentsLimit: 1,
    expirationDate: new Date(advert ? month : Math.min(month, seasonEnds(SEASON.end))),
    type: "ECOM",
    ecomPaymentLink: {
      lineItems: [{ type: "CUSTOM", customItem: { quantity: 1, name: advert ? `${itemName}, 12 months` : `${itemName}, ${SEASON.year} season`, price: Number(amount).toFixed(2) } }]
    }
  };
}

// Reads a payment link from Wix. paid: money has come in. matches: it is the price this site set.
export function readPaymentLink(link, amount) {
  const l = link || {};
  const total = l.totalReceived || {};
  const paid = l.status === "PAID" || Number(total.paymentCount) > 0;
  const items = (l.ecomPaymentLink && l.ecomPaymentLink.lineItems) || [];
  const item = (items[0] && items[0].customItem) || {};
  const priced = items.length === 1 && Number(item.quantity) === 1 && Number(item.price) === Number(amount);
  const enough = total.amount === undefined || total.amount === null || Number(total.amount) >= Number(amount);
  return { paid, matches: l.currency === "GBP" && priced && enough, status: l.status || "" };
}

/* ---------- dates and reminders ---------- */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function dateText(d) {
  const x = new Date(d);
  return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
}

// The moment after the last day. The UK is back on GMT by the end of October.
function seasonEnds(day) {
  return new Date(`${day}T00:00:00Z`).getTime() + DAY;
}

export function seasonOver(now, day) {
  return new Date(now).getTime() >= seasonEnds(day || SEASON.end);
}

// 30 days before the last day, until the season is over.
export function seasonNoticeDue(now, day) {
  const t = new Date(now).getTime();
  const last = new Date(`${day || SEASON.end}T00:00:00Z`).getTime();
  return t >= last - 30 * DAY && !seasonOver(now, day);
}

// Reminders 3 and 7 days after asking. first and last are the dates those two went, if they have.
// Returns "first", "last" or null. After "last" there are no more.
export function reminderDue({ since, first, last }, now) {
  if (!since || last) return null;
  const days = (date) => (new Date(now).getTime() - new Date(date).getTime()) / DAY;
  if (!first) return days(since) >= 3 ? "first" : null;
  // if the job was off for a while, still leave a few days between the two
  return days(since) >= 7 && days(first) >= 3 ? "last" : null;
}

export function artworkReminderDue(paidDate, now) {
  return !!paidDate && (new Date(now).getTime() - new Date(paidDate).getTime()) / DAY >= 5;
}

/* ---------- how many emails may go out ---------- */

// Wix gives 200 emails a month free. The forms are public, so emails they set off stop earlier than the rest,
// which leaves room for payment links and approvals even if somebody floods the form.
export const EMAIL_LIMITS = { month: 190, publicMonth: 120, publicDay: 30, addressDay: 3 };

// Wix remembers an email's key for about an hour, and sending again with the same key can't make a second copy.
export const SAME_KEY_MS = 50 * 6e4;

/* ---------- the emails ---------- */

// Every piece of text goes through here and is escaped here, so a template can't forget to.
// parts: strings are paragraphs, { facts } a small table, { button, url } a button, { quote } Jack's note, { list } points.
export function layoutEmail({ subject, title, parts }) {
  const font = "font-family:Barlow,Arial,Helvetica,sans-serif;";
  const html = [];
  const text = [];
  for (const p of parts.filter(Boolean)) {
    if (typeof p === "string") {
      html.push(`<p style="margin:0 0 16px;${font}font-size:17px;line-height:1.5;color:#0B1620">${escapeHtml(p)}</p>`);
      text.push(p);
    } else if (p.facts) {
      const rows = p.facts.filter((f) => f[1]);
      html.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;border-collapse:collapse">${rows.map((f) => `<tr><td valign="top" width="150" style="padding:9px 12px 9px 0;border-top:1px solid #DCE1E4;${font}font-size:16px;line-height:1.4;color:#4E5D68">${escapeHtml(f[0])}</td><td valign="top" style="padding:9px 0;border-top:1px solid #DCE1E4;${font}font-size:16px;line-height:1.4;font-weight:bold;color:#13293C">${escapeHtml(f[1])}</td></tr>`).join("")}</table>`);
      text.push(rows.map((f) => `${f[0]}: ${f[1]}`).join("\n"));
    } else if (p.button) {
      html.push(`<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px"><tr><td bgcolor="#13293C" style="background:#13293C"><a href="${escapeHtml(p.url)}" style="display:inline-block;padding:14px 24px;${font}font-size:18px;font-weight:bold;color:#FFFFFF;text-decoration:none">${escapeHtml(p.button)}</a></td></tr></table>`);
      text.push(`${p.button}:\n${p.url}`);
    } else if (p.quote) {
      html.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px"><tr><td style="border-left:4px solid #D74949;background:#FBEDED;padding:12px 16px;${font}font-size:17px;line-height:1.5;color:#0B1620">${escapeHtml(p.quote).replace(/\n/g, "<br>")}</td></tr></table>`);
      text.push(p.quote);
    } else if (p.list) {
      html.push(`<ul style="margin:0 0 18px;padding:0 0 0 20px;${font}font-size:16px;line-height:1.5;color:#0B1620">${p.list.map((x) => `<li style="margin:0 0 6px">${escapeHtml(x)}</li>`).join("")}</ul>`);
      text.push(p.list.map((x) => `* ${x}`).join("\n"));
    }
  }
  const foot = `The Big Guide to UK Airshows. Reply to this email or write to ${PUBLIC_EMAIL}.`;
  return {
    subject: cleanLine(subject, 200),
    html: `<!DOCTYPE html><html lang="en-GB"><body style="margin:0;padding:0;background:#F2F4F5"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#F2F4F5"><tr><td align="center" style="padding:20px 12px"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FFFFFF"><tr><td bgcolor="#13293C" style="background:#13293C;border-bottom:4px solid #32B4AF;padding:18px 24px;${font}font-size:17px;font-weight:bold;color:#FFFFFF">The Big Guide to UK Airshows</td></tr><tr><td style="padding:28px 24px 12px"><h1 style="margin:0 0 18px;font-family:'Barlow Condensed',Arial,Helvetica,sans-serif;font-size:30px;line-height:1.1;font-weight:800;text-transform:uppercase;color:#D74949">${escapeHtml(title)}</h1>${html.join("")}</td></tr><tr><td style="padding:16px 24px 22px;border-top:1px solid #DCE1E4;${font}font-size:14px;line-height:1.5;color:#4E5D68">${escapeHtml(foot)}</td></tr></table></td></tr></table></body></html>`,
    text: `${title}\n\n${text.join("\n\n")}\n\n${foot}\n`
  };
}

const HUB = SITE + "trader-hub";
const DIRECTORY = SITE + "airshow-traders";
const ADMIN = SITE + "trader-admin";
const SIGN = "Jack Skedge";
const LATER = "I will send you payment details by email. Nothing is owed until then.";
const NO_RENEWAL = "This is one payment for the season. It does not renew by itself and I will never charge you again without asking.";

const hi = (name) => `Hi ${safeName(name, "there")},`;
const trader = (r) => safeName(r.title, "your business");
const guideNames = (ids) => (ids || []).map((g) => GUIDES[g]).filter(Boolean).join(", ");
const packageName = (id) => (PACKAGES[id] ? PACKAGES[id].name : id === FOUNDING_ASK ? "Founding partner, package to agree" : UNSURE);
const advertPrice = (r) => `${pounds(r.amount)} for 12 months${r.foundingPartner ? ", founding partner half price" : ""}`;
const planName = (id) => (TRADER_PLANS[id] ? TRADER_PLANS[id].name : id === "founding" ? "Founding trader, Flypast free for 2027" : "Static Display, free");
const unpaid = (c) => !!c.payment && c.payment.status === "open" && !!c.payment.linkUrl;
const noLongerTrading = (r) => r.status !== "live" && r.status !== "paused";

// Each email: who it goes to, which collection it is about, whether a visitor can set it off (public),
// whether it needs a private booking link (link), when it still makes sense to send (ok), and the words.
export const EMAILS = {
  /* traders */
  traderReceived: {
    about: "trader", public: true, label: "Listing received",
    ok: (c) => c.record.status === "pending",
    make: ({ record: r }) => ({
      subject: "I have your listing", title: "I have your listing",
      parts: [hi(r.contactName), `Thank you for sending ${trader(r)} to the airshow traders directory.`,
        "I check every listing myself before it goes live, usually within a few days. I will email you again once I have looked at it.",
        { facts: [["Plan you asked for", planName(r.requestedPlan)]] },
        "There is nothing to pay now. Nothing is taken until your listing is checked and live on the site.",
        "If you did not send this, please ignore it or reply and I will remove it.", SIGN]
    })
  },
  traderAlert: {
    about: "trader", toJack: true, public: true, label: "New trader to check",
    ok: (c) => c.record.status === "pending",
    make: ({ record: r }) => ({
      subject: `New trader to check: ${r.title}`, title: "New trader to check",
      parts: [{ facts: [["Business", r.title], ["Based in", r.town], ["Name", r.contactName], ["Email", r.contactEmail], ["Plan asked for", planName(r.requestedPlan)]] },
        r.missingShows ? `These shows could not be saved yet: ${r.missingShows}. The site tries again every hour. If they are still missing tomorrow, please add them yourself.` : "",
        { button: "Open trader admin", url: ADMIN }]
    })
  },
  traderLive: {
    about: "trader", label: "You are live",
    ok: (c) => !noLongerTrading(c.record),
    make: ({ record: r, payment: p }) => {
      const asked = TRADER_PLANS[r.requestedPlan];
      const parts = [hi(r.contactName), `${trader(r)} is now live in the airshow traders directory.`, { button: "Open your Trader Hub", url: HUB },
        `Create your Trader Hub account with this same email address, ${r.contactEmail}, so it links to your listing. From there you can change your shows, photos and details.`];
      if (r.founding) parts.push("You have a founding trader place, so Flypast is free for the whole 2027 season. From 2028 your founding price is £12 a season, and only if you choose to carry on.");
      else if (r.requestedPlan === "founding") parts.push("All 25 founding places had gone by the time I checked your listing, so you are on the free Static Display plan. If you would like Flypast for £19 a season, reply to this email.");
      else if (asked && p && p.status === "open") parts.push(`You asked for ${asked.name}. You are on the free plan for now, and I have sent a secure payment link in a separate email. Your plan changes by itself once you have paid.`);
      else if (asked) parts.push(`You asked for ${asked.name}, ${pounds(asked.price)} a season. You are on the free plan for now. ${LATER}`);
      else parts.push("You are on the free Static Display plan, so there is nothing to pay.");
      parts.push({ button: "See the directory", url: DIRECTORY }, SIGN);
      return { subject: "You are live in the airshow traders directory", title: "You are live", parts };
    }
  },
  traderSentBack: {
    about: "trader", label: "Listing sent back",
    ok: (c) => !!c.record.adminNote,
    make: ({ record: r }) => ({
      subject: "Your listing needs a small change", title: "Your listing needs a change",
      parts: [hi(r.contactName), `I have looked at ${trader(r)} and need you to change something before I can put it live. Here is my note:`, { quote: r.adminNote },
        `Log in to your Trader Hub with this same email address, ${r.contactEmail}, make the change and save it. If you do not have an account yet, create one there with this email. It then comes back to me to check.`,
        { button: "Open your Trader Hub", url: HUB }, SIGN]
    })
  },
  traderPay: {
    about: "trader", label: "Payment link",
    ok: (c) => unpaid(c) && !noLongerTrading(c.record),
    make: ({ record: r, payment: p }) => ({
      subject: `Your payment link for ${p.itemName}`, title: `Pay for ${p.itemName}`,
      parts: [hi(r.contactName), `Here is your secure payment link for ${p.itemName}. Your plan changes by itself once you have paid.`,
        { facts: [["Plan", p.itemName], ["Price", `${pounds(p.amount)} for the 2027 season`], ["Reference", p.reference]] },
        { button: `Pay ${pounds(p.amount)}`, url: p.linkUrl }, p.expires ? `The link works until ${dateText(p.expires)}.` : "", NO_RENEWAL,
        "If you have changed your mind, do nothing and your free listing stays up.", SIGN]
    })
  },
  traderPayReminder: {
    about: "trader", label: "Payment reminder",
    ok: (c) => unpaid(c) && !noLongerTrading(c.record),
    make: ({ record: r, payment: p }) => ({
      subject: `A reminder about ${p.itemName}`, title: `Still want ${p.itemName}?`,
      parts: [hi(r.contactName), `You asked for ${p.itemName} and I have not had a payment yet. If you would still like it, here is your link again.`,
        { button: `Pay ${pounds(p.amount)}`, url: p.linkUrl }, "If you have changed your mind, do nothing and your free listing stays up.", SIGN]
    })
  },
  traderPaid: {
    about: "trader", label: "Thank you for paying",
    ok: (c) => !!c.payment && c.payment.status !== "open",
    make: ({ record: r, payment: p }) => ({
      subject: `Thank you, ${p.itemName} is on`, title: `${p.itemName} is on`,
      parts: [hi(r.contactName), `Thank you. I have your payment of ${pounds(p.amount)} and ${trader(r)} is now on ${p.itemName} until 31 October 2027.`,
        TRADER_PLANS[p.item] && TRADER_PLANS[p.item].advert ? `Your plan also comes with ${TRADER_PLANS[p.item].advert}. I set that up by hand, so I will email you about it.` : "",
        { button: "Open your Trader Hub", url: HUB }, NO_RENEWAL, SIGN]
    })
  },
  traderPaidAlert: {
    about: "trader", toJack: true, label: "Trader has paid",
    ok: (c) => !!c.payment,
    make: ({ record: r, payment: p }) => ({
      subject: `Paid: ${r.title}, ${p.itemName}`, title: "A trader has paid",
      parts: [{ facts: [["Business", r.title], ["Plan", p.itemName], ["Amount", pounds(p.amount)], ["Reference", p.reference], ["How", p.paidHow === "hand" ? "Marked paid by you" : "Payment link"]] },
        "Their plan has been changed for you.", TRADER_PLANS[p.item] && TRADER_PLANS[p.item].advert ? `For you to do: this plan comes with ${TRADER_PLANS[p.item].advert}. That part is done by hand.` : "", { button: "Open trader admin", url: ADMIN }]
    })
  },
  traderSeasonEnding: {
    about: "trader", label: "Season ending",
    ok: (c) => c.record.plan !== "free" && !noLongerTrading(c.record),
    make: ({ record: r }) => ({
      subject: "Your 2027 season plan ends on 31 October", title: "Your plan ends on 31 October",
      parts: [hi(r.contactName), `The 2027 season plan for ${trader(r)} ends on 31 October 2027. After that your listing stays up on the free Static Display plan.`,
        r.founding ? "As a founding trader, Flypast is £12 a season for you from 2028." : "",
        "If you would like a paid plan again next season, reply to this email and I will set it up with you. Nothing renews by itself and nothing will be charged.", SIGN]
    })
  },

  /* adverts */
  advertReceived: {
    about: "advert", public: true, label: "Enquiry received",
    ok: (c) => c.record.stage === "new",
    make: ({ record: r }) => ({
      subject: `I have your advertising enquiry, ${r.reference}`, title: "I have your enquiry",
      parts: [hi(r.contactName), `Thank you for asking about advertising ${safeName(r.business, "your business")} in the airshow guides. I will look at it and email you back.`,
        { facts: [["Your reference", r.reference], ["Package", packageName(r.requestedPackage)], ["Guides", guideNames(r.requestedGuides) || "Not chosen yet"]] },
        r.requestedPackage === "basic" ? "Basic listings are free, so there is nothing to pay. I will check your details and email you once your listing is in the guide."
          : "There is nothing to pay now. If your advert suits the guides, I will send you a private page where you can read the main points, agree them and pay.",
        "If you did not send this, please ignore it or reply and I will remove it.", SIGN]
    })
  },
  advertAlert: {
    about: "advert", toJack: true, public: true, label: "New advert to check",
    ok: (c) => c.record.stage === "new",
    make: ({ record: r }) => ({
      subject: `New advert enquiry: ${r.business}`, title: "New advert enquiry",
      parts: [{ facts: [["Reference", r.reference], ["Business", r.business], ["Type", r.category], ["Name", r.contactName], ["Email", r.contactEmail], ["Phone", r.phone], ["Website", r.website], ["Package", packageName(r.requestedPackage)], ["Guides", guideNames(r.requestedGuides) || "Not chosen yet"]] },
        "What they wrote:", { quote: r.message }, { button: "Open trader admin", url: ADMIN }]
    })
  },
  advertAccepted: {
    about: "advert", link: true, label: "Booking accepted",
    ok: (c) => c.record.stage === "accepted",
    make: ({ record: r, link }) => ({
      subject: `Your advert booking, ${r.reference}`, title: "I would like to run your advert",
      parts: [hi(r.contactName), `Good news. ${safeName(r.business, "Your business")} suits the guides and I have space for it.`,
        { facts: [["Reference", r.reference], ["Package", packageName(r.package)], ["Guides", guideNames(r.guides)], ["Runs for", ADVERT_TERM], ["Price", advertPrice(r)]] },
        r.note ? "A note from me:" : "", r.note ? { quote: r.note } : null,
        "The next step is your private booking page. Read the main points, tick to agree, then I will take you through payment and artwork.",
        { button: "Open your booking page", url: link }, "Please keep this email. The link is private to you.", SIGN]
    })
  },
  advertDeclined: {
    about: "advert", label: "Booking declined",
    ok: (c) => c.record.stage === "declined",
    make: ({ record: r }) => ({
      subject: `About your advertising enquiry, ${r.reference}`, title: "About your enquiry",
      parts: [hi(r.contactName), `Thank you for asking about advertising ${safeName(r.business, "your business")}. I am not able to run this one. Here is why:`, { quote: r.declineNote },
        "There is nothing to pay. You are welcome to reply if you would like to talk about it.", SIGN]
    })
  },
  advertAgreeReminder: {
    about: "advert", link: true, label: "Reminder to agree",
    ok: (c) => c.record.stage === "accepted",
    make: ({ record: r, link }) => ({
      subject: `Your advert booking is waiting, ${r.reference}`, title: "Your booking is waiting",
      parts: [hi(r.contactName), `I am holding a ${packageName(r.package)} booking for ${safeName(r.business, "you")}. If you would still like it, open your booking page, read the main points and tick to agree.`,
        { button: "Open your booking page", url: link }, "If you have changed your mind, reply and let me know. There is nothing to pay.", SIGN]
    })
  },
  advertPay: {
    about: "advert", link: true, label: "Agreed, payment next",
    ok: (c) => c.record.stage === "agreed",
    make: ({ record: r, payment: p, link }) => ({
      subject: `Thank you for agreeing, ${r.reference}`, title: "Payment is next",
      parts: [hi(r.contactName), `Thank you. ${safeName(r.agreedName, "You")} agreed the main points on ${dateText(r.agreedDate)}.`,
        { facts: [["Reference", r.reference], ["Package", packageName(r.package)], ["Guides", guideNames(r.guides)], ["Price", advertPrice(r)], ["Points agreed", r.termsVersion]] },
        unpaid({ payment: p }) ? "You can pay securely with the button below. Once your payment is in, your booking page asks for your artwork." : LATER,
        unpaid({ payment: p }) ? { button: `Pay ${pounds(p.amount)}`, url: p.linkUrl } : null, unpaid({ payment: p }) ? NO_RENEWAL : "",
        "The points you agreed:", { list: TERMS.map((t) => `${t[0]}. ${t[1]}`) }, { button: "Open your booking page", url: link }, SIGN]
    })
  },
  advertPayReminder: {
    about: "advert", link: true, label: "Payment reminder",
    ok: (c) => c.record.stage === "agreed" && unpaid(c),
    make: ({ record: r, payment: p, link }) => ({
      subject: `A reminder about your advert, ${r.reference}`, title: "Your advert is waiting for payment",
      parts: [hi(r.contactName), `I have not had a payment for your ${packageName(r.package)} advert yet. If you would still like it, here is your link again.`,
        { button: `Pay ${pounds(p.amount)}`, url: p.linkUrl }, { button: "Open your booking page", url: link }, "If you have changed your mind, reply and let me know.", SIGN]
    })
  },
  advertPaid: {
    about: "advert", link: true, label: "Paid, artwork next",
    ok: (c) => c.record.stage === "paid",
    make: ({ record: r, link }) => ({
      subject: `Thank you for paying, ${r.reference}`, title: "Thank you, now your artwork",
      parts: [hi(r.contactName), `Thank you. I have your payment of ${pounds(r.amount)} for the ${packageName(r.package)} package.`,
        "Please open your booking page and send me your pictures, a headline, a short description and your website or booking link. Pictures can be JPG, PNG or WEBP, up to 4 MB each.",
        { button: "Send your artwork", url: link }, SIGN]
    })
  },
  advertPaidAlert: {
    about: "advert", toJack: true, label: "Advert has been paid for",
    ok: (c) => !!c.payment,
    make: ({ record: r, payment: p }) => ({
      subject: `Paid: ${r.business}, ${packageName(r.package)}`, title: "An advert has been paid for",
      parts: [{ facts: [["Reference", r.reference], ["Business", r.business], ["Package", packageName(r.package)], ["Guides", guideNames(r.guides)], ["Amount", pounds(p.amount)], ["How", p.paidHow === "hand" ? "Marked paid by you" : "Payment link"]] }, "I have asked them for their artwork.", { button: "Open trader admin", url: ADMIN }]
    })
  },
  artworkReminder: {
    about: "advert", link: true, label: "Artwork reminder",
    ok: (c) => c.record.stage === "paid",
    make: ({ record: r, link }) => ({
      subject: `I still need your artwork, ${r.reference}`, title: "I still need your artwork",
      parts: [hi(r.contactName), "Your advert is paid for, but I do not have your pictures and words yet. I can't put it in the guides without them.", { button: "Send your artwork", url: link }, "If you are stuck, reply to this email and I will help.", SIGN]
    })
  },
  artworkAlert: {
    about: "advert", toJack: true, label: "Artwork to check",
    ok: (c) => c.record.stage === "artwork",
    make: ({ record: r }) => ({
      subject: `Artwork to check: ${r.business}`, title: "Artwork to check",
      parts: [{ facts: [["Reference", r.reference], ["Business", r.business], ["Headline", r.artwork && r.artwork.headline], ["Pictures", String(((r.artwork && r.artwork.images) || []).length)]] }, { button: "Open trader admin", url: ADMIN }]
    })
  },
  artworkChanges: {
    about: "advert", link: true, label: "Artwork changes",
    ok: (c) => c.record.stage === "changes",
    make: ({ record: r, link }) => ({
      subject: `A change to your artwork, ${r.reference}`, title: "Your artwork needs a change",
      parts: [hi(r.contactName), "Thank you for sending your artwork. I need you to change something before it can go in the guides. Here is my note:", { quote: r.artworkNote }, { button: "Change your artwork", url: link }, SIGN]
    })
  },
  advertApproved: {
    about: "advert", label: "Advert approved",
    ok: (c) => c.record.stage === "approved",
    make: ({ record: r }) => ({
      subject: `Your advert is approved, ${r.reference}`, title: "Your advert is approved",
      parts: [hi(r.contactName), `Your advert for ${safeName(r.business, "your business")} is approved. It runs for 12 months, until ${dateText(advertUntil(r))}.`,
        { facts: [["Package", packageName(r.package)], ["Guides", guideNames(r.guides)], ["Headline", r.artwork && r.artwork.headline]] },
        "I place each advert in the guides by hand. If anything changes at your end, reply to this email.", SIGN]
    })
  },
  advertSeasonEnding: {
    about: "advert", label: "Advert ending",
    ok: (c) => c.record.stage === "approved",
    make: ({ record: r }) => ({
      subject: `Your advert ends on ${dateText(advertUntil(r))}, ${r.reference}`, title: `Your ${r.package === "basic" ? "listing" : "advert"} ends soon`,
      parts: [hi(r.contactName), `Your ${packageName(r.package)} for ${safeName(r.business, "your business")} ends on ${dateText(advertUntil(r))}.`,
        "If you would like to carry on, reply to this email and I will set it up with you. Nothing renews by itself and nothing will be charged.", SIGN]
    })
  },
  basicListed: {
    about: "advert", label: "Free listing added",
    ok: (c) => c.record.stage === "approved" && c.record.package === "basic",
    make: ({ record: r }) => ({
      subject: `Your free listing, ${r.reference}`, title: "Your free listing is going in",
      parts: [hi(r.contactName), `Good news. ${safeName(r.business, "Your business")} suits the guides, and I am adding your free Basic listing.`,
        { facts: [["Reference", r.reference], ["Guide", guideNames(r.guides)], ["Runs until", dateText(advertUntil(r))], ["Price", "Free"]] },
        r.note ? "A note from me:" : "", r.note ? { quote: r.note } : null,
        "I add each listing to the guide by hand, using the details you sent. If anything changes at your end, or you would like a bigger advert, reply to this email.", SIGN]
    })
  },

  /* both */
  remindersStopped: {
    about: "either", toJack: true, label: "Reminders have stopped",
    ok: () => true,
    make: ({ record: r, payment: p }) => ({
      subject: `No reply yet: ${r.business || r.title}`, title: "Reminders have stopped",
      parts: [`${r.business || r.title} has had two reminders and still has not ${r.stage === "accepted" ? "agreed their booking" : "paid"}. The site will not send any more.`,
        { facts: [["Reference", r.reference || (p && p.reference)], ["Email", r.contactEmail], ["Amount", pounds(p ? p.amount : r.amount)]] }, { button: "Open trader admin", url: ADMIN }]
    })
  },
  paymentCheck: {
    about: "either", toJack: true, label: "Payment to check",
    ok: (c) => !!c.payment && c.payment.status === "check",
    make: ({ record: r, payment: p }) => ({
      subject: `Please check a payment: ${r.business || r.title}`, title: "Please check a payment",
      parts: [`A payment came in for ${r.business || r.title}, but it needs you to look at it, so nothing has been switched on. ${p.error} Please find it in your Wix dashboard. If it is right, mark it as paid in trader admin.`,
        { facts: [["Expected", pounds(p.amount)], ["Reference", p.reference]] }, { button: "Open trader admin", url: ADMIN }]
    })
  },
  paymentTwice: {
    about: "either", toJack: true, label: "Two payments",
    ok: (c) => !!c.payment,
    make: ({ record: r, payment: p }) => ({
      subject: `Two payments: ${r.business || r.title}`, title: "Two payments for the same thing",
      parts: [`${r.business || r.title} has paid for ${p.itemName} more than once. ${p.status === "check" ? "One payment is already waiting for you to check" : "It was already marked as paid"}, then money came in on another payment link for it. Please look in your Wix dashboard and refund the extra payment.`,
        { facts: [["Price", pounds(p.amount)], ["Reference", p.reference]] }, { button: "Open trader admin", url: ADMIN }]
    })
  }
};

export function buildEmail(kind, context) {
  return layoutEmail(EMAILS[kind].make(context));
}
