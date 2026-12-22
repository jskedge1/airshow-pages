// backend/business-mail.js
// Sends every email for trader and advert sign ups, and keeps a row for each one in BusinessEmails.
// A failed email never stops a sign up: sendEmail doesn't throw, it records what went wrong and Jack
// sees it in trader admin with a button to send it again.
// Needs the npm packages @wix/email-transmissions and @wix/essentials (see velo/BUSINESS-SIGNUP.md).

import wixData from "wix-data";
import { getSecret } from "wix-secrets-backend";
import { emailTransmissions } from "@wix/email-transmissions";
import { auth } from "@wix/essentials";
import { EMAILS, EMAIL_LIMITS, PUBLIC_EMAIL, SAME_KEY_MS, SITE, buildEmail, cleanEmail, cleanLine, fixedGuid, hashToken, isToken, makeToken } from "backend/business-core";
import { COLLECTION, OPTS, change, claim, claimNumber, claimed, insertOnce, unclaim } from "backend/business-store";

const SENDER_NAME = "Jack at UK Airshow Guide";

// Jack's own address is kept in the Wix Secrets Manager because this code is public.
async function alertAddress() {
  try {
    return cleanEmail(await getSecret("businessAlertEmail")) || PUBLIC_EMAIL;
  } catch (e) {
    return PUBLIC_EMAIL;
  }
}

// A fresh private link for each email. Only its hash is saved, in a row of its own, so every link sent keeps working.
async function bookingLink(record) {
  const { token, hash } = makeToken();
  await claim("booking link", `${record._id} ${hash}`, { title: `booking link: ${record.reference}`, recordId: record._id });
  return `${SITE}business-booking?b=${record.reference}&t=${token}`;
}

export async function isBookingLink(booking, token) {
  return isToken(token) && !!(await claimed("booking link", `${booking._id} ${hashToken(token)}`));
}

// Every email takes a numbered place for the month, and emails set off by the public forms also take one for the day
// and one for the address. Places are taken by adding rows with fixed ids, so many at once can't slip past a limit.
// Form emails count up from 1 and stop at publicMonth. The rest count down from the top. Returns why not, or "".
async function takePlaces(row, { toJack, fromPublic }) {
  const month = new Date().toISOString().slice(0, 7);
  const day = new Date().toISOString().slice(0, 10);
  const took = [];
  const full = async (group, max) => {
    const id = await claimNumber("email", group, max, { recordId: row._id });
    if (id) took.push(id);
    return !id;
  };
  let why = "";
  if (fromPublic && !toJack && (await full(`${day} to ${row.toEmail}`, EMAIL_LIMITS.addressDay))) why = "This address has already had several emails today.";
  else if (fromPublic && (await full(`${day} from the forms`, EMAIL_LIMITS.publicDay))) why = "The daily limit for emails from the forms has been reached.";
  else if (fromPublic && (await full(month, EMAIL_LIMITS.publicMonth))) why = "The monthly limit for emails from the forms has been reached.";
  else if (!fromPublic && !(await takeMonthPlace(row))) why = "The monthly email limit has been reached.";
  if (why) await Promise.all(took.map(unclaim));
  return why;
}

async function transmit({ mail, toEmail, replyTo, key }) {
  const send = auth.elevate(emailTransmissions.sendEmailTransmission);
  const message = {
    emailSubject: mail.subject,
    emailHtmlContent: mail.html,
    emailTextContent: mail.text,
    senderName: SENDER_NAME,
    senderEmailAddress: PUBLIC_EMAIL,
    replyTo: { emailAddress: replyTo },
    toRecipients: [{ emailAddress: toEmail }],
    type: "TRANSACTIONAL"
  };
  let res;
  try {
    res = await send(message, { idempotencyKey: fixedGuid(key) });
  } catch (e) {
    // Until the sender address is verified in Wix, send from Wix's own address instead. Replies still come to the site.
    if (!/UNVERIFIED_SENDER/.test(errorText(e))) throw e;
    delete message.senderEmailAddress;
    res = await send(message, { idempotencyKey: fixedGuid(key, "wix sender") });
  }
  const status = res && res.emailTransmission && res.emailTransmission.status;
  if (status === "REJECTED" || status === "ABORTED") throw new Error(`Wix did not send it (${status}).`);
}

