// backend/business-pay.js
// Payment links for trader plans and adverts, and what happens once one is paid.
// Nothing here can charge a card. It makes a one time Wix payment link, then asks Wix whether it has been paid.
// Until paymentsOpen is ticked in the BusinessSettings collection, no links are made and payments wait for Jack.
// Needs the npm packages @wix/get-paid and @wix/essentials (see velo/BUSINESS-SIGNUP.md).

import wixData from "wix-data";
import { paymentLinks } from "@wix/get-paid";
import { auth } from "@wix/essentials";
import { PACKAGES, SEASON, TRADER_PLANS, cleanLine, fixedGuid, makeReference, nextStage, packagePrice, paymentPayload, readPaymentLink, seasonOver, traderPrice } from "backend/business-core";
import { sendEmail, sendOnce } from "backend/business-mail";
import { COLLECTION, OPTS, change, oneAtATime } from "backend/business-store";

export async function paymentsOpen() {
  try {
    const res = await wixData.query(COLLECTION.settings).limit(1).find(OPTS);
    return !!(res.items[0] && res.items[0].paymentsOpen === true);
  } catch (e) {
    console.error("BusinessSettings could not be read, so payments stay closed", e);
    return false;
  }
}

const paymentId = (type, recordId) => fixedGuid("payment", type, recordId, SEASON.year);

export async function findPayment(type, recordId) {
  return wixData.get(COLLECTION.payments, paymentId(type, recordId), OPTS);
}

// What is owed always comes from the price list on the server and the record Jack approved, never from a page.
function whatIsOwed(type, record) {
  if (type === "advert") {
    const amount = packagePrice(record.package, record.amount, { guides: record.guides, founding: record.foundingPartner === true });
    // a free Basic listing has nothing to pay
    return amount === null || amount <= 0 ? null : { item: record.package, itemName: PACKAGES[record.package].name, amount, reference: record.reference };
  }
  const amount = traderPrice(record.requestedPlan, { founding: record.founding });
  return amount === null ? null : { item: record.requestedPlan, itemName: TRADER_PLANS[record.requestedPlan].name, amount, reference: makeReference() };
}

// Starts the payment for a record, once. Returns the BusinessPayments row, or null when nothing is owed.
export async function askForPayment(type, record) {
  const owed = whatIsOwed(type, record);
  if (!owed) return null;
  let row;
  try {
    row = await wixData.insert(COLLECTION.payments, Object.assign(owed, {
      _id: paymentId(type, record._id),
      title: `${record.business || record.title}: ${owed.itemName}`,
      recordType: type,
      recordId: record._id,
      season: SEASON.year,
      status: "waiting",
      linkId: "",
      linkUrl: "",
      error: "",
      links: 0,
      pastLinks: []
    }), OPTS);
  } catch (e) {
    // It is there already (a double click), so leave the first one to finish.
    const there = await findPayment(type, record._id);
    if (there) return there;
    throw e;
  }
  return (await paymentsOpen()) ? makeLink(row) : row;
}

/* ---------- payment links ---------- */

const finished = (row) => row.status === "paid" || row.status === "settling" || row.status === "check";
// Is this still the link we were looking at? Every save below asks this of the newest copy first.
const sameLink = (a, b) => a.linkId === b.linkId && (a.links || 0) === (b.links || 0);
// The newest link, then every older one. An old link is never forgotten, so a payment on it is always noticed.
const everyLink = (row) => [...new Set([row.linkId, ...(row.pastLinks || [])])].filter(Boolean);

async function look(linkId, amount) {
  return readPaymentLink(await auth.elevate(paymentLinks.getPaymentLink)(linkId), amount);
}

// Makes sure nobody can pay on a link any more. Throws if that can't be checked. Returns true if it has been paid.
async function switchOff(linkId, amount) {
  const found = await look(linkId, amount);
  if (found.status === "ACTIVE" && !found.paid) await auth.elevate(paymentLinks.deactivatePaymentLink)(linkId);
  return found.paid;
}

// The same, for when the payment is already in: a link that won't switch off is tried again by the hourly job.
async function switchOffOthers(row) {
  for (const linkId of everyLink(row)) {
    if (linkId === row.paidLink) continue;
    try {
      await switchOff(linkId, row.amount);
    } catch (e) {
      console.error("A spare payment link could not be switched off", (e && e.message) || e);
    }
  }
}

