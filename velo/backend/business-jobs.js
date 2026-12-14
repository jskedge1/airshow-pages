// backend/business-jobs.js
// The hourly job (see jobs.config): notices payments, sends reminders and ends plans when the season ends.
// Safe to run twice: every email is recorded under a fixed id, so the second run finds it has already gone.
// It never charges anybody and never deletes anything.

import wixData from "wix-data";
import { SEASON, artworkReminderDue, nextStage, reminderDue, seasonNoticeDue, seasonOver } from "backend/business-core";
import { COLLECTION, OPTS, sendEmail } from "backend/business-mail";
import { askForPayment, checkPayment, findPayment } from "backend/business-pay";

// One problem record must not stop the rest.
async function each(name, items, fn) {
  for (const item of items) {
    try {
      await fn(item);
    } catch (e) {
      console.error(`Business job, ${name} ${item._id}`, (e && e.message) || e);
    }
  }
}

async function rows(collection, field, values) {
  const res = await wixData.query(collection).hasSome(field, values).limit(500).find(OPTS);
  return res.items;
}

async function payments(now) {
  await each("payment", await rows(COLLECTION.payments, "status", ["open"]), async (found) => {
    const row = await checkPayment(found);
    if (row.status !== "open") return;
    const due = reminderDue({ since: row.askedDate, count: row.remindCount, lastDate: row.remindDate }, now);
    if (!due) return;
    const isAdvert = row.recordType === "advert";
    const record = await wixData.get(isAdvert ? COLLECTION.adverts : COLLECTION.traders, row.recordId, OPTS);
    if (!record) return;
    await wixData.update(COLLECTION.payments, Object.assign(row, { remindCount: (row.remindCount || 0) + 1, remindDate: now }), OPTS);
    await sendEmail(isAdvert ? "advertPayReminder" : "traderPayReminder", record, { payment: row, round: `${row.links} ${due}` });
    if (due === "last") await sendEmail("remindersStopped", record, { payment: row, round: `pay ${row.links}` });
  });
}

async function adverts(now) {
  await each("advert", await rows(COLLECTION.adverts, "stage", ["accepted", "agreed", "paid", "approved"]), async (b) => {
    if (b.stage === "accepted") {
      const due = reminderDue({ since: b.acceptedDate, count: b.agreeRemindCount, lastDate: b.agreeRemindDate }, now);
      if (!due) return;
      await wixData.update(COLLECTION.adverts, Object.assign(b, { agreeRemindCount: (b.agreeRemindCount || 0) + 1, agreeRemindDate: now }), OPTS);
      await sendEmail("advertAgreeReminder", b, { round: due });
      if (due === "last") await sendEmail("remindersStopped", b, { round: "agree" });
    } else if (b.stage === "agreed") {
      // only if starting the payment failed at the moment they agreed
      if (!(await findPayment("advert", b._id))) await askForPayment("advert", b);
    } else if (b.stage === "paid") {
      if (!artworkReminderDue({ paidDate: b.paidDate, reminded: b.artworkReminded }, now)) return;
      await wixData.update(COLLECTION.adverts, Object.assign(b, { artworkReminded: true }), OPTS);
      await sendEmail("artworkReminder", b);
    } else if (seasonOver(now, SEASON.end)) {
      await wixData.update(COLLECTION.adverts, Object.assign(b, { stage: nextStage(b.stage, "end") }), OPTS);
    } else if (seasonNoticeDue(now, SEASON.end, b.seasonNotice === SEASON.year)) {
      await wixData.update(COLLECTION.adverts, Object.assign(b, { seasonNotice: SEASON.year }), OPTS);
      await sendEmail("advertSeasonEnding", b, { round: String(SEASON.year) });
    }
  });
}

async function traders(now) {
  await each("trader", await rows(COLLECTION.traders, "plan", ["flypast", "headliner", "team", "finale"]), async (t) => {
    // founding traders from before this job have no end date saved. A plan Jack set by hand with no date is left alone.
    const until = t.planUntil || (t.founding ? SEASON.end : "");
    if (!until) return;
    if (seasonOver(now, until)) {
      await wixData.update(COLLECTION.traders, Object.assign(t, { plan: "free", planUntil: "" }), OPTS);
    } else if (seasonNoticeDue(now, until, t.seasonNotice === until)) {
      await wixData.update(COLLECTION.traders, Object.assign(t, { seasonNotice: until }), OPTS);
      await sendEmail("traderSeasonEnding", t, { round: until });
    }
  });
}

export async function runBusinessJobs() {
  const now = new Date();
  for (const part of [payments, adverts, traders]) {
    try {
      await part(now);
    } catch (e) {
      console.error(`Business job, ${part.name} stopped`, (e && e.message) || e);
    }
  }
}
