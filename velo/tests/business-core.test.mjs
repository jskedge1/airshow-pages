// The rules on their own: prices, wording and matching what the pages say.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "./wix-stand-ins.mjs";

const core = await import("backend/business-core");
const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const page = read("advertise-with-us.html");
const plain = (s) => s.replace(/&amp;/g, "&");

test("founding price: nothing in 2027, £12 from 2028, and only for Flypast", () => {
  assert.equal(core.traderPrice("flypast", { founding: true, year: 2027 }), null);
  assert.equal(core.traderPrice("flypast", { founding: true, year: 2028 }), 12);
  assert.equal(core.traderPrice("flypast", { year: 2028 }), 19);
  assert.equal(core.traderPrice("headliner", { founding: true, year: 2028 }), 49);
  for (const none of ["free", "founding", "", undefined, "constructor", "__proto__"]) assert.equal(core.traderPrice(none), null);
  assert.equal(core.packagePrice("constructor", 900), null);
});

test("prices match the prices on the page", () => {
  for (const p of Object.values(core.TRADER_PLANS)) assert.ok(page.includes(`name:'${p.name}',price:'£${p.price}'`), p.name);
  for (const p of Object.values(core.PACKAGES)) {
    const shown = p.from ? "Talk to me" : p.price === 0 ? "Free" : `£${p.price}<small>a year</small>`;
    assert.ok(page.includes(`<h3>${p.name}</h3><div class="price${p.from ? " pt-talk" : ""}">${shown}</div>`), p.name);
    if (p.major) assert.ok(page.includes(`<b>£${p.major}</b> on the major show guides`), `${p.name} major price`);
  }
  // the major guides listed on the page are the ones that cost more
  const names = { riat: "Royal International Air Tattoo", duxford: "IWM Duxford", cosford: "The RAF Air Show", eastbourne: "Eastbourne Airshow", wales: "Wales Airshow", photography: "Photography guides" };
  assert.ok(page.includes(`<b>Major show guides, £${core.PACKAGES.listing.major} Guide Listing</b><span>${core.MAJOR_GUIDES.map((g) => names[g]).join(" · ")}</span>`));
  assert.ok(page.includes(`<b>Other show guides, £${core.PACKAGES.listing.price} Guide Listing</b>`));
  assert.ok(page.includes(`The first ${core.FOUNDING_PARTNERS} hotels`));
});

test("advert prices: £29 or £49 by guide, half price for founding partners, free basic listing", () => {
  assert.equal(core.packagePrice("listing", 0, { guides: ["headcorn"] }), 29);
  assert.equal(core.packagePrice("listing", 0, { guides: ["riat"] }), 49);
  assert.equal(core.packagePrice("listing", 0, { guides: ["photography"] }), 49);
  assert.equal(core.packagePrice("listing", 0, { guides: ["ayr"], founding: true }), 14.5);
  assert.equal(core.packagePrice("listing", 0, { guides: ["duxford"], founding: true }), 24.5);
  assert.equal(core.packagePrice("featured", 0, { guides: ["riat"] }), 99);
  assert.equal(core.packagePrice("featured", 0, { founding: true }), 49.5);
  assert.equal(core.packagePrice("regional", 0, { founding: true }), 124.5);
  assert.equal(core.packagePrice("basic", 0, { guides: ["riat"], founding: true }), 0);
  assert.equal(core.packagePrice("main", 900, { founding: true }), 900, "Jack's amount is never halved");
  assert.equal(core.checkAccept({ package: "main", guides: ["riat"], amount: 900, founding: true }).foundingPartner, false);
  assert.equal(core.checkAccept({ package: "basic", guides: ["riat"], founding: true }).foundingPartner, false);
});

test("an advert runs for 12 months from the day it went live", () => {
  assert.equal(core.advertUntil({ approvedDate: new Date(Date.UTC(2027, 0, 10, 9)) }), "2028-01-09");
  assert.equal(core.advertUntil({ approvedDate: new Date(Date.UTC(2027, 2, 1)) }), "2028-02-29");
  assert.equal(core.advertUntil({}), core.SEASON.end);
});

