// backend/business.web.js
// Advert bookings: the enquiry form on /advertise-with-us, the private booking page /business-booking,
// and the Adverts and Payments tabs in trader admin. The rules are in business-core.js.
// Every step is checked here against the booking's stage, so a page can't skip ahead.
// AdvertBookings, BusinessPayments, BusinessEmails and BusinessSettings are admin only collections.

import { Permissions, webMethod } from "wix-web-module";
import wixData from "wix-data";
import { currentMember } from "wix-members-backend";
import { mediaManager } from "wix-media-backend";
import { ADVERT_TERM, FOUNDING_PARTNERS, GUIDES, MAJOR_GUIDES, MAX_IMAGES, MAX_UPLOADS, PACKAGES, PUBLIC_EMAIL, SEASON, STAGE_NAMES, TERMS, TERMS_VERSION, UNSURE, checkAccept, checkAdvert, checkArtwork, checkImage, clean, cleanLine, cleanReference, makeReference, nextStage } from "backend/business-core";
import { emailProblems, emailsThisMonth, isBookingLink, sendAgain, sendEmail } from "backend/business-mail";
import { askForPayment, checkPayment, findPayment, paidByHand, paymentsOpen, repairPaid, sendLink } from "backend/business-pay";
import { recordId, saveOnce, tellAboutEnquiry } from "backend/business-signup";
import { COLLECTION, OPTS, change, claim } from "backend/business-store";

const ADMIN_ROLE_ID = "00000000-0000-0000-0000-000000000001";
const MAX_OPEN_PER_EMAIL = 3;
const MAX_ENQUIRIES_A_DAY = 50;
const EMAIL_ME = `Please email me at ${PUBLIC_EMAIL} instead.`;

/* ---------- helpers, the same way traders.web.js does it ---------- */

function fail(message) {
  throw { traderMessage: message };
}

async function wrap(fn) {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (!e.traderMessage) console.error("Business error", (e && e.message) || e);
    return { ok: false, error: e.traderMessage || "Something went wrong. Please try again in a moment." };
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

// Wix only offers a backend function to pages when its export is written as
// "export const name = webMethod(Permissions.X, (input) => ...)" with the
// function written in place, so each admin export below spells that out.
const asAdmin = (input, fn) => wrap(async () => {
  if (!(await isAdmin())) fail("This page is for the site admin only.");
  return fn(input || {});
});

// Is this step allowed from here? A quick answer before doing any work.
function canStep(booking, action, message) {
  if (!nextStage(booking.stage, action)) fail(message);
}

// Moves a booking on. The stage is checked again on the newest copy, right before saving, in case two people moved
// it at once. changes can be a function of the newest copy.
async function step(booking, action, message, changes) {
  const { row, changed } = await change(COLLECTION.adverts, booking._id, (now) => {
    const stage = nextStage(now.stage, action);
    return stage ? Object.assign({}, typeof changes === "function" ? changes(now) : changes, { stage }) : null;
  });
  if (!changed) fail(message);
  return row;
}

/* ---------- the enquiry form ---------- */

export const submitAdvert = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  const i = input || {};
  if (i.trap) fail(`That did not send. ${EMAIL_ME}`);
  const { error, booking } = checkAdvert(i);
  if (error) fail(error);
  const answer = (b) => ({ sent: true, reference: b.reference, business: b.business });
  const _id = recordId("advert", i.submission, booking.contactEmail);
  const first = await wixData.get(COLLECTION.adverts, _id, OPTS);
  const again = async (b) => {
    await finish(b);
    return answer(b);
  };
  if (first) return again(first);
  const open = await wixData.query(COLLECTION.adverts).eq("contactEmail", booking.contactEmail).eq("stage", "new").count(OPTS);
  const today = await wixData.query(COLLECTION.adverts).ge("_createdDate", new Date(Date.now() - 864e5)).count(OPTS);
  if (open >= MAX_OPEN_PER_EMAIL || today >= MAX_ENQUIRIES_A_DAY) {
    const justNow = await wixData.get(COLLECTION.adverts, _id, OPTS); // the same form, sent twice at once, may be what filled it
    if (justNow) return again(justNow);
    fail(open >= MAX_OPEN_PER_EMAIL ? "I already have your enquiries and will email you back. If you need to add something, reply to my email." : `The form is very busy today. ${EMAIL_ME}`);
  }

  let reference = "";
  for (let n = 0; n < 5 && !reference; n++) {
    const made = makeReference();
    if (await claim("reference", made, { recordId: _id })) reference = made; // so two bookings can never share one
  }
  if (!reference) fail("Something went wrong. Please try again in a moment.");
  const saved = await saveOnce(COLLECTION.adverts, Object.assign({}, booking, { _id, title: booking.business, reference, stage: "new", season: SEASON.year, submittedDate: new Date() }));
  return again(saved);
}));