// Two presses at once must not make two links, so only one can do this at a time.
async function makeLink(old) {
  const made = await oneAtATime(`payment link ${old._id}`, async () => {
    const row = (await wixData.get(COLLECTION.payments, old._id, OPTS)) || old;
    // somebody else made one, or it was paid, while this press was waiting
    if (finished(row) || !sameLink(row, old)) return row;
    let paid = false;
    try {
      for (const linkId of everyLink(row)) paid = (await switchOff(linkId, row.amount)) || paid;
    } catch (e) {
      console.error("The old payment link could not be switched off", (e && e.message) || e);
      return Object.assign(row, { stuck: "The old link could not be switched off, so no new link was made. Please try again in a few minutes." });
    }
    return paid ? checkPayment(row) : createLink(row);
  });
  return made || (await wixData.get(COLLECTION.payments, old._id, OPTS)) || old;
}

async function createLink(row) {
  const save = async (changes) => (await change(COLLECTION.payments, row._id, (now) => (finished(now) || !sameLink(now, row) ? null : changes))).row;
  // adverts run for 12 months from going live, so only trader plans stop at the end of the season
  const advert = row.recordType === "advert";
  if (!advert && seasonOver(new Date())) return save({ status: "waiting", error: `The ${SEASON.year} season is over, so no link was made.` });
  let link = null;
  try {
    const payload = paymentPayload({ itemName: row.itemName, amount: row.amount, reference: row.reference, now: new Date(), advert });
    link = await auth.elevate(paymentLinks.createPaymentLink)(payload);
    // The SDK gives the address as text. The REST docs show it one level deeper, so accept either.
    const url = link && link.links && (typeof link.links.url === "string" ? link.links.url : link.links.url && link.links.url.url);
    if (!link || !link._id || !/^https:\/\//.test(url || "")) throw new Error("Wix did not return a payment link.");
    const saved = await save({ status: "open", linkId: link._id, linkUrl: url, error: "", links: (row.links || 0) + 1, pastLinks: everyLink(row), askedDate: new Date(), expires: payload.expirationDate });
    if (saved && saved.linkId === link._id) return saved;
  } catch (e) {
    console.error("Payment link could not be made", (e && e.message) || e);
    if (link && link._id) await dropLink(row, link._id).catch(() => {});
    return save({ status: "failed", error: cleanLine(String((e && e.message) || e), 300) });
  }
  // It was paid while Wix was making the link, so the new one isn't wanted.
  return dropLink(row, link._id);
}

// Nobody has been sent this link. Write it down first, so it is still watched if it can't be switched off.
async function dropLink(row, linkId) {
  const { row: now } = await change(COLLECTION.payments, row._id, (r) => ({ pastLinks: [...(r.pastLinks || []), linkId], expires: r.expires || new Date(Date.now() + 30 * 864e5) }));
  await switchOff(linkId, row.amount).catch((e) => console.error("A spare payment link could not be switched off", (e && e.message) || e));
  return now;
}

/* ---------- has it been paid? ---------- */

// Asks Wix about the payment links for one purchase and acts on the answer. Safe to call as often as you like.
export async function checkPayment(row) {
  if (!row || row.status === "paid" || row.status === "check") return row;
  if (row.status === "settling") return settle(row, row.paidHow, row.paidLink); // it stopped half way last time, so finish it
  const links = everyLink(row);
  if (!links.length) return row;
  const found = await Promise.all(links.map((linkId) => look(linkId, row.amount).catch((error) => ({ error }))));
  const right = found.findIndex((f) => f.paid && f.matches);
  if (right >= 0) return settle(row, "link", links[right]);
  const wrong = found.findIndex((f) => f.paid);
  if (wrong >= 0) return needsJack(row, links[wrong], "The amount paid does not match the price on the site.");
  found.filter((f) => f.error).forEach((f) => console.error("A payment link could not be checked", (f.error && f.error.message) || f.error));
  if (row.linkId && found[0].error) throw found[0].error;
  if (row.linkId && (found[0].status === "EXPIRED" || found[0].status === "INACTIVE")) {
    return (await change(COLLECTION.payments, row._id, (now) => (now.status === "open" && sameLink(now, row) ? { status: "expired" } : null))).row;
  }
  return row;
}

// Money is in but something is not right, so nothing is switched on until Jack has looked.
async function needsJack(found, paidLink, error) {
  const { row } = await change(COLLECTION.payments, found._id, (now) => (now.status === "paid" || now.status === "check" ? null : { status: "check", paidLink, error }));
  if (row && row.status === "check") await askJackToCheck(row);
  return row;
}

// The hourly job asks again, in case Wix stopped before the email was written down. It only ever goes once.
export async function askJackToCheck(row) {
  const record = await recordFor(row);
  if (record) await sendOnce("paymentCheck", record, `${row.season} ${row.paidLink}`, row);
}

// For the hourly job, once a purchase is paid for: is there money on one of its other links as well?
export async function checkSpareLinks(row) {
  for (const linkId of everyLink(row)) {
    if (linkId === row.paidLink) continue;
    try {
      const record = (await switchOff(linkId, row.amount)) ? await recordFor(row) : null;
      if (record) await sendOnce("paymentTwice", record, linkId, row);
    } catch (e) {
      console.error("A spare payment link could not be checked", (e && e.message) || e); // carry on to the others
    }
  }
}

// Links last 30 days at most. Two days more, in case a payment is slow to show.
export function linksToWatch(row, now) {
  if (row.expires && new Date(now).getTime() > new Date(row.expires).getTime() + 2 * 864e5) return false;
  return everyLink(row).some((linkId) => linkId !== row.paidLink);
}

async function recordFor(row) {
  return wixData.get(row.recordType === "advert" ? COLLECTION.adverts : COLLECTION.traders, row.recordId, OPTS);
}

// Switches on what a payment was for. Returns the record, or null if it isn't ready for a payment.
async function switchOn(row) {
  if (row.recordType === "trader") return (await change(COLLECTION.traders, row.recordId, () => ({ plan: row.item, planUntil: SEASON.end }))).row;
  const { row: record, changed } = await change(COLLECTION.adverts, row.recordId, (b) => {
    const stage = nextStage(b.stage, "pay");
    return stage ? { stage, paidDate: row.paidDate } : null;
  });
  return changed || (record && ["paid", "artwork", "changes", "approved", "ended"].includes(record.stage)) ? record : null;
}

// The payment is in. Write that down, switch on what it was for, say thank you, then mark the row paid. If anything
// stops half way the row stays at "settling" and the hourly job finishes it. Each step does nothing the second time.
async function settle(found, how, paidLink) {
  const started = await change(COLLECTION.payments, found._id, (now) =>
    now.status === "paid" || (now.status === "check" && how !== "hand") ? null : { status: "settling", paidDate: now.paidDate || new Date(), paidHow: now.paidHow || how, paidLink: now.paidLink || paidLink || "", error: "" });
  if (!started.changed) return started.row;
  const row = started.row;
  await switchOffOthers(row);
  const record = await switchOn(row);
  if (!record) return needsJack(row, row.paidLink, "The money is in, but the listing or booking is not at the payment step.");
  const kind = row.recordType === "advert" ? "advertPaid" : "traderPaid";
  const paid = Object.assign({}, row, { status: "paid" });
  const round = String(row.season);
  await Promise.all([sendEmail(kind, record, { payment: paid, round }), sendEmail(`${kind}Alert`, record, { payment: paid, round })]);
  return (await change(COLLECTION.payments, row._id, (now) => (now.status === "settling" ? { status: "paid" } : null))).row;
}

// A save that started just before a payment came in can write the old plan or stage back. The payment row is the
// proof, so put it right. A plan Jack changed himself still has its end date, so that is left alone.
export async function repairPaid(row) {
  if (row.status !== "paid" || row.season !== SEASON.year || seasonOver(new Date())) return;
  const record = await recordFor(row);
  if (record && (row.recordType === "advert" ? record.stage === "agreed" : record.plan === "free" && !record.planUntil)) await switchOn(row);
}

/* ---------- traders ---------- */

// Straight after Jack approves a new trader: ask for the payment if they chose a paid plan, then email them.
export async function traderWentLive(trader) {
  let payment = null;
  try {
    payment = trader.founding ? null : await askForPayment("trader", trader);
  } catch (e) {
    console.error("Trader payment could not be started", (e && e.message) || e);
  }
  await sendEmail("traderLive", trader, { payment });
  if (payment && payment.status === "open") await sendEmail("traderPay", trader, { payment, round: `${payment.season} ${payment.links}` });
  return payment ? payment.status : "none";
}

// When a trader opens their hub: has the payment they owe come in? Returns their payment, or null.
export async function traderPayment(trader) {
  try {
    const row = await findPayment("trader", trader._id);
    if (row && row.status === "paid") await repairPaid(row);
    return row ? await checkPayment(row) : row;
  } catch (e) {
    console.error("Trader payment could not be checked", (e && e.message) || e);
    return null;
  }
}

/* ---------- Jack's buttons in trader admin ---------- */

// Sends the link again if it still works, or makes a new one. Returns { row, email, why }.
export async function sendLink(id) {
  let row = await wixData.get(COLLECTION.payments, id, OPTS);
  if (!row) return { why: "That payment could not be found." };
  if (!(await paymentsOpen())) return { row, why: "Payments are not open yet. Tick paymentsOpen in BusinessSettings first." };
  row = await checkPayment(row);
  if (row.status === "paid") return { row, why: "This has been paid." };
  if (row.status === "check") return { row, why: "A payment came in that does not match. Please check it in your Wix dashboard first." };
  if (row.status !== "open") row = await makeLink(row);
  if (row.stuck) return { row, why: row.stuck };
  if (row.status === "paid" || row.status === "settling") return { row, why: "This has been paid." };
  if (row.status === "failed") return { row, why: `The link could not be made. ${row.error}` };
  if (row.status !== "open") return { row, why: row.error || "That link is being made already. Please try again in five minutes if it does not show." };
  const record = await recordFor(row);
  if (!record) return { row, why: "The listing or booking has gone." };
  const open = row;
  const counted = await change(COLLECTION.payments, row._id, (now) => (now.status === "open" && sameLink(now, open) ? { sends: (now.sends || 0) + 1 } : null));
  row = counted.row;
  if (!counted.changed) return { row: row || open, why: "That payment changed a moment ago, so nothing was sent. Please refresh the page." };
  const email = await sendEmail(row.recordType === "advert" ? "advertPay" : "traderPay", record, { payment: row, round: `${row.season} sent by Jack ${row.sends}` });
  return { row, email };
}

// For a bank transfer. The card link has to be off first, or they could pay twice. If it can't be checked or switched
// off, nothing is marked and stuck is true. anyway is Jack choosing to go ahead; the hourly job then watches the link.
export async function paidByHand(id, anyway) {
  // never at the same time as a new link being made, or that link would be left on without Jack knowing
  const done = await oneAtATime(`payment link ${id}`, () => markByHand(id, anyway));
  return done || { why: "A payment link is being made right now. Please refresh the page and try again in a few minutes." };
}

// Jack only presses this when he has the money another way, so a card payment as well means they have paid twice.
const PAID_BY_CARD = "They have already paid by card, so it is marked as paid by card. If you have their bank transfer as well, they have paid twice, so please refund one. Refresh the page to see it.";

async function markByHand(id, anyway) {
  let row = await wixData.get(COLLECTION.payments, id, OPTS);
  if (!row) return { why: "That payment could not be found." };
  if (row.status === "paid") return { row, why: row.paidHow === "link" ? PAID_BY_CARD : "This has already been marked as paid." };
  const wasCheck = row.status === "check";
  let linkLeftOn = false;
  try {
    row = await checkPayment(row);
    if (row.status === "paid") return { row, why: PAID_BY_CARD };
    if (row.status === "check" && !wasCheck) return { row, why: "A payment has just come in on their link that needs checking. Please look at it in your Wix dashboard first." };
    for (const linkId of everyLink(row)) await switchOff(linkId, row.amount);
  } catch (e) {
    console.error("The payment link could not be switched off", (e && e.message) || e);
    if (!anyway) return { row, stuck: true };
    linkLeftOn = true;
  }
  return { row: await settle(row, "hand"), linkLeftOn };
}
