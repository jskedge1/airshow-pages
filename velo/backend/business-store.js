// backend/business-store.js
// Safe saving for the trader and advert sign ups. Velo's wixData.update replaces the whole item, so a copy read a
// moment ago can undo what somebody else has just saved. Two rules keep that from happening:
//   change  reads the item again, checks it, and saves straight away
//   claim   adds a row with a fixed id to BusinessMarkers. Adding it a second time fails, so a thing happens once

import wixData from "wix-data";
import { fixedGuid } from "backend/business-core";

export const COLLECTION = { emails: "BusinessEmails", adverts: "AdvertBookings", payments: "BusinessPayments", settings: "BusinessSettings", markers: "BusinessMarkers", traders: "Traders", shows: "TraderShows" };
// consistentRead: always the newest copy, because these steps follow straight after each other
export const OPTS = { suppressAuth: true, consistentRead: true };

// edit is given the newest copy and returns only the fields to change, or null to leave it alone. Don't wait for
// anything inside edit. Returns { row, changed }: row is how things stand now, or null if it has gone.
export async function change(collection, id, edit) {
  const row = await wixData.get(collection, id, OPTS);
  const changes = row ? edit(row) : null;
  if (!changes) return { row, changed: false };
  return { row: await wixData.update(collection, Object.assign(row, changes), OPTS), changed: true };
}

// Every item a query matches, past the 1,000 Wix gives at a time. Sort by _id last, so no item falls between two pages.
export async function findAll(query) {
  const items = [];
  for (;;) {
    const page = (await query().skip(items.length).limit(1000).find(OPTS)).items;
    items.push(...page);
    if (page.length < 1000) return items;
  }
}

// Adds an item whose id is fixed. Returns false if it was there already.
export async function insertOnce(collection, item) {
  try {
    await wixData.insert(collection, item, OPTS);
    return true;
  } catch (e) {
    if (await wixData.get(collection, item._id, OPTS)) return false;
    throw e;
  }
}

const markerId = (kind, name) => fixedGuid("marker", kind, name);

// Returns the id of the new marker, or "" if somebody has it already.
export async function claim(kind, name, more) {
  const _id = markerId(kind, name);
  return (await insertOnce(COLLECTION.markers, Object.assign({ _id, title: `${kind}: ${name}`, kind }, more))) ? _id : "";
}

export async function claimed(kind, name) {
  return wixData.get(COLLECTION.markers, markerId(kind, name), OPTS);
}

export async function unclaim(id) {
  await wixData.remove(COLLECTION.markers, id, OPTS);
}

export async function markersIn(group) {
  return (await wixData.query(COLLECTION.markers).eq("group", group).limit(1000).find(OPTS)).items;
}

// Takes the first free number from 1 to max, or counts down from max. Returns the marker's id, or "" if all have gone.
export async function claimNumber(kind, group, max, { recordId = "", down = false } = {}) {
  const used = new Set((await markersIn(group)).map((m) => m.number));
  for (let n = 1; n <= max; n++) {
    const number = down ? max + 1 - n : n;
    const id = used.has(number) ? "" : await claim(kind, `${group} ${number}`, { group, number, recordId });
    if (id) return id;
  }
  return "";
}

// One at a time for anything with several steps. Returns null straight away if somebody else is doing it.
export async function oneAtATime(name, fn) {
  const id = await claim("lock", name);
  if (!id) {
    const there = await claimed("lock", name);
    // five minutes old, so whatever made it stopped half way. Clear it and let the next press try.
    if (there && Date.now() - new Date(there._createdDate).getTime() > 3e5) await unclaim(there._id);
    return null;
  }
  try {
    return await fn();
  } finally {
    await unclaim(id).catch(() => {});
  }
}