// The enquiry is safely saved by now, so trouble here is for the hourly job to finish, not for them to send it again.
async function finish(booking) {
  try {
    await tellAboutEnquiry(booking);
  } catch (e) {
    console.error("The emails about an enquiry could not be finished", (e && e.message) || e);
  }
}

/* ---------- the private booking page ---------- */

// The reference finds the booking and the long private code proves who is asking. One message for every miss.
async function requireBooking(input) {
  const i = input || {};
  const reference = cleanReference(i.reference);
  const booking = reference ? (await wixData.query(COLLECTION.adverts).eq("reference", reference).limit(1).find(OPTS)).items[0] : null;
  if (!booking || !(await isBookingLink(booking, i.token))) fail("This link does not work. Please use the newest email I sent you, or reply to it and I will help.");
  return booking;
}

function bookingView(b, payment) {
  return {
    reference: b.reference,
    business: b.business,
    contactName: b.contactName,
    stage: b.stage,
    package: PACKAGES[b.package] ? PACKAGES[b.package].name : "",
    guides: (b.guides || []).map((g) => GUIDES[g]).filter(Boolean),
    amount: b.amount || 0,
    note: b.note || "",
    season: ADVERT_TERM,
    foundingPartner: !!b.foundingPartner,
    terms: TERMS,
    termsVersion: b.termsVersion || TERMS_VERSION,
    agreedName: b.agreedName || "",
    agreedDate: b.agreedDate || null,
    payUrl: b.stage === "agreed" && payment && payment.status === "open" ? payment.linkUrl : "",
    paidDate: b.paidDate || null,
    artwork: b.artwork || null,
    artworkNote: b.stage === "changes" ? b.artworkNote || "" : "",
    maxImages: MAX_IMAGES
  };
}

export const getBooking = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  let booking = await requireBooking(input);
  if (booking.stage === "new" || booking.stage === "declined") fail("This booking is closed. Reply to my last email if you would like to talk about it.");
  let payment = null;
  if (booking.stage === "agreed") {
    payment = await findPayment("advert", booking._id);
    try {
      payment = await checkPayment(payment);
    } catch (e) {
      console.error("Payment could not be checked", (e && e.message) || e);
    }
    if (payment && payment.status === "paid") await repairPaid(payment);
    if (payment && payment.status === "paid") booking = await wixData.get(COLLECTION.adverts, booking._id, OPTS);
  }
  return bookingView(booking, payment);
}));

export const agreeTerms = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  const i = input || {};
  const booking = await requireBooking(i);
  const movedOn = "This booking has already moved on. Please refresh the page.";
  canStep(booking, "agree", movedOn);
  const agreedName = cleanLine(i.name, 100);
  if (i.agree !== true) fail("Please tick the box to agree the main points.");
  if (!agreedName) fail("Please type your full name.");
  if (i.termsVersion !== TERMS_VERSION) fail("The main points have changed since you opened this page. Please refresh and read them again.");
  const saved = await step(booking, "agree", movedOn, { agreedName, agreedDate: new Date(), termsVersion: TERMS_VERSION });
  let payment = null;
  try {
    payment = await askForPayment("advert", saved);
  } catch (e) {
    console.error("Advert payment could not be started", (e && e.message) || e);
  }
  await sendEmail("advertPay", saved, { payment });
  return bookingView(saved, payment);
}));

