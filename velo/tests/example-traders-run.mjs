// A walk through of two made up traders, Jets Coffee (Flypast) and Concord Rum (Headliner), from sign up to live
// on the Duxford show page, using the real backend code and the pretend Wix parts. Nothing touches the internet.
// Run: node velo/tests/example-traders-run.mjs   (prints each step and the emails that would go out)
import { mock } from "node:test";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { payLink, reset, world } from "./wix-stand-ins.mjs";

const traders = await import("backend/traders.web");
const { runBusinessJobs } = await import("backend/business-jobs");

const here = path.dirname(fileURLToPath(import.meta.url));
const pic = (f) => "data:image/webp;base64," + readFileSync(path.join(here, "../../traders/example-img", f)).toString("base64");
const out = [];
const say = (s = "") => out.push(s);
const ok = (r) => {
  if (!r.ok) throw new Error(r.error);
  return r.data;
};
const asJack = async (fn) => {
  world.admin = true;
  try { return await fn(); } finally { world.admin = false; }
};
const asTrader = (email) => (world.member = { _id: "m-" + email, loginEmail: email, contactDetails: { firstName: email.split("@")[0] } });
let seen = 0;
const newEmails = () => {
  const list = world.emails.slice(seen);
  seen = world.emails.length;
  for (const e of list) say(`   ✉  to ${e.to.replace("jack.private@example.com", "Jack")}: "${e.subject}"`);
  return list;
};
const at = (iso) => mock.timers.setTime(Date.parse(iso));

mock.timers.enable({ apis: ["Date"], now: Date.parse("2027-03-02T10:00:00Z") });
reset();
world.tables.BusinessSettings = new Map([["s", { _id: "s", paymentsOpen: true }]]);

const DUX = [{ showId: "duxford", dates: "Sat 22 to Sun 23 May" }, { showId: "duxford", dates: "Sat 11 to Sun 12 Sep" }];
const JETS = {
  name: "Jets Coffee", town: "Duxford, Cambridgeshire", cat: "food", web: "jetscoffee.example",
  about: "Speciality coffee, bacon rolls and proper hot chocolate from our navy and yellow trailer, five minutes up the road from the airfield. Beans roasted in Cambridge.",
  tags: { diet: ["Vegetarian", "Dairy free"], pay: ["Card", "Contactless"], about: ["Independent", "Local to the show"] },
  contactName: "Sam Example", email: "sam@jetscoffee.example", plan: "flypast", shows: DUX
};
const RUM = {
  name: "Concord Rum", town: "Filton, Bristol", cat: "food", web: "concordrum.example",
  about: "Small batch white, golden and spiced rums, distilled near the old Concorde factory. Try a taster at the bar, or take a bottle home. Over 18s only, and we ask for ID.",
  tags: { pay: ["Card", "Contactless", "Apple Pay and Google Pay"], about: ["Independent"] },
  contactName: "Alex Example", email: "alex@concordrum.example", plan: "headliner", shows: DUX
};

say("STEP 1  ·  Tue 2 March 2027  ·  Both fill in the sign up form on the Airshow Traders page");
ok(await traders.submitListing(JETS)); ok(await traders.submitListing(RUM));
newEmails();
const row = (name) => [...world.tables.Traders.values()].find((t) => t.title === name);
say(`   Jets Coffee: status ${row("Jets Coffee").status}, asked for ${row("Jets Coffee").requestedPlan}`);
say(`   Concord Rum: status ${row("Concord Rum").status}, asked for ${row("Concord Rum").requestedPlan}`);
say(`   On the Duxford page: ${(await traders.getShowTraders("duxford")).traders.length} traders (nothing shows until Jack has checked them)`);

