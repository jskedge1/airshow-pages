// backend/care-core.js
// Age and parent checks for members under 18 (22 Dec 2026). Used by care.web.js and hq.web.js.
// It stands on its own on purpose: no other backend file on the site has to change for it to work.
//
// The rules, as Jack set them:
//   * private chat with him is for 18 and over. Under 18s can only email him
//   * an under 18 gives a parent or carer's email address, and an automatic email asks that person who they are
//   * that address has to have been working for more than a month
// Nobody can tell a person's age, or how old a mailbox is, from an email address. So the month is measured here: the
// parent says yes, and at least 30 days later a second email to the same address has to be answered as well.
//
// One MemberCare row per member, every permission Admin:
//   memberId, says ("adult", "teen", "child": what the member told us), age ("adult", "young": what Jack marked),
//   parentName, parentEmail, parentState, tokenHash, askedOn, yesOn, clearedOn, asks
// parentState: "" none, "asked", "yes" (said yes, month running), "again" (second email sent), "ok" (cleared), "no", "lapsed"
import wixData from "wix-data";
import { createHash, randomBytes } from "crypto";
import { emailTransmissions } from "@wix/email-transmissions";
import { auth } from "@wix/essentials";

const SITE = "https://www.ukairshowguide.co.uk/";
const PUBLIC_EMAIL = "contactus@ukairshowguide.co.uk";

const OPTS = { suppressAuth: true, consistentRead: true };
const CARE = "MemberCare";
const MEMBERS = "Members/PrivateMembersData";
const VOLS = "TeamVolunteers";
const DAY = 864e5;
export const MONTH_DAYS = 30;
export const ANSWER_DAYS = 14;
const MAX_ASKS = 3;
const EMAILS_A_DAY = 30; // the site shares one monthly allowance with the trader and advert emails

// Throwaway inboxes that anyone can open. A short list of the common ones, not every one there is.
const THROWAWAY = /@(mailinator|guerrillamail|guerrillamailblock|sharklasers|10minutemail|tempmail|temp-mail|yopmail|trashmail|getnada|dispostable|maildrop|throwawaymail|fakeinbox|mintemail|moakt|emailondeck)\./;

export const careFail = (message) => { throw { careMessage: message }; };

/* ---------- small helpers ---------- */

const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const cleanLine = (v, max) => String(typeof v === "string" ? v : "").replace(/[\u0000-\u001f\u007f\s]+/g, " ").trim().slice(0, max);
const hashToken = (token) => createHash("sha256").update(String(token)).digest("hex");
const isToken = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);

// Only the hash is ever saved, so nobody reading the collection can open a parent's link.
function makeToken() {
  const token = randomBytes(32).toString("hex");
  return { token, hash: hashToken(token) };
}

