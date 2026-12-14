// backend/business-signup.js
// The last steps of both sign up forms, once the listing or enquiry itself is saved. Each step has a fixed id, so
// running them again finishes what is missing and repeats nothing. The form, a second press and the hourly job all
// use these.

import wixData from "wix-data";
import { fixedGuid, makeToken } from "backend/business-core";
import { sendOnce } from "backend/business-mail";
import { COLLECTION, OPTS, claim, claimed, insertOnce } from "backend/business-store";

// Each filled in form carries a random id that stays the same if it is sent again, so the second try finds the
// record the first one made. The email address is part of it, so an id is no use to anybody else.
export function recordId(kind, submission, email) {
  const random = typeof submission === "string" && /^[0-9a-f-]{32,40}$/i.test(submission) ? submission.toLowerCase() : makeToken().token;
  return fixedGuid(kind, random, email);
}

// Adds the shows they typed and sends both emails. Jack always hears, even if a show would not save.
export async function finishSignUp(trader) {
  if (await claimed("sign up finished", trader._id)) return;
  const missing = [];
  for (const [n, s] of (trader.sentShows || []).entries()) {
    const show = Object.assign({}, s, { _id: fixedGuid("trader show", trader._id, n), traderId: trader._id, sortDate: s.sortDate ? new Date(s.sortDate) : null });
    const add = () => insertOnce(COLLECTION.shows, show);
    try {
      if (await claimed("show removed", show._id)) continue; // they took it off themselves
      await add().catch(add);
    } catch (e) {
      console.error("A trader's show could not be saved", (e && e.message) || e);
      missing.push(`${s.title}, ${s.dates}`);
    }
  }
  const missingShows = missing.join("; ");
  await Promise.all([sendOnce("traderReceived", trader), sendOnce("traderAlert", Object.assign({ missingShows }, trader))]);
  if (!missing.length) await claim("sign up finished", trader._id, { recordId: trader._id });
}

export async function tellAboutEnquiry(booking) {
  await Promise.all([sendOnce("advertReceived", booking), sendOnce("advertAlert", booking)]);
}

// Saves the record, or finds the one an earlier try saved.
export async function saveOnce(collection, item) {
  await insertOnce(collection, item);
  return wixData.get(collection, item._id, OPTS);
}
