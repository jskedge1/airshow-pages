// backend/traders.web.js
// The Big Guide to UK Airshows: airshow traders directory, Trader Hub and Jack's trader admin.
// Every read and write the three trader pages make goes through these web methods.
// The Traders and TraderShows collections only let admins read or write directly, so visitors only
// ever see approved listings, and traders can only change their own listing through the checks below.
// Phase 1 (25 Oct 2026): directory, sign up, approval queue, trader log in, editing a listing, photos, shows.
// Emails, paid plans and season end: business-core.js, business-mail.js, business-pay.js and business-jobs.js.

import { Permissions, webMethod } from "wix-web-module";
import wixData from "wix-data";
import { currentMember } from "wix-members-backend";
import { mediaManager } from "wix-media-backend";
import { SEASON, fixShowId } from "backend/business-core";
import { sendEmail } from "backend/business-mail";
import { traderPayment, traderWentLive } from "backend/business-pay";
import { finishSignUp, recordId, saveOnce } from "backend/business-signup";
import { change, claim, claimNumber, findAll, markersIn, oneAtATime } from "backend/business-store";

const C = { traders: "Traders", shows: "TraderShows" };
const OPTS = { suppressAuth: true };
const ADMIN_ROLE_ID = "00000000-0000-0000-0000-000000000001";
const FOUNDING_PLACES = 25;
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const MAX_SIGNUPS_PER_EMAIL = 3;

const SHOWS = {
  duxford: "IWM Duxford Air Shows",
  shuttleworth: "Shuttleworth Air Shows (Old Warden)",
  midlands: "Midlands Air Festival",
  cosford: "The RAF Air Show",
  wales: "Wales Airshow",
  riat: "Royal International Air Tattoo",
  "little-gransden": "Little Gransden Air & Car Show",
  blackpool: "Blackpool Air Show",
  eastbourne: "Airbourne: Eastbourne International Airshow",
  clacton: "Clacton Airshow",
  southport: "Southport Air Show",
  ayr: "The International Ayr Show, Festival of Flight",
  headcorn: "Headcorn International Airshow"
};
const CATEGORIES = ["food", "art", "models", "clothing", "kit", "family"];
const PLANS = {
  free: { name: "Static Display", photos: 2, shows: 3, offers: false },
  flypast: { name: "Flypast", photos: 6, shows: 999, offers: true },
  headliner: { name: "Headliner", photos: 6, shows: 999, offers: true },
  team: { name: "Display Team", photos: 6, shows: 999, offers: true },
  finale: { name: "Finale", photos: 6, shows: 999, offers: true }
};
const TOP_PLANS = ["headliner", "team", "finale"];