export const uploadArtwork = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  const i = input || {};
  const booking = await requireBooking(i);
  canStep(booking, "upload", "Artwork can be sent once your payment is in.");
  if ((booking.uploads || []).length >= MAX_UPLOADS) fail("You have sent a lot of pictures. Please reply to my email and I will help.");
  const image = checkImage(i.dataUrl);
  if (image.error) fail(image.error);
  const folder = booking.reference.toLowerCase();
  const upload = await mediaManager.upload(`/adverts/${folder}`, image.buffer, `${folder}-${Date.now()}.${image.ext}`, {
    mediaOptions: { mimeType: image.mime, mediaType: "image" },
    metadataOptions: { isPrivate: false, isVisitorUpload: true }
  });
  await change(COLLECTION.adverts, booking._id, (now) => ({ uploads: [...(now.uploads || []), upload.fileUrl] }));
  return { url: upload.fileUrl };
}));

export const sendArtwork = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  const booking = await requireBooking(input);
  const notNow = "Artwork can't be sent at this step. Please refresh the page.";
  canStep(booking, "sendArtwork", notNow);
  const { error, artwork } = checkArtwork(input, booking.uploads);
  if (error) fail(error);
  const saved = await step(booking, "sendArtwork", notNow, (now) => ({ artwork, artworkDate: new Date(), artworkRound: (now.artworkRound || 0) + 1 }));
  await sendEmail("artworkAlert", saved, { round: String(saved.artworkRound) });
  return bookingView(saved, null);
}));

/* ---------- Jack: trader admin ---------- */

function adminAdvert(b) {
  return {
    id: b._id, reference: b.reference, business: b.business, contactName: b.contactName, contactEmail: b.contactEmail,
    phone: b.phone || "", website: b.website || "", category: b.category || "", message: b.message || "", confirmedTrader: !!b.confirmedTrader,
    requestedPackage: b.requestedPackage || "", requestedGuides: b.requestedGuides || [],
    stage: b.stage, stageName: STAGE_NAMES[b.stage] || b.stage, package: b.package || "", guides: b.guides || [], amount: b.amount || 0, note: b.note || "", foundingPartner: !!b.foundingPartner,
    declineNote: b.declineNote || "", agreedName: b.agreedName || "", agreedDate: b.agreedDate || null, termsVersion: b.termsVersion || "",
    paidDate: b.paidDate || null, artwork: b.artwork || null, artworkNote: b.artworkNote || "", artworkRound: b.artworkRound || 0, submittedDate: b.submittedDate || b._createdDate
  };
}

export const getAdverts = webMethod(Permissions.Anyone, () => wrap(async () => {
  if (!(await isAdmin())) return { admin: false };
  const [adverts, payments, emails, emailsSent, open] = await Promise.all([
    wixData.query(COLLECTION.adverts).descending("_createdDate").limit(500).find(OPTS),
    wixData.query(COLLECTION.payments).descending("_createdDate").limit(500).find(OPTS),
    emailProblems(),
    emailsThisMonth(),
    paymentsOpen()
  ]);
  return {
    admin: true,
    paymentsOpen: open,
    emailsSent,
    adverts: adverts.items.map(adminAdvert),
    payments: payments.items.map((p) => ({ id: p._id, title: p.title, recordType: p.recordType, recordId: p.recordId, itemName: p.itemName, amount: p.amount, reference: p.reference, status: p.status, error: p.error || "", askedDate: p.askedDate || null, expires: p.expires || null, paidDate: p.paidDate || null, paidHow: p.paidHow || "" })),
    emails,
    packages: Object.keys(PACKAGES).map((id) => Object.assign({ id }, PACKAGES[id])),
    guides: Object.keys(GUIDES).map((id) => ({ id, name: GUIDES[id] })),
    majorGuides: MAJOR_GUIDES,
    foundingPartners: { taken: adverts.items.filter((b) => b.foundingPartner && b.stage !== "declined").length, total: FOUNDING_PARTNERS },
    unsure: UNSURE
  };
}));

async function adminBooking(id) {
  const b = await wixData.get(COLLECTION.adverts, clean(id, 60) || "none", OPTS);
  if (!b) fail("That booking could not be found.");
  return b;
}