function guidFrom(text) {
  const h = createHash("sha256").update(text).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

function cleanEmail(value) {
  const v = cleanLine(value, 1000).toLowerCase();
  return v.length <= 150 && /^[^\s@<>,;:"'()\\]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(v) ? v : "";
}

/* ---------- sending an email ---------- */

// parts: strings are paragraphs, { list } points, { button, url } a button. Everything is escaped here.
function layout({ subject, title, parts }) {
  const font = "font-family:Barlow,Arial,Helvetica,sans-serif;";
  const html = parts.map((p) => {
    if (typeof p === "string") return `<p style="margin:0 0 16px;${font}font-size:17px;line-height:1.5;color:#13293C">${escapeHtml(p)}</p>`;
    if (p.list) return `<ul style="margin:0 0 18px;padding:0 0 0 20px;${font}font-size:17px;line-height:1.5;color:#13293C">${p.list.map((x) => `<li style="margin:0 0 6px">${escapeHtml(x)}</li>`).join("")}</ul>`;
    return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px"><tr><td bgcolor="#D74949" style="background:#D74949;border-radius:5px"><a href="${escapeHtml(p.url)}" style="display:inline-block;padding:14px 24px;${font}font-size:18px;font-weight:bold;color:#FFFFFF;text-decoration:none">${escapeHtml(p.button)}</a></td></tr></table>`;
  }).join("");
  const text = parts.map((p) => (typeof p === "string" ? p : p.list ? p.list.map((x) => `* ${x}`).join("\n") : `${p.button}:\n${p.url}`)).join("\n\n");
  const foot = `The Big Guide to UK Airshows. Reply to this email or write to ${PUBLIC_EMAIL}.`;
  return {
    subject: cleanLine(subject, 200),
    html: `<!DOCTYPE html><html lang="en-GB"><body style="margin:0;padding:0;background:#F2F4F5"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#F2F4F5"><tr><td align="center" style="padding:20px 12px"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FFFFFF"><tr><td bgcolor="#13293C" style="background:#13293C;border-bottom:4px solid #32B4AF;padding:18px 24px;${font}font-size:17px;font-weight:bold;color:#FFFFFF">The Big Guide to UK Airshows</td></tr><tr><td style="padding:28px 24px 12px"><h1 style="margin:0 0 18px;${font}font-size:26px;line-height:1.2;font-weight:600;color:#13293C">${escapeHtml(title)}</h1>${html}</td></tr><tr><td style="padding:16px 24px 22px;border-top:1px solid #DCE1E4;${font}font-size:14px;line-height:1.5;color:#4E5D68">${escapeHtml(foot)}</td></tr></table></td></tr></table></body></html>`,
    text: `${title}\n\n${text}\n\n${foot}\n`
  };
}

// Returns true if it went. A private link never reaches the log.
async function sendMail({ mail, toEmail, key }) {
  const send = auth.elevate(emailTransmissions.sendEmailTransmission);
  const message = {
    emailSubject: mail.subject,
    emailHtmlContent: mail.html,
    emailTextContent: mail.text,
    senderName: "Jack at UK Airshow Guide",
    senderEmailAddress: PUBLIC_EMAIL,
    replyTo: { emailAddress: PUBLIC_EMAIL },
    toRecipients: [{ emailAddress: toEmail }],
    type: "TRANSACTIONAL"
  };
  const why = (e) => `${(e && e.message) || e} ${JSON.stringify((e && e.details) || "")}`.slice(0, 400).replace(/[0-9a-f]{64}/g, "[link]");
  try {
    let res;
    try {
      res = await send(message, { idempotencyKey: guidFrom(key) });
    } catch (e) {
      // until the sender address is verified in Wix, send from Wix's own address. Replies still come to the site
      if (!/UNVERIFIED_SENDER/.test(why(e))) throw e;
      delete message.senderEmailAddress;
      res = await send(message, { idempotencyKey: guidFrom(key + " wix sender") });
    }
    const status = res && res.emailTransmission && res.emailTransmission.status;
    if (status === "REJECTED" || status === "ABORTED") throw new Error(`Wix did not send it (${status}).`);
    return true;
  } catch (e) {
    console.error("Parent email not sent", why(e));
    return false;
  }
}

/* ---------- reading ---------- */

export function ageOf(row) {
  if (!row) return "";
  if (row.age === "adult" || row.age === "young") return row.age;
  return row.says === "teen" || row.says === "child" ? "young" : "";
}

// Throws if it cannot read, so nobody is ever treated as 18 or over by mistake.
export async function rowsFor(ids) {
  if (!ids.length) return {};
  const out = {};
  const { items } = await wixData.query(CARE).hasSome("memberId", ids).limit(1000).find(OPTS);
  items.forEach((r) => { if (!out[r.memberId] || ageOf(r) === "young") out[r.memberId] = r; });
  return out;
}

export async function agesOf(ids) {
  try {
    const rows = await rowsFor(ids);
    return Object.fromEntries(Object.entries(rows).map(([id, r]) => [id, ageOf(r)]));
  } catch (e) {
    console.error("Age marks could not be read", e);
    return {};
  }
}

const iso = (d) => (d ? new Date(d).toISOString() : null);
export const monthDue = (row) => (row && row.yesOn ? new Date(new Date(row.yesOn).getTime() + MONTH_DAYS * DAY) : null);

export function careView(row) {
  const r = row || {};
  return { age: ageOf(r), says: r.says || "", parent: { state: r.parentState || "", name: r.parentName || "", email: r.parentEmail || "", askedOn: iso(r.askedOn), yesOn: iso(r.yesOn), monthDue: iso(monthDue(r)), clearedOn: iso(r.clearedOn) } };
}

// Why this member cannot be switched on as a volunteer yet, or "".
export async function volunteerStop(memberId, name) {
  let row;
  try {
    row = (await rowsFor([memberId]))[memberId];
  } catch (e) {
    return "I could not check their age just now, so nothing has changed. Please try again.";
  }
  const age = ageOf(row);
  if (age === "adult" || (!age && row && row.says === "adult")) return "";
  if (!age) return `I do not know if ${name} is 18 or over yet. They can answer that in My Profile, or I can mark it in Messages.`;
  if (row.says === "child") return `${name} says they are under 16. Accounts are for people aged 16 and over.`;
  if (row.parentState === "ok") return "";
  const why = {
    asked: "Their parent or carer has been emailed and has not answered yet.",
    yes: `Their parent or carer said yes. The one month check is due on ${dayName(monthDue(row))}.`,
    again: "The one month check has been emailed to their parent or carer. It has not been answered yet.",
    no: "Their parent or carer said no.",
    lapsed: "Their parent or carer did not answer."
  };
  return `${name} is under 18. ${why[row.parentState] || "They have not given a parent or carer's email address yet."}`;
}

const dayName = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

/* ---------- saving ---------- */

async function save(memberId, changes) {
  const row = (await rowsFor([memberId]))[memberId];
  if (row) return wixData.update(CARE, Object.assign({}, row, changes), OPTS);
  return wixData.insert(CARE, Object.assign({ title: "Age and parent check", memberId, says: "", age: "", parentState: "" }, changes), OPTS);
}

// Jack's own mark. It always wins over what the member said.
export async function markAge(memberId, age) {
  await save(memberId, { age, setOn: new Date() });
  return { memberId, age: ageOf((await rowsFor([memberId]))[memberId]) };
}

// The member answers once. Only Jack can change it after that, so a no can't quietly become a yes.
export async function sayAge(memberId, says) {
  if (!["adult", "teen", "child"].includes(says)) careFail("Please pick your age.");
  const row = (await rowsFor([memberId]))[memberId];
  if (row && (row.says || row.age)) careFail("Your age is already saved. If it is wrong, please email me.");
  return careView(await save(memberId, { says, saidOn: new Date() }));
}

/* ---------- the parent's email ---------- */

// kim.smith+mum@gmail.com and kimsmith@googlemail.com are the same inbox
export function sameInbox(a, b) {
  const plain = (v) => {
    let [name, host] = String(v || "").toLowerCase().split("@");
    if (!host) return "";
    name = name.split("+")[0];
    if (host === "googlemail.com") host = "gmail.com";
    if (host === "gmail.com") name = name.replace(/\./g, "");
    return name + "@" + host;
  };
  return !!plain(a) && plain(a) === plain(b);
}

const linkFor = (memberId, token) => `${SITE}my-profile?parent=${memberId}.${token}`;

function parentMail(first, parentName, url, second) {
  const hello = `Hello ${parentName},`;
  return second
    ? layout({
      subject: `One month check for ${first}, UK Airshow Guide`,
      title: "Still happy with this?",
      parts: [hello, `About a month ago you said you are the parent or carer of ${first}, and that they can take part in UK Airshow Guide. I check once more after a month, to make sure this is a real address that you still use.`, { button: "Answer yes or no", url }, `If you do not answer within ${ANSWER_DAYS} days, ${first} will not be able to volunteer.`, "Jack Skedge, UK Airshow Guide"]
    })
    : layout({
      subject: `${first} gave me your email address, UK Airshow Guide`,
      title: "Are you their parent or carer?",
      parts: [hello, `I'm Jack, and I run UK Airshow Guide, a website that helps people plan a day at an airshow. ${first} has an account, says they are under 18, and gave me this address as their parent or carer's.`, "Please tell me if that is right, and if you are happy for them to take part.",
        { list: ["There is no private chat between me and anyone under 18. They can only email me.", "Volunteering means sending in photos, videos, reviews or tips from shows. They never have to meet me or anyone else.", "I will email you once more in a month to check this address is still yours."] },
        { button: "Answer yes or no", url }, `If you do not know ${first}, please choose no, or ignore this email. I delete your address after ${ANSWER_DAYS} days if there is no answer.`, "Jack Skedge, UK Airshow Guide"]
    });
}

const firstOf = (m) => cleanLine(String((m && (m.firstName || (m.contactDetails && m.contactDetails.firstName) || m.name || m.nickname || (m.profile && m.profile.nickname))) || "A member"), 40).split(" ")[0];

export async function askParent(member, input) {
  const id = member._id;
  const row = (await rowsFor([id]))[id];
  if (ageOf(row) !== "young") careFail("This is only for members under 18.");
  if (row.says === "child") careFail("Accounts are for people aged 16 and over. Please ask a parent or carer to email me.");
  if (["yes", "again", "ok"].includes(row.parentState)) careFail("Your parent or carer has already answered.");
  if (row.parentState === "no") careFail("Your parent or carer said no. If that is a mistake, please ask them to email me.");
  if ((row.asks || 0) >= MAX_ASKS) careFail("That is the most times I can send this. Please ask your parent or carer to email me.");
  if (row.askedOn && Date.now() - new Date(row.askedOn).getTime() < 10 * 6e4) careFail("An email went a few minutes ago. Please give it ten minutes before trying again.");
  const parentName = cleanLine(input && input.parentName, 40).replace(/[<>@]|https?:|www\./gi, "");
  const parentEmail = cleanEmail(input && input.parentEmail);
  if (parentName.length < 2) careFail("Please add your parent or carer's name.");
  if (!parentEmail) careFail("That email address does not look right. Please check it.");
  if (sameInbox(parentEmail, member.loginEmail)) careFail("That is your own email address. I need your parent or carer's.");
  if (THROWAWAY.test(parentEmail)) careFail("I can't use a throwaway email address. Please give the one your parent or carer really uses.");
  // an address that already belongs to another member who is under 18 can't be the parent
  const { items } = await wixData.query(MEMBERS).eq("loginEmail", parentEmail).limit(1).find(OPTS);
  if (items[0] && ageOf((await rowsFor([items[0]._id]))[items[0]._id]) === "young") careFail("I can't use that address. Please give the one your parent or carer really uses.");
  const today = await wixData.query(CARE).ge("askedOn", new Date(Date.now() - DAY)).count(OPTS);
  if (today >= EMAILS_A_DAY) careFail("I have sent as many of these as I can today. Please try again tomorrow.");
  const { token, hash } = makeToken();
  await save(id, { parentName, parentEmail, parentState: "asked", tokenHash: hash, askedOn: new Date(), asks: (row.asks || 0) + 1, yesOn: null, clearedOn: null });
  if (!(await sendMail({ mail: parentMail(firstOf(member), parentName, linkFor(id, token), false), toEmail: parentEmail, key: hash }))) {
    await save(id, { parentState: "", tokenHash: "", parentEmail: "", askedOn: null, asks: row.asks || 0 });
    careFail("The email could not be sent. Please try again later, or ask your parent or carer to email me.");
  }
  return careView((await rowsFor([id]))[id]);
}

/* ---------- the parent answers ---------- */

const GONE = "This link has been used or has run out. If you need me, please email contactus@ukairshowguide.co.uk.";

async function fromLink(link) {
  const [id, token] = String(link || "").split(".");
  if (!/^[0-9a-f-]{36}$/i.test(id || "") || !isToken(token)) careFail(GONE);
  const row = (await rowsFor([id]))[id];
  if (!row || !row.tokenHash || row.tokenHash !== hashToken(token) || !["asked", "again"].includes(row.parentState)) careFail(GONE);
  if (Date.now() - new Date(row.askedOn).getTime() > ANSWER_DAYS * DAY) careFail(GONE);
  return row;
}

const memberById = async (id) => (await wixData.query(MEMBERS).eq("_id", id).limit(1).find(OPTS)).items[0];

// Opening the link changes nothing, because email programs open links by themselves to check them.
export async function parentSees(link) {
  const row = await fromLink(link);
  return { first: firstOf(await memberById(row.memberId)), parentName: row.parentName, second: row.parentState === "again" };
}

export async function parentAnswers(link, answer, isAdult) {
  const row = await fromLink(link);
  const second = row.parentState === "again";
  if (answer !== "yes" && answer !== "no") careFail("Please choose yes or no.");
  if (answer === "yes" && isAdult !== true) careFail("Please tick the box to say you are 18 or over and their parent or carer.");
  const now = new Date();
  if (answer === "no") {
    await save(row.memberId, { parentState: "no", tokenHash: "", parentEmail: "", parentName: "", clearedOn: null });
    await pauseVolunteer(row.memberId);
  } else if (second) await save(row.memberId, { parentState: "ok", tokenHash: "", clearedOn: now });
  else await save(row.memberId, { parentState: "yes", tokenHash: "", yesOn: now });
  return { answer, second, monthDue: answer === "yes" && !second ? iso(now.getTime() + MONTH_DAYS * DAY) : null };
}

async function pauseVolunteer(memberId) {
  const { items } = await wixData.query(VOLS).eq("memberId", memberId).limit(5).find(OPTS);
  await Promise.all(items.filter((v) => v.status === "active").map((v) => wixData.update(VOLS, Object.assign({}, v, { status: "paused" }), OPTS)));
}

/* ---------- the month check ---------- */

// Runs whenever somebody opens My Profile or Jack opens the admin, so it needs no scheduled job on the site.
export async function careTick() {
  try {
    await runCare(new Date());
  } catch (e) {
    console.error("The month check did not run", (e && e.message) || e);
  }
}

// Adding a row with a fixed id only works once, so two visits at the same moment can't send the email twice.
async function onlyOnce(id) {
  try {
    await wixData.insert(CARE, { _id: id, title: "Month email sent", memberId: "", says: "", age: "", parentState: "" }, OPTS);
    return true;
  } catch (e) {
    return false;
  }
}

// Sends the one month email when it is due, and lets go of addresses nobody answered from.
export async function runCare(now) {
  const { items } = await wixData.query(CARE).hasSome("parentState", ["asked", "yes", "again"]).limit(1000).find(OPTS);
  let sent = 0;
  for (const row of items) {
    try {
      const waited = (d) => (now.getTime() - new Date(d).getTime()) / DAY;
      if (row.parentState === "yes") {
        if (now < monthDue(row) || sent >= 20) continue;
        const once = guidFrom(`month ${row.memberId} ${new Date(row.yesOn).toISOString()}`);
        if (!(await onlyOnce(once))) continue;
        const { token, hash } = makeToken();
        const first = firstOf(await memberById(row.memberId));
        await save(row.memberId, { parentState: "again", tokenHash: hash, askedOn: now });
        if (await sendMail({ mail: parentMail(first, row.parentName, linkFor(row.memberId, token), true), toEmail: row.parentEmail, key: hash })) sent++;
        else {
          await save(row.memberId, { parentState: "yes", tokenHash: "", askedOn: row.askedOn });
          await wixData.remove(CARE, once, OPTS); // so the next visit tries again
        }
      } else if (waited(row.askedOn) > ANSWER_DAYS) {
        await save(row.memberId, { parentState: "lapsed", tokenHash: "", parentEmail: "", parentName: "", yesOn: null });
      }
    } catch (e) {
      console.error("Parent check stopped for one member", (e && (e.careMessage || e.message)) || e);
    }
  }
  return sent;
}

// Everyone under 18, for the admin.
export async function listYoung() {
  const { items } = await wixData.query(CARE).limit(1000).find(OPTS);
  const young = items.filter((r) => ageOf(r) === "young");
  const ids = young.map((r) => r.memberId);
  const people = ids.length ? (await wixData.query(MEMBERS).hasSome("_id", ids).limit(1000).find(OPTS)).items : [];
  const by = Object.fromEntries(people.map((p) => [p._id, p]));
  return young.filter((r) => by[r.memberId]).map((r) => Object.assign({ memberId: r.memberId, email: by[r.memberId].loginEmail || "" }, careView(r)));
}