// Headliners and above take turns at the top: their order changes each day, the same for every visitor that day.
function turn(id, day) {
  let h = 2166136261;
  for (const ch of `${day}|${id}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Show boosts: Jack adds the show ids a trader has paid to boost (for example ["riat"]) to their "boosts" field.
// Only for Static Display and Flypast. Headliners and above are already at the top.
function boostsOf(t) {
  if (TOP_PLANS.includes(t.plan)) return [];
  return [...new Set((Array.isArray(t.boosts) ? t.boosts : []).map((x) => fixShowId(String(x))))].filter((id) => SHOWS[id]);
}

// Headliners and above first, taking turns, then traders boosted for this show, then everyone else A to Z.
function cardOrder(showId) {
  const day = new Date().toISOString().slice(0, 10);
  const boosted = (c) => Number(!!showId && c.boosted.includes(showId));
  return (a, b) => (Number(b.headliner) - Number(a.headliner)) || (a.headliner ? turn(a.id, day) - turn(b.id, day) : 0) ||
    (boosted(b) - boosted(a)) || a.name.localeCompare(b.name);
}
const SHOW_STATUS = ["booked", "applied", "hoping", "cancelled"];
const TAGS = {
  pay: ["Cash", "Card", "Contactless", "Apple Pay and Google Pay"],
  diet: ["Vegetarian", "Vegan", "Gluten free", "Dairy free", "Halal"],
  about: ["Independent", "Family run", "Local to the show", "Dog friendly", "Step free counter"]
};
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const EDITABLE = ["title", "town", "category", "about", "website", "instagram", "facebook", "tiktok", "tags", "logo", "photos", "offer"];

/* ---------- helpers ---------- */

function fail(message) {
  throw { traderMessage: message };
}

async function wrap(fn) {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    console.error("Traders error", e);
    return { ok: false, error: e.traderMessage || "Something went wrong. Please try again in a moment." };
  }
}

function clean(value, max) {
  if (typeof value !== "string") return "";
  let out = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    const control = (code < 32 && code !== 9 && code !== 10) || code === 127;
    if (!control) out += ch;
  }
  return out.trim().slice(0, max);
}

function cleanUrl(value) {
  let v = clean(value, 200);
  if (!v) return "";
  if (v.startsWith("@")) return v;
  v = v.replace(/^https?:\/\//i, "");
  if (!/^[a-z0-9.-]+\.[a-z]{2,}(\/[^\s<>"']*)?$/i.test(v)) return "";
  return v;
}

function cleanEmail(value) {
  const v = clean(value, 1000).toLowerCase();
  if (v.length > 120) return ""; // refused, not shortened: a shortened address could be somebody else's
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : "";
}

function cleanTags(tags) {
  const t = tags || {};
  const out = {};
  for (const k of Object.keys(TAGS)) {
    out[k] = (Array.isArray(t[k]) ? t[k] : []).filter((x) => TAGS[k].includes(x));
  }
  return out;
}

function slugify(name) {
  return clean(name, 60).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "trader";
}

// "Sat 22 to Sun 23 May" or "Sun 6 Jun" to a date in the coming season, for sorting.
function firstDay(text) {
  const t = String(text || "").toLowerCase();
  const d = /(\d{1,2})/.exec(t);
  const m = MONTHS.findIndex((mon) => t.includes(mon));
  if (!d || m < 0) return null;
  const now = new Date();
  let year = now.getFullYear();
  const guess = new Date(Date.UTC(year, m, Number(d[1])));
  if (guess < new Date(now.getTime() - 30 * 864e5)) year += 1;
  return new Date(Date.UTC(year, m, Number(d[1])));
}

async function findOne(collection, field, value) {
  // consistentRead: the newest copy, so saving a listing can't undo a plan that was paid for a moment ago
  const res = await wixData.query(collection).eq(field, value).limit(1).find(Object.assign({ consistentRead: true }, OPTS));
  return res.items[0] || null;
}

async function getMemberOrNull() {
  try {
    return await currentMember.getMember({ fieldsets: ["FULL"] });
  } catch (e) {
    return null;
  }
}

async function isAdmin() {
  try {
    const roles = await currentMember.getRoles();
    return roles.some((r) => r._id === ADMIN_ROLE_ID || r._id === "2162459d-8a75-4c73-9f2f-0f821a5e21a2" || r.title === "Admin" || r["name"] === "Admin" || r.title === "Guide Admin" || r["name"] === "Guide Admin");
  } catch (e) {
    return false;
  }
}

async function requireAdmin() {
  if (!(await isAdmin())) fail("This page is for the site admin only.");
}

function memberEmail(m) {
  return ((m && (m.loginEmail || (m.contactDetails && m.contactDetails.emails && m.contactDetails.emails[0]))) || "").toLowerCase();
}

// Finds the trader for the logged in member. A listing sent before the member made their account is
// linked the first time they log in with the same email.
async function myTrader(m) {
  let t = await findOne(C.traders, "memberId", m._id);
  if (t) return t;
  const email = memberEmail(m);
  if (!email) return null;
  t = await findOne(C.traders, "contactEmail", email);
  if (!t || t.memberId) return null;
  t = (await change(C.traders, t._id, (now) => (now.memberId ? null : { memberId: m._id }))).row;
  return t && t.memberId === m._id ? t : null;
}

// Every save to a listing goes through here, so it starts from the newest copy. That way an edit can't undo a plan
// that was paid for, or a check Jack made, a moment earlier.
async function save(id, edit) {
  const { row } = await change(C.traders, id, edit);
  if (!row) fail("That trader could not be found.");
  return row;
}

async function requireTrader() {
  const m = await getMemberOrNull();
  if (!m) fail("Please log in to your Trader Hub.");
  const t = await myTrader(m);
  if (!t) fail("There is no trader listing for this account yet. Send your listing from the traders directory first, using the same email.");
  return { member: m, trader: t };
}

async function foundingTaken() {
  return wixData.query(C.traders).eq("founding", true).count(OPTS);
}

// Takes one of the numbered founding places, so approvals at the same moment can't share or pass the last one.
// Founding traders from before places were numbered have no marker, so they come off the total.
// To free a place, delete its row in BusinessMarkers.
async function takeFoundingPlace(trader) {
  const before = (await wixData.query(C.traders).eq("founding", true).limit(1000).find(Object.assign({ consistentRead: true }, OPTS))).items;
  const places = await markersIn("founding place"); // read second, so a trader approved in between is not counted twice
  if (places.some((p) => p.recordId === trader._id)) return true; // an approval that stopped half way took it
  const noMarker = before.filter((t) => !places.some((p) => p.recordId === t._id)).length;
  return !!(await claimNumber("founding", "founding place", FOUNDING_PLACES - noMarker, { recordId: trader._id }));
}

async function showsFor(traderIds) {
  if (!traderIds.length) return [];
  return findAll(() => wixData.query(C.shows).hasSome("traderId", traderIds).ascending("sortDate", "_id"));
}

function planOf(t) {
  return PLANS[t.plan] || PLANS.free;
}

// What visitors see: only approved fields, trimmed to what the trader's plan allows.
function publicCard(t, shows) {
  const plan = planOf(t);
  const photos = (Array.isArray(t.photos) ? t.photos : []).slice(0, plan.photos);
  return {
    id: t._id,
    slug: t.slug,
    name: t.title,
    town: t.town || "",
    cat: CATEGORIES.includes(t.category) ? t.category : "food",
    about: t.about || "",
    web: t.website || "",
    instagram: t.instagram || "",
    facebook: t.facebook || "",
    tiktok: t.tiktok || "",
    tags: cleanTags(t.tags),
    logo: t.logo || "",
    photos,
    offer: plan.offers ? t.offer || "" : "",
    plan: t.plan || "free",
    headliner: TOP_PLANS.includes(t.plan),
    boosted: boostsOf(t),
    founding: !!t.founding,
    shows: shows
      .filter((s) => s.traderId === t._id && (s.status === "booked" || s.status === "cancelled"))
      .slice(0, plan.shows)
      .map((s) => ({ showId: s.showId, name: SHOWS[s.showId] || s.title, dates: s.dates, pitch: plan.offers ? s.pitch || "" : "", cancelled: s.status === "cancelled" }))
  };
}

// What the trader edits: their approved listing with any changes still waiting to be checked laid over it.
function editView(t, shows) {
  const pending = t.pending && Object.keys(t.pending).length ? t.pending : null;
  const merged = Object.assign({}, t, pending || {});
  const plan = planOf(t);
  return {
    id: t._id,
    status: t.status,
    waiting: !!pending || t.status === "pending",
    adminNote: t.adminNote || "",
    lastChecked: t.lastChecked || null,
    plan: t.plan || "free",
    planName: plan.name,
    limits: { photos: plan.photos, shows: plan.shows === 999 ? null : plan.shows, offers: plan.offers },
    requestedPlan: t.requestedPlan || "",
    founding: !!t.founding,
    contactName: t.contactName || "",
    contactEmail: t.contactEmail || "",
    listing: {
      name: merged.title || "",
      town: merged.town || "",
      cat: merged.category || "food",
      about: merged.about || "",
      web: merged.website || "",
      instagram: merged.instagram || "",
      facebook: merged.facebook || "",
      tiktok: merged.tiktok || "",
      tags: cleanTags(merged.tags),
      logo: merged.logo || "",
      photos: Array.isArray(merged.photos) ? merged.photos : [],
      offer: merged.offer || ""
    },
    shows: shows.map((s) => ({ id: s._id, showId: s.showId, name: SHOWS[s.showId] || s.title, dates: s.dates, pitch: s.pitch || "", status: s.status }))
  };
}

function listingFromInput(input) {
  const i = input || {};
  const out = {
    title: clean(i.name, 60),
    town: clean(i.town, 60),
    category: CATEGORIES.includes(i.cat) ? i.cat : "food",
    about: clean(i.about, 240),
    website: cleanUrl(i.web),
    instagram: clean(i.instagram, 60),
    facebook: cleanUrl(i.facebook) || clean(i.facebook, 80),
    tiktok: clean(i.tiktok, 60),
    tags: cleanTags(i.tags),
    offer: clean(i.offer, 80)
  };
  if (!out.title) fail("Please add your business name.");
  if (!out.about) fail("Please add a line about your stall.");
  return out;
}

function showFromInput(s) {
  const showId = fixShowId(clean(s && s.showId, 40));
  if (!SHOWS[showId]) fail("Please choose an airshow from the list.");
  const dates = clean(s.dates, 60);
  if (!dates) fail(`Please add the dates you will trade at ${SHOWS[showId]}.`);
  const status = SHOW_STATUS.includes(s.status) ? s.status : "booked";
  return { title: SHOWS[showId], showId, dates, sortDate: firstDay(dates), pitch: clean(s.pitch, 80), status };
}

/* ---------- visitors: the directory and the sign up form ---------- */

export const getDirectory = webMethod(Permissions.Anyone, () => wrap(async () => {
  const res = await wixData.query(C.traders).eq("status", "live").limit(500).find(OPTS);
  const shows = await showsFor(res.items.map((t) => t._id));
  const cards = res.items.map((t) => publicCard(t, shows));
  cards.sort(cardOrder(""));
  const taken = await foundingTaken();
  const m = await getMemberOrNull();
  return { traders: cards, shows: SHOWS, founding: { taken, total: FOUNDING_PLACES }, loggedIn: !!m };
}));

// Traders at this show: the block on each feature show page (traders-block.js) reads this through the public
// feed in http-functions.js. Only live listings booked (or marked cancelled) for that show, each trimmed by publicCard.
export async function getShowTraders(showId) {
  const id = fixShowId(clean(showId, 40));
  if (!SHOWS[id]) return { show: id, traders: [] };
  const here = await wixData.query(C.shows).eq("showId", id).hasSome("status", ["booked", "cancelled"]).limit(500).find(OPTS);
  const ids = [...new Set(here.items.map((s) => s.traderId))];
  if (!ids.length) return { show: id, name: SHOWS[id], traders: [] };
  const res = await wixData.query(C.traders).hasSome("_id", ids).eq("status", "live").limit(500).find(OPTS);
  // publicCard picks the shows their plan allows, so it needs all of them, in the same order as the directory
  const shows = await showsFor(res.items.map((t) => t._id));
  const traders = [];
  res.items.forEach((t) => {
    const card = publicCard(t, shows);
    const show = card.shows.find((s) => s.showId === id);
    if (!show) return;
    delete card.shows;
    traders.push(Object.assign(card, { dates: show.dates, pitch: show.pitch, cancelled: show.cancelled }));
  });
  traders.sort(cardOrder(id));
  return { show: id, name: SHOWS[id], traders };
}

export const submitListing = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  const i = input || {};
  if (i.trap) fail("That did not send. Please email me at contactus@ukairshowguide.co.uk instead.");
  const listing = listingFromInput(i);
  const email = cleanEmail(i.email);
  if (!email) fail("Please add a contact email so I can let you know when you are live.");
  const shows = (Array.isArray(i.shows) ? i.shows : []).filter((s) => s && s.showId).slice(0, 20).map(showFromInput);
  if (!shows.length) fail("Please add at least one airshow you will be at.");
  const plan = ["founding", "free", "flypast", ...TOP_PLANS].includes(i.plan) ? i.plan : "free";

  const answer = (t) => ({ sent: true, name: t.title, founding: t.requestedPlan === "founding" });
  const again = async (t) => {
    await finish(t);
    return answer(t);
  };
  const _id = recordId("trader", i.submission, email);
  const first = await findOne(C.traders, "_id", _id);
  if (first) return again(first);
  const already = await wixData.query(C.traders).eq("contactEmail", email).count(OPTS);
  if (already >= MAX_SIGNUPS_PER_EMAIL) {
    const justNow = await findOne(C.traders, "_id", _id); // the same form, sent twice at once, may be what filled it
    if (justNow) return again(justNow);
    fail("You have already sent a listing with this email. Log in to your Trader Hub to change it, or message me.");
  }

  const m = await getMemberOrNull();
  let slug = slugify(listing.title);
  if (await findOne(C.traders, "slug", slug)) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

  const trader = await saveOnce(C.traders, Object.assign(listing, {
    _id,
    slug,
    memberId: m ? m._id : "",
    contactName: clean(i.contactName, 60),
    contactEmail: email,
    photos: [],
    logo: "",
    plan: "free",
    requestedPlan: plan,
    founding: false,
    status: "pending",
    pending: {},
    submittedDate: new Date(),
    // kept with the listing, so the shows can still be added if Wix stops half way
    sentShows: shows.map((s) => Object.assign({}, s, { sortDate: s.sortDate ? s.sortDate.toISOString() : "" }))
  }));
  return again(trader);
}));

// The listing is safely saved by now, so trouble here is for the hourly job to finish, not for them to send it again.
async function finish(trader) {
  try {
    await finishSignUp(trader);
  } catch (e) {
    console.error("A sign up could not be finished", (e && e.message) || e);
  }
}

/* ---------- traders: the Trader Hub ---------- */

export const getMyTrader = webMethod(Permissions.Anyone, () => wrap(async () => {
  const m = await getMemberOrNull();
  if (!m) return { loggedIn: false };
  let t = await myTrader(m);
  const firstName = (m.contactDetails && m.contactDetails.firstName) || (m.profile && m.profile.nickname) || "";
  if (!t) return { loggedIn: true, trader: null, firstName, email: memberEmail(m) };
  const payment = await traderPayment(t);
  if (payment && payment.status === "paid") t = (await findOne(C.traders, "_id", t._id)) || t;
  const shows = await showsFor([t._id]);
  const taken = await foundingTaken();
  const toPay = payment && payment.status === "open" ? { name: payment.itemName, amount: payment.amount, url: payment.linkUrl } : null;
  return { loggedIn: true, firstName, email: memberEmail(m), trader: editView(t, shows), payment: toPay, founding: { taken, total: FOUNDING_PLACES } };
}));

// Listing changes wait for Jack. A listing that has never been approved is changed directly.
export const saveMyListing = webMethod(Permissions.SiteMember, (input) => wrap(async () => {
  const { trader } = await requireTrader();
  const listing = listingFromInput(input);
  let again = false;
  const saved = await save(trader._id, (now) => {
    again = now.status === "sentBack";
    if (now.status === "pending" || again) return Object.assign({}, listing, { status: "pending", adminNote: "", submittedDate: new Date() });
    return { pending: Object.assign({}, now.pending || {}, listing), submittedDate: new Date() };
  });
  if (again) await sendEmail("traderAlert", saved, { round: new Date(saved.submittedDate).toISOString() });
  return editView(saved, await showsFor([saved._id]));
}));

export const uploadMyPhoto = webMethod(Permissions.SiteMember, (input) => wrap(async () => {
  const { trader } = await requireTrader();
  const i = input || {};
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(i.dataUrl || ""));
  if (!m) fail("Please choose a JPG or PNG photo.");
  const buffer = Buffer.from(m[2], "base64");
  if (buffer.length > MAX_PHOTO_BYTES) fail("That photo is too large. Please try a smaller one.");
  const kind = i.kind === "logo" ? "logo" : "photo";
  const ext = m[1] === "jpeg" ? "jpg" : m[1];
  const fileName = `${trader.slug}-${kind}-${Date.now()}.${ext}`;
  const upload = await mediaManager.upload(`/traders/${trader.slug}`, buffer, fileName, {
    mediaOptions: { mimeType: `image/${m[1]}`, mediaType: "image" },
    metadataOptions: { isPrivate: false, isVisitorUpload: true }
  });
  return { url: upload.fileUrl, kind };
}));

// Photos and logo go through the same check as the rest of the listing.
export const saveMyPhotos = webMethod(Permissions.SiteMember, (input) => wrap(async () => {
  const { trader } = await requireTrader();
  const i = input || {};
  const photos = (Array.isArray(i.photos) ? i.photos : []).map((u) => clean(u, 400)).filter((u) => /^(wix:image:\/\/|https:\/\/static\.wixstatic\.com\/)/.test(u)).slice(0, 6);
  const logo = clean(i.logo || "", 400);
  const logoOk = !logo || /^(wix:image:\/\/|https:\/\/static\.wixstatic\.com\/)/.test(logo);
  if (!logoOk) fail("That logo could not be used. Please upload it again.");
  let again = false;
  const saved = await save(trader._id, (now) => {
    again = now.status === "sentBack";
    if (again) return { photos, logo, status: "pending", adminNote: "", submittedDate: new Date() };
    if (now.status === "pending") return { photos, logo };
    return { pending: Object.assign({}, now.pending || {}, { photos, logo }), submittedDate: new Date() };
  });
  if (again) await sendEmail("traderAlert", saved, { round: new Date(saved.submittedDate).toISOString() });
  return editView(saved, await showsFor([saved._id]));
}));

// Shows change straight away: they are dates and places, not wording, and traders need them right.
export const saveMyShow = webMethod(Permissions.SiteMember, (input) => wrap(async () => {
  const { trader } = await requireTrader();
  const i = input || {};
  const s = showFromInput(i);
  if (i.id) {
    const row = await findOne(C.shows, "_id", clean(i.id, 60));
    if (!row || row.traderId !== trader._id) fail("That show could not be found.");
    await change(C.shows, row._id, () => s);
  } else {
    const active = await wixData.query(C.shows).eq("traderId", trader._id).ne("status", "cancelled").count(OPTS);
    if (active >= planOf(trader).shows) fail(`Your plan shows up to ${planOf(trader).shows} airshows. Remove one first, or move to Flypast for unlimited shows.`);
    await wixData.insert(C.shows, Object.assign(s, { traderId: trader._id }), OPTS);
  }
  return editView(trader, await showsFor([trader._id]));
}));

export const removeMyShow = webMethod(Permissions.SiteMember, (input) => wrap(async () => {
  const { trader } = await requireTrader();
  const row = await findOne(C.shows, "_id", clean(input && input.id, 60));
  if (!row || row.traderId !== trader._id) fail("That show could not be found.");
  await claim("show removed", row._id, { recordId: trader._id }); // so the hourly job never puts this one back
  await wixData.remove(C.shows, row._id, OPTS);
  return editView(trader, await showsFor([trader._id]));
}));

export const setMyPause = webMethod(Permissions.SiteMember, (input) => wrap(async () => {
  const { trader } = await requireTrader();
  const pause = !!(input && input.pause);
  const saved = await save(trader._id, (now) => {
    if (pause) return now.status === "live" ? { status: "paused" } : null;
    return now.status === "paused" ? { status: "live" } : null;
  });
  return editView(saved, await showsFor([saved._id]));
}));

/* ---------- Jack: the trader admin ---------- */

function adminRow(t, shows) {
  const pending = t.pending && Object.keys(t.pending).length ? t.pending : null;
  const changes = pending ? Object.keys(pending).filter((k) => EDITABLE.includes(k)).map((k) => ({ field: k, was: t[k], now: pending[k] })) : [];
  return {
    id: t._id,
    name: t.title,
    town: t.town || "",
    cat: t.category || "food",
    about: t.about || "",
    web: t.website || "",
    instagram: t.instagram || "",
    facebook: t.facebook || "",
    tiktok: t.tiktok || "",
    tags: cleanTags(t.tags),
    logo: t.logo || "",
    photos: Array.isArray(t.photos) ? t.photos : [],
    contactName: t.contactName || "",
    contactEmail: t.contactEmail || "",
    hasAccount: !!t.memberId,
    plan: t.plan || "free",
    requestedPlan: t.requestedPlan || "",
    founding: !!t.founding,
    status: t.status,
    isNew: t.status === "pending",
    changes,
    adminNote: t.adminNote || "",
    submittedDate: t.submittedDate || t._createdDate,
    lastChecked: t.lastChecked || null,
    shows: shows.filter((s) => s.traderId === t._id).map((s) => ({ name: SHOWS[s.showId] || s.title, dates: s.dates, status: s.status, pitch: s.pitch || "" }))
  };
}

export const getAdmin = webMethod(Permissions.Anyone, () => wrap(async () => {
  if (!(await isAdmin())) return { admin: false };
  const res = await wixData.query(C.traders).descending("_createdDate").limit(1000).find(OPTS);
  const shows = await showsFor(res.items.map((t) => t._id));
  const rows = res.items.map((t) => adminRow(t, shows));
  const queue = rows.filter((r) => r.isNew || r.changes.length).sort((a, b) => new Date(a.submittedDate).getTime() - new Date(b.submittedDate).getTime());
  return { admin: true, queue, traders: rows, founding: { taken: rows.filter((r) => r.founding).length, total: FOUNDING_PLACES } };
}));

export const approveTrader = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  await requireAdmin();
  const id = clean(input && input.id, 60);
  if (!(await findOne(C.traders, "_id", id))) fail("That trader could not be found.");
  // one approval at a time for each trader, so a double press can't take two founding places
  const done = await oneAtATime(`approve ${id}`, () => approve(id));
  if (!done) fail("That trader is being approved already. Please refresh the page in a moment.");
  return done;
}));

async function approve(id) {
  const before = await findOne(C.traders, "_id", id);
  const wantsFounding = before.status === "pending" && before.requestedPlan === "founding" && !before.founding;
  const place = wantsFounding && (await takeFoundingPlace(before));
  let isNew = false;
  const t = await save(id, (now) => {
    isNew = now.status === "pending";
    const changes = { pending: {}, adminNote: "", lastChecked: new Date() };
    for (const k of Object.keys(now.pending || {})) if (EDITABLE.includes(k)) changes[k] = now.pending[k];
    if (isNew) changes.status = "live";
    if (place) Object.assign(changes, { founding: true, plan: "flypast", planUntil: SEASON.end });
    return changes;
  });
  const payment = isNew ? await traderWentLive(t) : "none";
  return { approved: true, name: t.title, founding: !!place, payment, foundingTaken: await foundingTaken() };
}

export const sendBackTrader = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  await requireAdmin();
  const i = input || {};
  const note = clean(i.note, 500);
  if (!note) fail("Please write a short note to say what to change.");
  const t = await save(clean(i.id, 60) || "none", (now) => ({ status: now.status === "pending" ? "sentBack" : now.status, pending: {}, adminNote: note, lastChecked: new Date() }));
  const email = await sendEmail("traderSentBack", t, { round: t.lastChecked.toISOString() });
  return { sentBack: true, name: t.title, email };
}));

export const setTraderStatus = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  await requireAdmin();
  const i = input || {};
  const status = ["live", "paused"].includes(i.status) ? i.status : null;
  if (!status) fail("Unknown status.");
  await save(clean(i.id, 60) || "none", () => ({ status }));
  return { status };
}));

export const markChecked = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  await requireAdmin();
  await save(clean(input && input.id, 60) || "none", () => ({ lastChecked: new Date() }));
  return { checked: true };
}));
