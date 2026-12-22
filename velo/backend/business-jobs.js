// backend/business-jobs.js
// The hourly job (see jobs.config): notices payments, sends reminders and ends plans when the season ends.
// Safe to run twice: every email is recorded under a fixed id, so the second run finds it has already gone.
// It never charges anybody and never deletes anything.

import wixData from "wix-data";
import { SEASON, advertUntil, artworkReminderDue, nextStage, reminderDue, seasonNoticeDue, seasonOver } from "backend/business-core";
import { emailWritten, sendEmail, sendOnce } from "backend/business-mail";
import { askForPayment, askJackToCheck, checkPayment, checkSpareLinks, findPayment, linksToWatch, repairPaid } from "backend/business-pay";
import { finishSignUp, tellAboutEnquiry } from "backend/business-signup";
import { COLLECTION, OPTS, change, findAll } from "backend/business-store";
import { runCare } from "backend/care-core";

// One problem record must not stop the rest. Each is read again just before its turn, because somebody may have
// changed it since the list was made, and saving an old copy would undo that.
async function each(name, collection, items, fn) {
  for (const item of items) {
    try {
      const now = await wixData.get(collection, item._id, OPTS);
      if (now) await fn(now);
    } catch (e) {
      console.error(`Business job, ${name} ${item._id}`, (e && e.message) || e);
    }
  }
}

async function rows(collection, field, values) {
  const res = await wixData.query(collection).hasSome(field, values).limit(1000).find(OPTS);
  return res.items;
}

// The first or last reminder, if one is due. The row in BusinessEmails for each reminder is the note that it has gone,
// so nothing about reminders is saved in the booking or the payment itself.
async function remind(kind, record, { since, round, now, payment }) {
  const name = (which) => [round, which].filter(Boolean).join(" ");
  const went = async (which) => ((await emailWritten(kind, record, name(which))) || {})._createdDate;
  const due = reminderDue({ since, first: await went("first"), last: await went("last") }, now);
  if (!due) return;
  const answer = await sendEmail(kind, record, { payment, round: name(due) });
  if (due === "last" && answer !== "already" && answer !== "dropped") await sendEmail("remindersStopped", record, { payment, round: name("stopped") });
}

async function payments(now) {
  const all = await findAll(() => wixData.query(COLLECTION.payments).eq("season", SEASON.year).ascending("_id"));
  const unpaid = all.filter((p) => p.status === "open" || p.status === "settling" || (p.status !== "paid" && p.status !== "check" && linksToWatch(p, now)));
  await each("payment", COLLECTION.payments, unpaid, async (found) => {
    if ((await checkPayment(found)).status !== "open") return;
    const row = await wixData.get(COLLECTION.payments, found._id, OPTS); // again, as asking Wix takes a moment
    if (!row || row.status !== "open") return;
    const isAdvert = row.recordType === "advert";
    const record = await wixData.get(isAdvert ? COLLECTION.adverts : COLLECTION.traders, row.recordId, OPTS);
    if (record) await remind(isAdvert ? "advertPayReminder" : "traderPayReminder", record, { since: row.askedDate, round: `${row.season} ${row.links}`, now, payment: row });
  });
  const counted = all.filter((p) => p.status === "paid" || p.status === "check");
  await each("spare link", COLLECTION.payments, counted.filter((p) => linksToWatch(p, now)), checkSpareLinks);
  await each("payment to check", COLLECTION.payments, counted.filter((p) => p.status === "check"), askJackToCheck);
  const twoDaysAgo = now.getTime() - 2 * 864e5;
  await each("paid", COLLECTION.payments, counted.filter((p) => p.paidDate && new Date(p.paidDate).getTime() >= twoDaysAgo), repairPaid);
}

async function adverts(now) {
  await each("advert", COLLECTION.adverts, await rows(COLLECTION.adverts, "stage", ["new", "accepted", "agreed", "paid", "approved"]), async (b) => {
    if (b.stage === "new") {
      // only if the site stopped between saving the enquiry and writing down its emails
      if (now.getTime() - new Date(b._createdDate).getTime() < 2 * 864e5) await tellAboutEnquiry(b);
    } else if (b.stage === "accepted") {
      await remind("advertAgreeReminder", b, { since: b.acceptedDate, round: "", now });
    } else if (b.stage === "agreed") {
      // only if starting the payment failed at the moment they agreed
      if (!(await findPayment("advert", b._id))) await askForPayment("advert", b);
    } else if (b.stage === "paid") {
      if (artworkReminderDue(b.paidDate, now)) await sendOnce("artworkReminder", b);
    } else if (seasonOver(now, advertUntil(b))) {
      // each advert runs for 12 months from the day it went live
      await change(COLLECTION.adverts, b._id, (fresh) => {
        const stage = nextStage(fresh.stage, "end");
        return stage ? { stage } : null;
      });
    } else if (seasonNoticeDue(now, advertUntil(b))) {
      await sendOnce("advertSeasonEnding", b, advertUntil(b));
    }
  });
}

async function traders(now) {
  // only does anything if a sign up stopped half way
  const newest = await wixData.query(COLLECTION.traders).ge("_createdDate", new Date(now.getTime() - 2 * 864e5)).limit(1000).find(OPTS);
  await each("new trader", COLLECTION.traders, newest.items.filter((t) => t.sentShows), finishSignUp);
  // founding traders from before this job have no end date saved. A plan Jack set by hand with no date is left alone.
  const untilOf = (t) => t.planUntil || (t.founding ? SEASON.end : "");
  await each("trader", COLLECTION.traders, await rows(COLLECTION.traders, "plan", ["flypast", "headliner", "team", "finale"]), async (t) => {
    const until = untilOf(t);
    if (!until) return;
    if (seasonOver(now, until)) {
      await change(COLLECTION.traders, t._id, (fresh) => (fresh.plan !== "free" && untilOf(fresh) === until ? { plan: "free", planUntil: "" } : null));
    } else if (seasonNoticeDue(now, until)) {
      await sendOnce("traderSeasonEnding", t, until);
    }
  });
}

export async function runBusinessJobs() {
  const now = new Date();
  for (const part of [payments, adverts, traders, runCare]) {
    try {
      await part(now);
    } catch (e) {
      console.error(`Business job, ${part.name} stopped`, (e && e.message) || e);
    }
  }
}
