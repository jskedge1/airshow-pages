// backend/business-mail.js
// Sends every email for trader and advert sign ups, and keeps a row for each one in BusinessEmails.
// A failed email never stops a sign up: sendEmail doesn't throw, it records what went wrong and Jack
// sees it in trader admin with a button to send it again.
// Needs the npm packages @wix/email-transmissions and @wix/essentials (see velo/BUSINESS-SIGNUP.md).

import wixData from "wix-data";
import { getSecret } from "wix-secrets-backend";
import { emailTransmissions } from "@wix/email-transmissions";
import { auth } from "@wix/essentials";
import { EMAILS, PUBLIC_EMAIL, SITE, buildEmail, cleanEmail, cleanLine, emailBlocked, fixedGuid, makeToken } from "backend/business-core";

export const COLLECTION = { emails: "BusinessEmails", adverts: "AdvertBookings", payments: "BusinessPayments", settings: "BusinessSettings", traders: "Traders" };
// consistentRead: always the newest copy, because these steps follow straight after each other
export const OPTS = { suppressAuth: true, consistentRead: true };
const SENDER_NAME = "Jack at UK Airshow Guide";

// Jack's own address is kept in the Wix Secrets Manager because this code is public.
async function alertAddress() {
  try {
    return cleanEmail(await getSecret("businessAlertEmail")) || PUBLIC_EMAIL;
  } catch (e) {
    return PUBLIC_EMAIL;
  }
}

// A fresh private link for each email. Only the hash is saved, so older links are kept working by their own hashes.
async function bookingLink(record) {
  const { token, hash } = makeToken();
  const fresh = (await wixData.get(COLLECTION.adverts, record._id, OPTS)) || record;
  fresh.tokenHashes = [...(fresh.tokenHashes || []), hash].slice(-20);
  await wixData.update(COLLECTION.adverts, fresh, OPTS);
  record.tokenHashes = fresh.tokenHashes;
  return `${SITE}business-booking?b=${record.reference}&t=${token}`;
}