export const acceptAdvert = webMethod(Permissions.Anyone, (input) => asAdmin(input, async (i) => {
  const booking = await adminBooking(i.id);
  const answered = "That booking has already been answered.";
  canStep(booking, "accept", answered);
  const chosen = checkAccept(i);
  if (chosen.error) fail(chosen.error);
  // a free Basic listing has nothing to agree, pay or send: it goes straight in, and runs 12 months from today
  if (chosen.package === "basic") {
    const now = new Date();
    const listed = await step(booking, "list", answered, Object.assign(chosen, { acceptedDate: now, approvedDate: now }));
    const sent = await sendEmail("basicListed", listed);
    return { business: listed.business, email: sent, free: true };
  }
  const saved = await step(booking, "accept", answered, Object.assign(chosen, { acceptedDate: new Date() }));
  const email = await sendEmail("advertAccepted", saved);
  return { business: saved.business, email };
}));

export const declineAdvert = webMethod(Permissions.Anyone, (input) => asAdmin(input, async (i) => {
  const booking = await adminBooking(i.id);
  const tooFar = "That booking has gone too far to decline here. Please email them.";
  canStep(booking, "decline", tooFar);
  const declineNote = clean(i.note, 500);
  if (!declineNote) fail("Please write a short note to say why.");
  const saved = await step(booking, "decline", tooFar, { declineNote });
  const email = await sendEmail("advertDeclined", saved);
  return { business: saved.business, email };
}));

// Jack must be looking at the newest artwork, not an old tab
function sameArtwork(booking, input) {
  if (Number(input.round) !== booking.artworkRound) fail("They have sent newer artwork since you opened this. Please refresh the page and look again.");
}

export const approveArtwork = webMethod(Permissions.Anyone, (input) => asAdmin(input, async (i) => {
  const booking = await adminBooking(i.id);
  const none = "There is no new artwork to approve on that booking.";
  canStep(booking, "approve", none);
  const saved = await step(booking, "approve", none, (now) => {
    sameArtwork(now, i);
    return { approvedDate: new Date(), artworkNote: "" };
  });
  const email = await sendEmail("advertApproved", saved);
  return { business: saved.business, email };
}));

export const askForChanges = webMethod(Permissions.Anyone, (input) => asAdmin(input, async (i) => {
  const booking = await adminBooking(i.id);
  const none = "There is no new artwork to send back on that booking.";
  canStep(booking, "askForChanges", none);
  const artworkNote = clean(i.note, 500);
  if (!artworkNote) fail("Please write a short note to say what to change.");
  const saved = await step(booking, "askForChanges", none, (now) => {
    sameArtwork(now, i);
    return { artworkNote };
  });
  const email = await sendEmail("artworkChanges", saved, { round: String(saved.artworkRound) });
  return { business: saved.business, email };
}));

export const resendEmail = webMethod(Permissions.Anyone, (input) => asAdmin(input, async (i) => {
  const id = clean(i.id, 60);
  if (!(await emailProblems()).some((e) => e.id === id)) fail("That email is not waiting to be sent again.");
  const { email, why } = await sendAgain(id, i.second === true);
  if (why) fail(why);
  return { email };
}));

// id is a payment. recordType and recordId start one that never got going, for example a trader approved before
// this was built, or a booking where the first try failed.
export const sendPaymentLink = webMethod(Permissions.Anyone, (input) => asAdmin(input, async (i) => {
  let id = clean(i.id, 60);
  if (!id && i.recordId) {
    const type = i.recordType === "advert" ? "advert" : "trader";
    const record = await wixData.get(type === "advert" ? COLLECTION.adverts : COLLECTION.traders, clean(i.recordId, 60), OPTS);
    if (!record || (type === "advert" ? record.stage !== "agreed" : record.status !== "live" && record.status !== "paused")) fail("There is nothing to pay on that one yet.");
    const row = await askForPayment(type, record);
    if (!row) fail("There is nothing to pay on that plan.");
    id = row._id;
  }
  const { row, email, why } = await sendLink(id || "none");
  if (why) fail(why);
  return { title: row.title, email };
}));

export const markPaidByHand = webMethod(Permissions.Anyone, (input) => asAdmin(input, async (i) => {
  const { row, linkLeftOn, stuck, why } = await paidByHand(clean(i.id, 60) || "none", i.anyway === true);
  if (why) fail(why);
  if (stuck) return { title: row.title, status: row.status, stuck, message: "Their card link could not be checked or switched off, so nothing has been marked as paid. Try again in a few minutes, or switch the link off in your Wix dashboard first. If you mark it as paid anyway, they could still pay by card as well." };
  return { title: row.title, status: row.status, linkLeftOn: !!linkLeftOn };
}));