test("the main points are word for word the ones on the page", () => {
  const section = plain(page.slice(page.indexOf('<section id="terms">'), page.indexOf("Our view")));
  for (const [title, text] of core.TERMS) assert.ok(section.includes(`<h3>${title}</h3><p>${text}</p>`), title);
  assert.equal((section.match(/class="o-term"/g) || []).length, core.TERMS.length);
});

test("every show id used on a page is one the backend knows", () => {
  const backend = read("velo/backend/traders.web.js");
  const list = backend.slice(backend.indexOf("const SHOWS = {"), backend.indexOf("const CATEGORIES"));
  const known = [...list.matchAll(/^\s+"?([a-z-]+)"?: "/gm)].map((m) => m[1]).sort();
  assert.equal(known.length, 13);
  for (const f of ["advertise-with-us.html", "traders/directory.html", "traders/trader-hub.html"]) {
    const t = read(f);
    const shows = t.slice(t.indexOf("const SHOWS = ["), t.indexOf("];", t.indexOf("const SHOWS = [")));
    assert.deepEqual([...shows.matchAll(/\{id:'([a-z-]+)'/g)].map((m) => m[1]).sort(), known, f);
    for (const m of t.matchAll(/stops:\[(\[.*?\])\]/g)) for (const s of m[1].matchAll(/\['([a-z-]+)'/g)) assert.ok(known.includes(s[1]), `${f} ${s[1]}`);
  }
  assert.deepEqual(Object.keys(core.GUIDES).filter((g) => g !== "photography").sort(), known);
});

test("the advert form's choices are ones the backend knows", () => {
  const form = plain(page.slice(page.indexOf('<form id="adform"'), page.indexOf("</form>", page.indexOf('<form id="adform"'))));
  const chips = [...form.matchAll(/data-guide="([a-z-]+)"[^>]*>([^<]+)</g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(Object.fromEntries(chips), core.GUIDES);
  const types = form.slice(form.indexOf('id="category"'), form.indexOf("</select>", form.indexOf('id="category"')));
  assert.deepEqual([...types.matchAll(/<option>([^<]+)</g)].map((m) => m[1]), core.BUSINESS_TYPES);
  const packs = form.slice(form.indexOf('id="package"'), form.indexOf("</select>", form.indexOf('id="package"')));
  const options = [...packs.matchAll(/<option>([^<]+)</g)].map((m) => m[1]);
  const base = { business: "B", person: "P", email: "p@x.example", category: core.BUSINESS_TYPES[0], message: "M", agree: true };
  const known = options.map((o) => core.checkAdvert({ ...base, package: o }).booking.requestedPackage);
  assert.deepEqual(known.sort(), [...Object.keys(core.PACKAGES), core.FOUNDING_ASK, "unsure"].sort());
  // the page sends the free listing and the founding place as "Not sure yet" plus wanted
  for (const w of ["basic", core.FOUNDING_ASK]) assert.equal(core.checkAdvert({ ...base, package: core.UNSURE, wanted: w }).booking.requestedPackage, w);
  assert.equal(core.checkAdvert({ ...base, package: core.UNSURE, wanted: "main" }).booking.requestedPackage, "unsure");
  assert.ok(core.checkAdvert({ ...base, category: "Airshow trader or vendor", package: core.UNSURE }).booking, "an older copy of the page still works");
  const plans = page.slice(page.indexOf('id="fPlan"'), page.indexOf("</select>", page.indexOf('id="fPlan"')));
  assert.deepEqual([...plans.matchAll(/value="([a-z]+)"/g)].map((m) => m[1]), ["founding", "free", ...Object.keys(core.TRADER_PLANS)]);
});

test("references and private codes are random, and fixed ids are steady GUIDs", () => {
  const refs = new Set(Array.from({ length: 500 }, core.makeReference));
  assert.ok(refs.size > 490);
  for (const r of refs) assert.equal(core.cleanReference(r), r);
  assert.equal(new Set(Array.from({ length: 200 }, () => core.makeToken().token)).size, 200);
  assert.match(core.fixedGuid("a", "b"), /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.equal(core.fixedGuid("a", "b"), core.fixedGuid("a", "b"));
  assert.notEqual(core.fixedGuid("a", "b"), core.fixedGuid("a", "c"));
});

test("a name with anything like a web address in it is left out, and ordinary names are kept", () => {
  for (const name of ["win at bad.example now", "bad.example. Thanks", "BAD.EXAMPLE", "https://bad.example", "www bad.example/x", "www.bad", "a@bad.example", "bad\u3002example", "bad\uFF0Eexample", "x b\u00e4d.xn--p1ai", "1.2.3.4", "1\u30022\u30023\u30024", "go to bad.example, today", "bad.example:8080"]) assert.equal(core.safeName(name, "there"), "there", name);
  for (const name of ["Propwash Pies", "J. Smith and Sons", "U.K. Models", "Mr. Example", "Pies for 4.50", "Smith & Co.", "No.12 Stall", "Dr. Who, Ltd."]) assert.equal(core.safeName(name, "there"), name);
});

// Every email, in every version, for the wording rules and for anything left undefined.
const pay = { _id: "p", status: "open", error: "The amount paid does not match the price on the site.", item: "headliner", itemName: "Headliner", amount: 49, reference: "UKAG-2027-ABCD", linkUrl: "https://pay.example/1", expires: new Date("2027-02-01") };
const art = { headline: "Rooms", description: "Nice", images: ["a"], link: "x.example" };
const stall = { _id: "t", title: "Propwash Pies", town: "Kent", contactName: "Ada", contactEmail: "ada@x.example", adminNote: "Dates please.", plan: "headliner", status: "live" };
const advert = { _id: "a", business: "Windsock Inn", reference: "UKAG-2027-WXYZ", contactName: "Bea", contactEmail: "bea@x.example", category: "Other", message: "Hello", package: "main", requestedPackage: "unsure", requestedGuides: [], guides: ["riat"], amount: 1249, agreedName: "Bea", agreedDate: new Date("2027-01-10"), termsVersion: core.TERMS_VERSION, note: "Hi", declineNote: "Sorry", artworkNote: "Wider", artwork: art, stage: "agreed" };

export const samples = [];
for (const [kind, spec] of Object.entries(core.EMAILS)) {
  const records = spec.about === "advert" ? [advert] : spec.about === "either" ? [advert, stall] : ["free", "founding", "flypast", "headliner", "team", "finale"].flatMap((requestedPlan) => [{ ...stall, requestedPlan }, { ...stall, requestedPlan, founding: true }]);
  for (const record of records) for (const payment of /Pa|payment/.test(kind) ? [pay, { ...pay, status: "paid", item: "finale", itemName: "Finale", paidHow: "hand" }] : [pay, null]) samples.push([kind, core.buildEmail(kind, { record, payment, link: "https://www.ukairshowguide.co.uk/business-booking?b=UKAG-2027-WXYZ&t=abc" })]);
}

test("emails use no dashes, emoji or gaps, in Jack's plain style", () => {
  assert.ok(samples.length > 60);
  for (const [kind, m] of samples) {
    const words = `${m.subject}\n${m.text}`;
    assert.doesNotMatch(words, /[‐-―]| - |undefined|null|NaN|\[object/, kind);
    assert.doesNotMatch(words.replace(/https?:\S+|UKAG-\d{4}-\w{4}/g, ""), /\w-\w/, `${kind} has a hyphen`);
    assert.doesNotMatch(words, /\p{Extended_Pictographic}/u, kind);
    assert.doesNotMatch(m.html, /undefined|gradient|shadow|border-radius/, kind);
    assert.ok(m.subject.length > 5 && m.subject.length < 90, `${kind}: ${m.subject}`);
    for (const line of m.text.split("\n").filter((l) => l.startsWith("https://"))) assert.ok(m.html.includes(core.escapeHtml(line)), `${kind} link is in both versions`);
  }
});
