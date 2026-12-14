// backend/business-pay.js
// Payment links for trader plans and adverts, and what happens once one is paid.
// Nothing here can charge a card. It makes a one time Wix payment link, then asks Wix whether it has been paid.
// Until paymentsOpen is ticked in the BusinessSettings collection, no links are made and payments wait for Jack.
// Needs the npm packages @wix/get-paid and @wix/essentials (see velo/BUSINESS-SIGNUP.md).

import wixData from "wix-data";
import { paymentLinks } from "@wix/get-paid";
import { auth } from "@wix/essentials";
import { PACKAGES, SEASON, TRADER_PLANS, cleanLine, fixedGuid, makeReference, nextStage, packagePrice, paymentPayload, readPaymentLink, seasonOver, traderPrice } from "backend/business-core";
import { COLLECTION, OPTS, sendEmail } from "backend/business-mail";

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
    const amount = packagePrice(record.package, record.amount);
    return amount === null ? null : { item: record.package, itemName: PACKAGES[record.package].name, amount, reference: record.reference };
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
      remindCount: 0
    }), OPTS);
  } catch (e) {
    // It is there already (a double click), so leave the first one to finish.
    const there = await findPayment(type, record._id);
    if (there) return there;
    throw e;
  }
  return (await paymentsOpen()) ? makeLink(row) : row;
}

async function makeLink(row) {
  if (seasonOver(new Date())) return saveRow(row, { status: "waiting", error: `The ${SEASON.year} season is over, so no link was made.` });
  try {
    const payload = paymentPayload({ itemName: row.itemName, amount: row.amount, reference: row.reference, now: new Date() });
    const link = await auth.elevate(paymentLinks.createPaymentLink)(payload);
    // The SDK gives the address as text. The REST docs show it one level deeper, so accept either.
    const url = link && link.links && (typeof link.links.url === "string" ? link.links.url : link.links.url && link.links.url.url);
    if (!link || !link._id || !/^https:\/\//.test(url || "")) throw new Error("Wix did not return a payment link.");
    return await saveRow(row, { status: "open", linkId: link._id, linkUrl: url, error: "", links: (row.links || 0) + 1, askedDate: new Date(), expires: payload.expirationDate, remindCount: 0, remindDate: null });
  } catch (e) {
    console.error("Payment link could not be made", (e && e.message) || e);
    return saveRow(row, { status: "failed", error: cleanLine(String((e && e.message) || e), 300) });
  }
}

async function saveRow(row, changes) {
  return wixData.update(COLLECTION.payments, Object.assign(row, changes), OPTS);
}

// Asks Wix about one payment link and acts on the answer. Safe to call as often as you like.
export async function checkPayment(row) {
  if (!row || !row.linkId || row.status === "paid" || row.status === "check") return row;
  const link = await auth.elevate(paymentLinks.getPaymentLink)(row.linkId);
  const found = readPaymentLink(link, row.amount);
  if (found.paid && found.matches) return settle(row, "link");
  if (found.paid) {
    const saved = await saveRow(row, { status: "check", error: "The amount paid does not match the price on the site." });
    const record = await recordFor(saved);
    if (record) await sendEmail("paymentCheck", record, { payment: saved });
    return saved;
  }
  if (found.status === "EXPIRED" || found.status === "INACTIVE") {
    if (row.status === "open") return saveRow(row, { status: "expired" });
  }
  return row;
}

async function recordFor(row) {
  return wixData.get(row.recordType === "advert" ? COLLECTION.adverts : COLLECTION.traders, row.recordId, OPTS);
}

// The payment is in. Switch on what it was for, say thank you, then mark the row paid. In that order, so if
// anything stops half way the next check finishes the job. Each step does nothing the second time round.
async function settle(row, how) {
  const record = await recordFor(row);
  if (!record) return saveRow(row, { status: "check", error: "Paid, but the listing or booking has gone." });
  const now = new Date();
  if (row.recordType === "advert") {
    const stage = nextStage(record.stage, "pay");
    if (stage) await wixData.update(COLLECTION.adverts, Object.assign(record, { stage, paidDate: now }), OPTS);
  } else {
    await wixData.update(COLLECTION.traders, Object.assign(record, { plan: row.item, planUntil: SEASON.end }), OPTS);
  }
  Object.assign(row, { status: "paid", paidDate: now, paidHow: how, error: "" });
  const kind = row.recordType === "advert" ? "advertPaid" : "traderPaid";
  await Promise.all([sendEmail(kind, record, { payment: row }), sendEmail(`${kind}Alert`, record, { payment: row })]);
  return saveRow(row, {});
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
  if (payment && payment.status === "open") await sendEmail("traderPay", trader, { payment, round: String(payment.links) });
  return payment ? payment.status : "none";
}

// When a trader opens their hub: has the payment they owe come in? Returns their payment, or null.
export async function traderPayment(trader) {
  try {
    const row = await findPayment("trader", trader._id);
    return row && row.status === "open" ? await checkPayment(row) : row;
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
  if (row.status !== "paid" && row.status !== "check" && row.linkId) row = await checkPayment(row);
  if (row.status === "paid") return { row, why: "This has been paid." };
  if (row.status === "check") return { row, why: "A payment came in that does not match. Please check it in your Wix dashboard first." };
  if (row.status !== "open") row = await makeLink(row);
  if (row.status !== "open") return { row, why: `The link could not be made. ${row.error}` };
  const record = await recordFor(row);
  if (!record) return { row, why: "The listing or booking has gone." };
  const sends = (row.sends || 0) + 1;
  row = await saveRow(row, { sends });
  const email = await sendEmail(row.recordType === "advert" ? "advertPay" : "traderPay", record, { payment: row, round: `sent by Jack ${sends}` });
  return { row, email };
}

// For a bank transfer. Switches the card link off first so nobody pays twice.
export async function paidByHand(id) {
  let row = await wixData.get(COLLECTION.payments, id, OPTS);
  if (!row) return { why: "That payment could not be found." };
  if (row.status === "paid") return { row, why: "This has already been marked as paid." };
  let linkLeftOn = false;
  if (row.linkId && row.status !== "check") {
    try {
      row = await checkPayment(row);
      if (row.status === "paid") return { row, linkLeftOn };
      if (row.status === "open") await auth.elevate(paymentLinks.deactivatePaymentLink)(row.linkId);
    } catch (e) {
      console.error("The payment link could not be switched off", (e && e.message) || e);
      linkLeftOn = true;
    }
  }
  return { row: await settle(row, "hand"), linkLeftOn };
}