// One email with no row in BusinessEmails, for the parent checks: the list there is not the place for a parent's address.
// It still counts towards the daily and monthly limits. Returns true if it went. key makes sure it goes once.
export async function sendPlain({ mail, toEmail, key }) {
  try {
    const why = await takePlaces({ _id: fixedGuid("plain email", key), toEmail: hashToken(toEmail) }, { toJack: false, fromPublic: true });
    if (why) throw new Error(why);
    await transmit({ mail, toEmail, replyTo: PUBLIC_EMAIL, key });
    return true;
  } catch (e) {
    console.error("Parent email not sent", errorText(e));
    return false;
  }
}

// Short reason for Jack. Private links never reach an error message or the log.
function errorText(e) {
  let detail = "";
  try {
    detail = JSON.stringify((e && e.details) || "");
  } catch (x) {
    detail = "";
  }
  return cleanLine(`${(e && e.message) || e} ${detail}`, 400).replace(/[0-9a-f]{64}/g, "[link]");
}

const takeMonthPlace = (row) => claimNumber("email", new Date().toISOString().slice(0, 7), EMAIL_LIMITS.month, { recordId: row._id, down: true });

const emailId = (kind, record, round) => fixedGuid("email", kind, record._id, round);

// The row for an email that has been sent, or tried, already. Reminders use this to know what has gone.
export async function emailWritten(kind, record, round) {
  return wixData.get(COLLECTION.emails, emailId(kind, record, round || "1"), OPTS);
}

// After this long a failed email has to go with a new key, and could then be a second copy.
const keyStillGood = (row) => !!row.keyDate && Date.now() - new Date(row.keyDate).getTime() < SAME_KEY_MS;
const mark = async (row, changes) => (await change(COLLECTION.emails, row._id, () => changes)).row || row;

// Sends one email about one record, once. round tells apart emails that can rightly go twice (a second note, a
// second reminder). again is the BusinessEmails row when Jack presses Send again.
// The row is added first. It has a fixed id, so adding it is what makes sure each email goes once.
// Returns "sent", "failed", "held" (over a limit), "dropped" (no longer makes sense) or "already".
export async function sendEmail(kind, record, options) {
  const { payment = null, round = "1", again = null, second = false } = options || {};
  const spec = EMAILS[kind];
  let row = again;
  let gone = false;
  try {
    const context = { record, payment };
    if (!spec.ok(context)) {
      if (row) await mark(row, { status: "dropped", error: "No longer needed." });
      return "dropped";
    }
    const toEmail = spec.toJack ? await alertAddress() : cleanEmail(record.contactEmail);
    if (!row) {
      const fresh = emailRow(kind, record, payment, round, { toEmail, status: "sending", error: "", tries: 0 });
      if (!(await insertOnce(COLLECTION.emails, fresh))) return "already";
      row = fresh;
      const why = toEmail ? await takePlaces(row, { toJack: !!spec.toJack, fromPublic: !!spec.public }) : "";
      if (why) {
        await mark(row, { status: "held", error: why });
        return "held";
      }
    } else if (row.status === "held") {
      await takeMonthPlace(row); // Jack is sending it over the limit, but it still counts
    }
    if (!toEmail) throw new Error("There is no email address to send to.");
    if (spec.link) context.link = await bookingLink(record);
    // Within the hour the same key is used again, so if the last try did go there is still only one copy.
    // sendAgain has already asked Jack about a second copy, so only his yes gets a new key.
    const key = row.keyDate && !(second && !keyStillGood(row)) ? { keyNumber: row.keyNumber, keyDate: row.keyDate } : { keyNumber: (row.keyNumber || 0) + 1, keyDate: new Date() };
    row = await mark(row, Object.assign({ status: "sending", error: "", toEmail, tries: (row.tries || 0) + 1 }, key));
    await transmit({ mail: buildEmail(kind, context), toEmail, replyTo: spec.toJack ? cleanEmail(record.contactEmail) || PUBLIC_EMAIL : PUBLIC_EMAIL, key: `${row._id}|${key.keyNumber}` });
    gone = true;
    await mark(row, { status: "sent", error: "", sentDate: new Date() });
    return "sent";
  } catch (e) {
    const reason = errorText(e);
    console.error(`Business email ${kind} failed`, reason);
    try {
      if (gone) await mark(row, { status: "sent", error: "", sentDate: new Date() });
      else if (row) await change(COLLECTION.emails, row._id, (now) => (now.status === "sent" ? null : { status: "failed", error: reason }));
      // it failed before it was written down, so write it down now or nobody would know
      else await insertOnce(COLLECTION.emails, emailRow(kind, record, payment, round, { toEmail: "", status: "failed", error: reason, tries: 0 }));
    } catch (x) {
      console.error("Business email row could not be saved", errorText(x));
    }
    return gone ? "sent" : "failed";
  }
}