async function whyBlocked(toEmail, toJack, fromPublic) {
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const dayAgo = new Date(now.getTime() - 864e5);
  const went = () => wixData.query(COLLECTION.emails).hasSome("status", ["sending", "sent"]);
  const [month, publicMonth, publicDay, addressDay] = await Promise.all([
    went().ge("_createdDate", monthStart).count(OPTS),
    went().ge("_createdDate", monthStart).eq("fromPublic", true).count(OPTS),
    went().ge("_createdDate", dayAgo).eq("fromPublic", true).count(OPTS),
    went().ge("_createdDate", dayAgo).eq("toEmail", toEmail).count(OPTS)
  ]);
  return emailBlocked({ fromPublic, toJack, month, publicMonth, publicDay, addressDay });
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

// Sends one email about one record, once. round tells apart emails that can rightly go twice (a second note, a
// second reminder). again is the BusinessEmails row when Jack presses Send again.
// Returns "sent", "failed", "held" (over a limit), "dropped" (no longer makes sense) or "already".
export async function sendEmail(kind, record, options) {
  const { payment = null, round = "1", again = null } = options || {};
  const spec = EMAILS[kind];
  let row = again;
  let gone = false;
  try {
    const context = { record, payment };
    if (!spec.ok(context)) {
      if (row) await wixData.update(COLLECTION.emails, Object.assign(row, { status: "dropped", error: "No longer needed." }), OPTS);
      return "dropped";
    }
    const toEmail = spec.toJack ? await alertAddress() : cleanEmail(record.contactEmail);
    const blocked = again || !toEmail ? "" : await whyBlocked(toEmail, !!spec.toJack, !!spec.public);
    if (!row) {
      try {
        row = await wixData.insert(COLLECTION.emails, emailRow(kind, record, payment, round, { toEmail, status: blocked ? "held" : "sending", error: blocked, tries: blocked ? 0 : 1 }), OPTS);
      } catch (e) {
        const there = await wixData.get(COLLECTION.emails, fixedGuid("email", kind, record._id, round), OPTS);
        if (there) return "already";
        throw e;
      }
      if (blocked) return "held";
    } else {
      row = await wixData.update(COLLECTION.emails, Object.assign(row, { status: "sending", error: "", toEmail, tries: (row.tries || 0) + 1 }), OPTS);
    }
    if (!toEmail) throw new Error("There is no email address to send to.");
    if (spec.link) context.link = await bookingLink(record);
    await transmit({ mail: buildEmail(kind, context), toEmail, replyTo: spec.toJack ? cleanEmail(record.contactEmail) || PUBLIC_EMAIL : PUBLIC_EMAIL, key: `${row._id}|${row.tries}` });
    gone = true;
    await wixData.update(COLLECTION.emails, Object.assign(row, { status: "sent", error: "", sentDate: new Date() }), OPTS);
    return "sent";
  } catch (e) {
    const reason = errorText(e);
    console.error(`Business email ${kind} failed`, reason);
    try {
      if (gone) await wixData.update(COLLECTION.emails, Object.assign(row, { status: "sent", error: "", sentDate: new Date() }), OPTS);
      else if (row) await wixData.update(COLLECTION.emails, Object.assign(row, { status: "failed", error: reason }), OPTS);
      // it failed before it was written down, so write it down now or nobody would know
      else await wixData.insert(COLLECTION.emails, emailRow(kind, record, payment, round, { toEmail: "", status: "failed", error: reason, tries: 0 }), OPTS);
    } catch (x) {
      console.error("Business email row could not be saved", errorText(x));
    }
    return gone ? "sent" : "failed";
  }
}

function emailRow(kind, record, payment, round, rest) {
  const spec = EMAILS[kind];
  return Object.assign({
    _id: fixedGuid("email", kind, record._id, round),
    title: `${spec.label}: ${record.business || record.title || ""}`,
    kind,
    recordType: record.reference && record.stage ? "advert" : "trader",
    recordId: record._id,
    paymentId: payment ? payment._id : "",
    round: String(round),
    toJack: !!spec.toJack,
    fromPublic: !!spec.public
  }, rest);
}

// The admin button: build the email again from how things stand now, and send it.
export async function sendAgain(emailId) {
  const row = await wixData.get(COLLECTION.emails, emailId, OPTS);
  if (!row || !EMAILS[row.kind]) return null;
  const record = await wixData.get(row.recordType === "advert" ? COLLECTION.adverts : COLLECTION.traders, row.recordId, OPTS);
  if (!record) {
    await wixData.update(COLLECTION.emails, Object.assign(row, { status: "dropped", error: "The listing or booking has gone." }), OPTS);
    return "dropped";
  }
  const payment = row.paymentId ? await wixData.get(COLLECTION.payments, row.paymentId, OPTS) : null;
  return sendEmail(row.kind, record, { payment, round: row.round, again: row });
}

// Failed, held back, or started and never finished.
export async function emailProblems() {
  const bad = await wixData.query(COLLECTION.emails).hasSome("status", ["failed", "held", "sending"]).descending("_createdDate").limit(100).find(OPTS);
  const tenMinutesAgo = Date.now() - 6e5;
  return bad.items
    .filter((r) => r.status !== "sending" || new Date(r._updatedDate || r._createdDate).getTime() < tenMinutesAgo)
    .map((r) => ({ id: r._id, title: r.title, toEmail: r.toEmail, toJack: !!r.toJack, status: r.status, error: r.status === "sending" ? "It started but did not finish, so it may not have gone." : r.error, date: r._createdDate }));
}

export async function emailsThisMonth() {
  const now = new Date();
  return wixData.query(COLLECTION.emails).hasSome("status", ["sending", "sent"]).ge("_createdDate", new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))).count(OPTS);
}