say("");
say("STEP 2  ·  Wed 3 March  ·  Jack checks both in Site Admin and presses Approve");
at("2027-03-03T09:30:00Z");
for (const n of ["Jets Coffee", "Concord Rum"]) {
  const r = await asJack(() => traders.approveTrader({ id: row(n)._id }));
  say(`   ${n}: ${JSON.stringify(ok(r))}`);
}
newEmails();
say(`   Now live on the free plan while the payment link waits: ${(await traders.getShowTraders("duxford")).traders.map((c) => `${c.name} (${c.plan})`).join(", ")}`);
const links = [...world.links.values()];
for (const l of links) say(`   Payment link made: ${l.ecomPaymentLink.lineItems[0].customItem.name}, £${l.ecomPaymentLink.lineItems[0].customItem.price}`);

say("");
say("STEP 3  ·  Thu 4 March  ·  Both pay with the link in their email");
at("2027-03-04T12:00:00Z");
for (const l of links) payLink(l._id);
await runBusinessJobs();
newEmails();
say(`   Jets Coffee is now on ${row("Jets Coffee").plan} until ${row("Jets Coffee").planUntil}`);
say(`   Concord Rum is now on ${row("Concord Rum").plan} until ${row("Concord Rum").planUntil}`);

say("");
say("STEP 4  ·  Fri 5 March  ·  They log in to the Trader Hub and add photos, a show day offer and their Duxford pitch");
at("2027-03-05T18:00:00Z");
const fill = async (t, files, offer, pitches) => {
  asTrader(t.email);
  const photos = [];
  for (const f of files) photos.push(ok(await traders.uploadMyPhoto({ dataUrl: pic(f) })).url);
  const logo = ok(await traders.uploadMyPhoto({ dataUrl: pic(files[0].replace(/-\d/, "-logo")), kind: "logo" })).url;
  ok(await traders.saveMyPhotos({ photos, logo }));
  ok(await traders.saveMyListing({ ...t, offer }));
  const hub = ok(await traders.getMyTrader());
  for (const [i, s] of hub.trader.shows.entries()) ok(await traders.saveMyShow({ id: s.id, showId: s.showId, dates: s.dates, status: "booked", pitch: pitches[i] }));
  const after = ok(await traders.getMyTrader());
  say(`   ${t.name}: plan ${after.trader.planName}, ${after.trader.limits.photos} photos allowed, offers ${after.trader.limits.offers ? "on" : "off"}; waiting for Jack's check: ${after.trader.waiting}`);
  world.member = null;
};
await fill(JETS, ["jets-1.webp", "jets-2.webp", "jets-3.webp"], "Show your Big Guide page for 50p off any coffee", ["Food village, next to the main entrance", "Food village, next to the main entrance"]);
await fill(RUM, ["rum-1.webp", "rum-2.webp", "rum-3.webp"], "Free taster with any bottle bought", ["Trade village, opposite the Land Warfare hall", "Trade village, opposite the Land Warfare hall"]);
newEmails();
say("   (Pitches change straight away. Photos, wording and the offer wait for Jack, so nothing unchecked goes on the site.)");

say("");
say("STEP 5  ·  Sat 6 March  ·  Jack approves the changes, and both are ready for Duxford");
at("2027-03-06T09:00:00Z");
for (const n of ["Jets Coffee", "Concord Rum"]) ok(await asJack(() => traders.approveTrader({ id: row(n)._id })));
newEmails();
const page = (await traders.getShowTraders("duxford")).traders;
say("   What the Duxford show page now receives, in order:");
for (const c of page) say(`   - ${c.name}: ${c.plan}${c.headliner ? " (Headliner, wide card at the top)" : ""}, ${c.photos.length} photos, offer "${c.offer}", ${c.dates}, pitch "${c.pitch}"`);

writeFileSync(process.argv[2] || "/dev/stdout", out.join("\n") + "\n");
const mails = world.emails.filter((e) => e.to !== "jack.private@example.com").map((e) => `TO: ${e.to}\nSUBJECT: ${e.subject}\n\n${e.text}`);
if (process.argv[3]) writeFileSync(process.argv[3], mails.join("\n\n────────────────────────────────────────\n\n") + "\n");