// Looking first saves a pile of refused inserts in the log when the hourly job asks again and again.
export async function sendOnce(kind, record, round, payment) {
  return (await emailWritten(kind, record, round)) ? "already" : sendEmail(kind, record, { round: round || "1", payment });
}

function emailRow(kind, record, payment, round, rest) {
  const spec = EMAILS[kind];
  return Object.assign({
    _id: emailId(kind, record, round),
    title: `${spec.label}: ${record.business || record.title || ""}`,
    kind,
    recordType: record.reference && record.stage ? "advert" : "trader",
    recordId: record._id,
    paymentId: payment ? payment._id : "",
    round: String(round),
    note: record.missingShows || "", // kept so it is still there if this has to be sent again
    toJack: !!spec.toJack,
    fromPublic: !!spec.public
  }, rest);
}

// The admin button: build the email again from how things stand now, and send it. second is Jack saying a possible
// second copy is fine. Returns { email } or { why }.
export async function sendAgain(id, second) {
  const row = await wixData.get(COLLECTION.emails, id, OPTS);
  if (!row || !EMAILS[row.kind]) return { why: "That email is not waiting to be sent again." };
  if (row.keyDate && !keyStillGood(row) && !second) return { why: "It is over an hour since this was last tried, so sending it again could be a second copy. Please refresh the page and check first." };
  const record = await wixData.get(row.recordType === "advert" ? COLLECTION.adverts : COLLECTION.traders, row.recordId, OPTS);
  if (!record) {
    await mark(row, { status: "dropped", error: "The listing or booking has gone." });
    return { email: "dropped" };
  }
  if (row.note && !(await claimed("sign up finished", record._id))) record.missingShows = row.note;
  const payment = row.paymentId ? await wixData.get(COLLECTION.payments, row.paymentId, OPTS) : null;
  return { email: await sendEmail(row.kind, record, { payment, round: row.round, again: row, second }) };
}

// Failed, held back, or started and never finished.
export async function emailProblems() {
  const bad = await wixData.query(COLLECTION.emails).hasSome("status", ["failed", "held", "sending"]).descending("_createdDate").limit(100).find(OPTS);
  const tenMinutesAgo = Date.now() - 6e5;
  return bad.items
    .filter((r) => r.status !== "sending" || new Date(r._updatedDate || r._createdDate).getTime() < tenMinutesAgo)
    .map((r) => ({ id: r._id, title: r.title, toEmail: r.toEmail, toJack: !!r.toJack, status: r.status, error: r.status === "sending" ? "It started but did not finish, so it may not have gone." : r.error, date: r._createdDate,
      // until then, sending again can't make a second copy. Nothing here means it was never tried.
      sameUntil: r.keyDate ? new Date(new Date(r.keyDate).getTime() + SAME_KEY_MS) : null }));
}

export async function emailsThisMonth() {
  const now = new Date();
  return wixData.query(COLLECTION.emails).hasSome("status", ["sending", "sent"]).ge("_createdDate", new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))).count(OPTS);
}
