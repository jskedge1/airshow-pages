// Both sign up flows from start to finish, with made up businesses and pretend Wix parts.
// Run: node --test velo/tests/
import { beforeEach, test, mock } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fieldsSeen, payLink, reset, world } from "./wix-stand-ins.mjs";

const traders = await import("backend/traders.web");
const biz = await import("backend/business.web");
const core = await import("backend/business-core");
const { runBusinessJobs } = await import("backend/business-jobs");

const DAY = 864e5;
const START = Date.UTC(2027, 0, 10, 9);
let clock = START;
const goTo = (ms) => {
  clock = ms;
  mock.timers.setTime(ms);
};
const later = (days) => goTo(clock + days * DAY);

beforeEach(() => {
  mock.timers.reset();
  mock.timers.enable({ apis: ["Date"], now: START });
  clock = START;
  reset();
});

const rows = (name) => [...(world.tables[name] || new Map()).values()];
const one = (name) => {
  assert.equal(rows(name).length, 1, `one row in ${name}`);
  return rows(name)[0];
};
const openPayments = () => world.tables.BusinessSettings = new Map([["s", { _id: "s", paymentsOpen: true }]]);
const mailTo = (who, subject) => world.emails.filter((e) => e.to === who && e.subject.includes(subject));
const good = (r) => {
  assert.equal(r.ok, true, r.error);
  return r.data;
};
const bad = (r, text) => {
  assert.equal(r.ok, false, "should have been refused");
  assert.match(r.error, text);
};
const asJack = async (fn) => {
  world.admin = true;
  try {
    return await fn();
  } finally {
    world.admin = false;
  }
};

const JACK = "jack.private@example.com";
const STALL = { name: "Propwash Pies", town: "Madeup, Kent", cat: "food", web: "propwash.example", about: "Hot pies from a made up van.", contactName: "Ada Example", email: "ada@propwash.example", plan: "free", shows: [{ showId: "duxford", dates: "Sat 22 May" }] };
const signUp = (change) => traders.submitListing({ ...STALL, ...change });
const approve = (id) => asJack(() => traders.approveTrader({ id: id || one("Traders")._id }));

const HOTEL = { business: "The Windsock Inn", person: "Bea Example", email: "bea@windsock.example", phone: "", website: "windsock.example", category: "Hotel, B&B or guest house", package: "Guide Listing", guides: ["headcorn"], message: "Twelve rooms near a made up airfield.", trader: false, agree: true };
const enquire = (change) => biz.submitAdvert({ ...HOTEL, ...change });
const privateLink = () => {
  const all = world.emails.filter((e) => e.to === HOTEL.email && e.text.includes("business-booking"));
  const m = /business-booking\?b=(\S+)&t=([0-9a-f]+)/.exec(all[all.length - 1].text);
  return { reference: m[1], token: m[2] };
};
const accept = (change) => asJack(() => biz.acceptAdvert({ id: one("AdvertBookings")._id, package: "listing", guides: ["headcorn"], amount: 49, ...change }));
const agree = (change) => biz.agreeTerms({ ...privateLink(), name: "Bea Example", agree: true, termsVersion: core.TERMS_VERSION, ...change });
const JPG = "data:image/jpeg;base64," + Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(400, 7)]).toString("base64");
const stage = () => one("AdvertBookings").stage;

async function paidBooking() {
  openPayments();
  good(await enquire());
  good(await accept());
  good(await agree());
  payLink(one("BusinessPayments").linkId);
  good(await biz.getBooking(privateLink()));
  assert.equal(stage(), "paid");
}

/* ---------- traders ---------- */

test("headcorn, gransden and little-gransden are all accepted and stored under the right id", async () => {
  good(await signUp({ shows: [{ showId: "headcorn", dates: "Sat 26 Jun" }, { showId: "gransden", dates: "Sun 29 Aug" }, { showId: "little-gransden", dates: "Sun 29 Aug" }] }));
  assert.deepEqual(rows("TraderShows").map((s) => s.showId), ["headcorn", "little-gransden", "little-gransden"]);
  good(await approve());
  assert.equal((await traders.getShowTraders("gransden")).traders.length, 1);
  assert.equal((await traders.getShowTraders("headcorn")).name, "Headcorn International Airshow");
});

test("on a show page Headliners come first, then traders boosted for that show, then everyone else", async () => {
  const at = (id) => (rows("Traders").find((t) => t.title === id) || {})._id;
  for (const name of ["Apple Stall", "Boosted Bakes", "Top Teas"]) {
    good(await signUp({ name, email: `${name.split(" ")[0].toLowerCase()}@x.example`, shows: [{ showId: "duxford", dates: "Sat 22 May" }, { showId: "riat", dates: "Fri 16 Jul" }] }));
    good(await approve(at(name)));
  }
  world.tables.Traders.get(at("Boosted Bakes")).boosts = ["duxford"];
  world.tables.Traders.get(at("Top Teas")).plan = "headliner";
  const names = async (show) => (await traders.getShowTraders(show)).traders.map((t) => t.name);
  assert.deepEqual(await names("duxford"), ["Top Teas", "Boosted Bakes", "Apple Stall"]);
  assert.deepEqual(await names("riat"), ["Top Teas", "Apple Stall", "Boosted Bakes"], "the boost is for Duxford only");
  world.tables.Traders.get(at("Top Teas")).boosts = ["riat"];
  world.tables.Traders.get(at("Top Teas")).plan = "headliner";
  assert.deepEqual((await traders.getShowTraders("riat")).traders.find((t) => t.name === "Top Teas").boosted, [], "a Headliner needs no boost");
});

test("a show that does not exist is still refused", async () => {
  bad(await signUp({ shows: [{ showId: "nowhere", dates: "Sat 1 May" }] }), /choose an airshow/);
  assert.equal(rows("Traders").length, 0);
});

test("a sign up waits for Jack, and both emails go out", async () => {
  good(await signUp());
  assert.equal(one("Traders").status, "pending");
  assert.equal(good(await traders.getDirectory()).traders.length, 0);
  assert.equal(mailTo(STALL.email, "I have your listing").length, 1);
  const alert = mailTo(JACK, "New trader to check")[0];
  assert.match(alert.text, /ukairshowguide\.co\.uk\/trader-admin/);
  assert.equal(alert.replyTo, STALL.email);
});

test("free plan: approve puts it live, tells them once, and asks for no money", async () => {
  openPayments();
  good(await signUp());
  good(await approve());
  good(await approve());
  assert.equal(one("Traders").status, "live");
  assert.equal(one("Traders").plan, "free");
  const live = mailTo(STALL.email, "You are live");
  assert.equal(live.length, 1);
  assert.match(live[0].text, /trader-hub/);
  assert.match(live[0].text, /same email address, ada@propwash\.example/);
  assert.equal(rows("BusinessPayments").length, 0);
});

test("founding traders get Flypast with nothing to pay, until the season ends", async () => {
  openPayments();
  good(await signUp({ plan: "founding" }));
  assert.equal(good(await approve()).founding, true);
  const t = one("Traders");
  assert.deepEqual([t.plan, t.founding, t.planUntil], ["flypast", true, "2027-10-31"]);
  assert.equal(rows("BusinessPayments").length, 0);
  assert.equal(world.links.size, 0);
  assert.match(mailTo(STALL.email, "You are live")[0].text, /free for the whole 2027 season.*£12/);
});

test("when the 25 founding places have gone, they are told and put on the free plan", async () => {
  world.tables.Traders = new Map(Array.from({ length: 25 }, (_, n) => [`f${n}`, { _id: `f${n}`, title: `Founder ${n}`, founding: true, plan: "flypast", status: "live", contactEmail: `f${n}@x.example` }]));
  good(await signUp({ plan: "founding" }));
  const t = rows("Traders").find((r) => r.contactEmail === STALL.email);
  good(await approve(t._id));
  assert.equal(rows("Traders").find((r) => r._id === t._id).plan, "free");
  assert.match(mailTo(STALL.email, "You are live")[0].text, /All 25 founding places had gone/);
});

test("sent back: they get Jack's note, and Jack hears when they try again", async () => {
  good(await signUp());
  const id = one("Traders")._id;
  bad(await asJack(() => traders.sendBackTrader({ id, note: "" })), /short note/);
  good(await asJack(() => traders.sendBackTrader({ id, note: "Please add your dates & a website." })));
  assert.equal(one("Traders").status, "sentBack");
  const m = mailTo(STALL.email, "needs a small change")[0];
  assert.match(m.text, /Please add your dates & a website\./);
  assert.match(m.html, /dates &amp; a website/);
  world.member = { _id: "m1", loginEmail: STALL.email };
  good(await traders.saveMyListing({ ...STALL }));
  assert.equal(one("Traders").status, "pending");
  assert.equal(mailTo(JACK, "New trader to check").length, 2);
});

for (const [plan, name, price] of [["flypast", "Flypast", 19], ["headliner", "Headliner", 49], ["team", "Display Team", 99], ["finale", "Finale", 249]]) {
  test(`paid plan ${name}: link emailed after approval, plan changes only once £${price} is paid`, async () => {
    openPayments();
    good(await signUp({ plan }));
    assert.equal(world.links.size, 0, "no link before Jack approves");
    good(await approve());
    const link = [...world.links.values()][0];
    assert.equal(link.ecomPaymentLink.lineItems[0].customItem.price, `${price}.00`);
    assert.deepEqual([link.currency, link.paymentsLimit], ["GBP", 1]);
    assert.match(mailTo(STALL.email, "Your payment link")[0].text, /https:\/\/pay\.example\/link-1/);
    await runBusinessJobs();
    assert.equal(one("Traders").plan, "free", "not paid yet");
    payLink(link._id);
    await runBusinessJobs();
    assert.equal(one("Traders").plan, plan);
    assert.equal(one("Traders").planUntil, "2027-10-31");
    assert.equal(mailTo(STALL.email, `Thank you, ${name}`).length, 1);
    assert.equal(mailTo(JACK, "Paid: Propwash Pies").length, 1);
    const card = good(await traders.getDirectory()).traders[0];
    assert.equal(card.headliner, plan !== "flypast");
  });
}

test("a payment is only counted once, however many times it is checked", async () => {
  openPayments();
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  payLink("link-1");
  world.member = { _id: "m1", loginEmail: STALL.email };
  await Promise.all([runBusinessJobs(), runBusinessJobs(), traders.getMyTrader()]);
  await runBusinessJobs();
  assert.equal(mailTo(STALL.email, "Thank you").length, 1);
  assert.equal(mailTo(JACK, "Paid:").length, 1);
  assert.equal(one("BusinessPayments").status, "paid");
  const hub = good(await traders.getMyTrader());
  assert.equal(hub.trader.plan, "headliner");
  assert.equal(hub.payment, null);
});

test("opening the Trader Hub notices the payment without waiting for the job", async () => {
  openPayments();
  good(await signUp({ plan: "flypast" }));
  good(await approve());
  world.member = { _id: "m1", loginEmail: STALL.email };
  assert.equal(good(await traders.getMyTrader()).payment.amount, 19);
  payLink("link-1");
  assert.equal(good(await traders.getMyTrader()).trader.plan, "flypast");
});

test("the wrong amount never switches a plan on, and Jack is told", async () => {
  openPayments();
  good(await signUp({ plan: "finale" }));
  good(await approve());
  payLink("link-1", "1.00");
  await runBusinessJobs();
  await runBusinessJobs();
  assert.equal(one("Traders").plan, "free");
  assert.equal(one("BusinessPayments").status, "check");
  assert.equal(mailTo(JACK, "Please check a payment").length, 1);
});

test("a price sent by the page is ignored", async () => {
  openPayments();
  good(await signUp({ plan: "finale", price: 1, amount: 1 }));
  good(await approve());
  assert.equal(one("BusinessPayments").amount, 249);
});

test("payments closed: they are told details will follow, no link is made, and Jack can send it later", async () => {
  good(await signUp({ plan: "headliner" }));
  assert.equal(good(await approve()).payment, "waiting");
  assert.equal(world.links.size, 0);
  assert.match(mailTo(STALL.email, "You are live")[0].text, /I will send you payment details by email/);
  later(10);
  await runBusinessJobs();
  assert.equal(mailTo(STALL.email, "reminder").length, 0, "no reminders while payments are closed");
  const id = one("BusinessPayments")._id;
  bad(await asJack(() => biz.sendPaymentLink({ id })), /Payments are not open yet/);
  openPayments();
  good(await asJack(() => biz.sendPaymentLink({ id })));
  assert.equal(world.links.size, 1);
  assert.equal(mailTo(STALL.email, "Your payment link").length, 1);
  good(await asJack(() => biz.sendPaymentLink({ id })));
  assert.equal(world.links.size, 1, "a second press sends the same link again");
  assert.equal(mailTo(STALL.email, "Your payment link").length, 2);
});

test("a trader approved before this was built can be asked to pay from trader admin", async () => {
  openPayments();
  world.tables.Traders = new Map([["old", { _id: "old", title: "Old Stall", plan: "free", requestedPlan: "flypast", status: "live", contactEmail: "old@x.example" }]]);
  await runBusinessJobs();
  assert.equal(world.emails.length, 0, "nobody is chased by surprise");
  good(await asJack(() => biz.sendPaymentLink({ recordType: "trader", recordId: "old" })));
  assert.equal(mailTo("old@x.example", "Your payment link").length, 1);
});

test("bank transfer: Jack marks it paid, and the card link is switched off", async () => {
  openPayments();
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  const id = one("BusinessPayments")._id;
  good(await asJack(() => biz.markPaidByHand({ id })));
  assert.equal(one("Traders").plan, "headliner");
  assert.equal(world.links.get("link-1").status, "INACTIVE");
  bad(await asJack(() => biz.markPaidByHand({ id })), /already been marked/);
});

test("if Wix can't make the link, the approval still works and Jack can try again", async () => {
  openPayments();
  world.linkFails = "MISSING_ACCEPT_PAYMENTS";
  good(await signUp({ plan: "flypast" }));
  assert.equal(good(await approve()).payment, "failed");
  assert.equal(one("Traders").status, "live");
  assert.match(one("BusinessPayments").error, /MISSING_ACCEPT_PAYMENTS/);
  world.linkFails = null;
  good(await asJack(() => biz.sendPaymentLink({ id: one("BusinessPayments")._id })));
  assert.equal(one("BusinessPayments").status, "open");
});

/* ---------- adverts ---------- */

test("an advert goes all the way from enquiry to approved", async () => {
  openPayments();
  const sent = good(await enquire());
  assert.match(sent.reference, /^UKAG-2027-[2-9A-Z]{4}$/);
  assert.equal(mailTo(HOTEL.email, sent.reference).length, 1);
  assert.equal(mailTo(JACK, "New advert enquiry").length, 1);
  good(await accept({ note: "Happy to have you." }));
  assert.match(mailTo(HOTEL.email, "Your advert booking")[0].text, /Happy to have you\./);

  let view = good(await biz.getBooking(privateLink()));
  assert.deepEqual([view.stage, view.amount, view.payUrl], ["accepted", 29, ""], "Headcorn is not a major guide");
  view = good(await agree());
  assert.deepEqual([view.stage, view.payUrl], ["agreed", "https://pay.example/link-1"]);
  const b = one("AdvertBookings");
  assert.deepEqual([b.agreedName, b.termsVersion], ["Bea Example", core.TERMS_VERSION]);
  assert.equal(new Date(b.agreedDate).getTime(), START);

  payLink("link-1");
  view = good(await biz.getBooking(privateLink()));
  assert.equal(view.stage, "paid");
  assert.equal(mailTo(HOTEL.email, "Thank you for paying").length, 1);

  const link = privateLink();
  const { url } = good(await biz.uploadArtwork({ ...link, dataUrl: JPG }));
  good(await biz.sendArtwork({ ...link, images: [url], headline: "Rooms near the show", description: "Made up rooms.", link: "https://windsock.example/book?x=1" }));
  assert.equal(stage(), "artwork");
  assert.equal(one("AdvertBookings").artwork.link, "windsock.example/book?x=1");
  const id = one("AdvertBookings")._id;
  bad(await asJack(() => biz.askForChanges({ id, round: 1, note: "" })), /short note/);
  good(await asJack(() => biz.askForChanges({ id, round: 1, note: "A wider picture please." })));
  assert.equal(good(await biz.getBooking(privateLink())).artworkNote, "A wider picture please.");
  good(await biz.sendArtwork({ ...privateLink(), images: [url], headline: "Rooms", description: "Made up.", link: "windsock.example" }));
  assert.equal(mailTo(JACK, "Artwork to check").length, 2);
  bad(await asJack(() => biz.approveArtwork({ id, round: 1 })), /newer artwork/); // an old tab
  good(await asJack(() => biz.approveArtwork({ id, round: 2 })));
  assert.equal(stage(), "approved");
  assert.match(mailTo(HOTEL.email, "Your advert is approved")[0].text, /It runs for 12 months, until 9 January 2028\./);
});

test("every private link sent so far keeps working", async () => {
  await paidBooking();
  const links = world.emails.map((e) => /\?b=(\S+)&t=([0-9a-f]{64})/.exec(e.text)).filter(Boolean);
  assert.equal(links.length, 3);
  for (const m of links) good(await biz.getBooking({ reference: m[1], token: m[2] }));
});

test("a declined advert gets Jack's note and no booking page", async () => {
  good(await enquire());
  const id = one("AdvertBookings")._id;
  bad(await asJack(() => biz.declineAdvert({ id, note: " " })), /short note/);
  good(await asJack(() => biz.declineAdvert({ id, note: "It does not fit the guides." })));
  assert.equal(stage(), "declined");
  assert.match(mailTo(HOTEL.email, "About your advertising enquiry")[0].text, /It does not fit the guides\./);
  bad(await accept(), /already been answered/);
});

test("the main points must be agreed before anything else", async () => {
  openPayments();
  good(await enquire());
  good(await accept());
  bad(await agree({ agree: false }), /tick the box/);
  bad(await agree({ agree: "yes" }), /tick the box/);
  bad(await agree({ name: "  " }), /full name/);
  bad(await agree({ termsVersion: "an old one" }), /have changed/);
  assert.equal(stage(), "accepted");
  assert.equal(world.links.size, 0);
  bad(await biz.uploadArtwork({ ...privateLink(), dataUrl: JPG }), /once your payment is in/);
});

test("no stage can be skipped, by the business or by Jack", async () => {
  openPayments();
  good(await enquire());
  const id = one("AdvertBookings")._id;
  bad(await asJack(() => biz.approveArtwork({ id })), /no new artwork/);
  good(await accept());
  bad(await biz.sendArtwork({ ...privateLink(), images: [], headline: "x", description: "x", link: "x.example" }), /can't be sent at this step/);
  good(await agree());
  bad(await agree(), /already moved on/);
  bad(await biz.uploadArtwork({ ...privateLink(), dataUrl: JPG }), /once your payment is in/);
  bad(await asJack(() => biz.declineAdvert({ id, note: "late" })), /too far/);
  assert.equal(stage(), "agreed");
  assert.equal(world.uploads.length, 0);
});

test("a wrong, missing or someone else's private code opens nothing", async () => {
  good(await enquire());
  good(await accept());
  const { reference, token } = privateLink();
  for (const input of [{}, { reference }, { reference, token: "" }, { reference, token: "0".repeat(64) }, { reference: "UKAG-2027-ZZZZ", token }, { reference, token: token.slice(1) }, { reference, token: { $ne: "" } }, { reference, token: core.hashToken(token) }]) {
    bad(await biz.getBooking(input), /link does not work/);
    bad(await biz.agreeTerms({ ...input, name: "X", agree: true, termsVersion: core.TERMS_VERSION }), /link does not work/);
    bad(await biz.uploadArtwork({ ...input, dataUrl: JPG }), /link does not work/);
    bad(await biz.sendArtwork({ ...input }), /link does not work/);
  }
  assert.equal(stage(), "accepted");
  assert.ok(!JSON.stringify(Object.values(world.tables).map((t) => [...t.values()])).includes(token), "the code itself is never saved");
});

test("private codes are never saved or logged", async () => {
  const logged = [];
  const spy = mock.method(console, "error", (...a) => logged.push(a.map(String).join(" ")));
  good(await enquire());
  world.emailFails = (m) => new Error(`could not send ${m.emailTextContent}`);
  good(await accept());
  world.emailFails = null;
  good(await asJack(() => biz.resendEmail({ id: rows("BusinessEmails").find((e) => e.status === "failed")._id })));
  spy.mock.restore();
  const { token } = privateLink();
  const saved = JSON.stringify(Object.values(world.tables).map((t) => [...t.values()]));
  assert.equal(saved.includes(token), false);
  assert.doesNotMatch(saved, /t=[0-9a-f]{64}/);
  assert.doesNotMatch(logged.join("\n"), /[0-9a-f]{64}/);
});

test("only an admin can use Jack's buttons", async () => {
  good(await enquire());
  good(await signUp({ plan: "flypast" }));
  const id = one("AdvertBookings")._id;
  for (const name of ["acceptAdvert", "declineAdvert", "approveArtwork", "askForChanges", "resendEmail", "sendPaymentLink", "markPaidByHand"]) {
    bad(await biz[name]({ id, package: "listing", guides: ["riat"], note: "hi" }), /site admin only/);
  }
  assert.deepEqual(good(await biz.getAdverts()), { admin: false });
  bad(await traders.approveTrader({ id: one("Traders")._id }), /site admin only/);
  assert.equal(stage(), "new");
});

test("packages: guide limits, fixed prices and Jack's amount for the main partner", async () => {
  good(await enquire({ package: "Not sure yet", guides: [] }));
  bad(await accept({ guides: [] }), /at least one guide/);
  bad(await accept({ guides: ["riat", "ayr"] }), /covers one guide/);
  bad(await accept({ package: "regional", guides: ["riat", "ayr", "wales", "clacton"] }), /up to 3 guides/);
  bad(await accept({ package: "unsure" }), /choose the package/);
  bad(await accept({ package: "main", amount: 500 }), /from £699/);
  bad(await accept({ package: "main", amount: "lots" }), /from £699/);
  good(await accept({ package: "featured", guides: ["gransden"], amount: 1 }));
  const b = one("AdvertBookings");
  assert.deepEqual([b.package, b.amount, b.guides], ["featured", 99, ["little-gransden"]]);
});

test("a Guide Listing on a major guide is £49, and a founding partner pays half", async () => {
  openPayments();
  good(await enquire({ package: "Not sure yet", wanted: "founding" }));
  assert.equal(one("AdvertBookings").requestedPackage, "founding");
  assert.match(mailTo(HOTEL.email, "I have your advertising enquiry")[0].text, /Founding partner, package to agree/);
  good(await accept({ guides: ["riat"], founding: true }));
  const b = one("AdvertBookings");
  assert.deepEqual([b.package, b.amount, b.foundingPartner], ["listing", 24.5, true]);
  assert.match(mailTo(HOTEL.email, "Your advert booking")[0].text, /£24\.50 for 12 months, founding partner half price/);
  good(await agree());
  const item = world.links.get("link-1").ecomPaymentLink.lineItems[0].customItem;
  assert.deepEqual([item.price, item.name], ["24.50", "Guide Listing, 12 months"]);
});

test("a free Basic listing goes straight in, with nothing to agree or pay", async () => {
  openPayments();
  good(await enquire({ package: "Not sure yet", wanted: "basic" }));
  assert.match(mailTo(HOTEL.email, "I have your advertising enquiry")[0].text, /Basic listings are free/);
  const r = good(await accept({ package: "basic", guides: ["riat"], founding: true }));
  assert.equal(r.free, true);
  const b = one("AdvertBookings");
  assert.deepEqual([b.stage, b.amount, b.foundingPartner], ["approved", 0, false]);
  assert.equal(mailTo(HOTEL.email, "Your free listing").length, 1);
  assert.match(mailTo(HOTEL.email, "Your free listing")[0].text, /Runs until/);
  await runBusinessJobs();
  assert.equal(world.links.size, 0, "no payment link");
  assert.equal(rows("BusinessPayments").length, 0);
});

test("the main partner pays what Jack set", async () => {
  openPayments();
  good(await enquire({ package: "Main Website Partner" }));
  good(await accept({ package: "main", guides: ["riat", "photography"], amount: "1250.50" }));
  good(await agree());
  assert.equal(world.links.get("link-1").ecomPaymentLink.lineItems[0].customItem.price, "1250.50");
  payLink("link-1");
  await runBusinessJobs();
  assert.equal(stage(), "paid");
});

test("a double press on agree makes one payment link", async () => {
  openPayments();
  good(await enquire());
  good(await accept());
  await Promise.all([agree(), agree()]);
  assert.equal(world.links.size, 1);
  assert.equal(mailTo(HOTEL.email, "Thank you for agreeing").length, 1);
});

test("payments closed on an advert: agreed, told to wait, no link", async () => {
  good(await enquire());
  good(await accept());
  assert.equal(good(await agree()).payUrl, "");
  assert.match(mailTo(HOTEL.email, "Thank you for agreeing")[0].text, /I will send you payment details by email/);
  openPayments();
  good(await asJack(() => biz.sendPaymentLink({ id: one("BusinessPayments")._id })));
  assert.match(mailTo(HOTEL.email, "Thank you for agreeing")[1].text, /https:\/\/pay\.example\/link-1/);
});

test("artwork: wrong type, disguised and oversize files are refused, and only their own pictures count", async () => {
  await paidBooking();
  const link = privateLink();
  const b64 = (b) => b.toString("base64");
  bad(await biz.uploadArtwork({ ...link, dataUrl: "data:image/gif;base64,R0lGODlh" }), /JPG, PNG or WEBP/);
  bad(await biz.uploadArtwork({ ...link, dataUrl: "data:image/svg+xml;base64," + b64(Buffer.from("<svg/>")) }), /JPG, PNG or WEBP/);
  bad(await biz.uploadArtwork({ ...link, dataUrl: "data:image/png;base64," + b64(Buffer.from("<script>alert(1)</script>")) }), /JPG, PNG or WEBP/);
  const big = Buffer.alloc(4 * 1024 * 1024 + 1);
  big.set([0xff, 0xd8, 0xff]);
  bad(await biz.uploadArtwork({ ...link, dataUrl: "data:image/jpeg;base64," + b64(big) }), /over 4 MB/);
  assert.equal(world.uploads.length, 0);
  good(await biz.uploadArtwork({ ...link, dataUrl: "data:image/jpeg;base64," + b64(big.subarray(0, 4 * 1024 * 1024)) }));
  bad(await biz.sendArtwork({ ...link, images: ["wix:image://v1/somebody-elses.jpg/x"], headline: "x", description: "x", link: "x.example" }), /at least one picture/);
  const url = one("AdvertBookings").uploads[0];
  bad(await biz.sendArtwork({ ...link, images: [url], headline: "", description: "x", link: "x.example" }), /headline/);
  bad(await biz.sendArtwork({ ...link, images: [url], headline: "x", description: "x", link: "javascript:alert(1)" }), /website or booking link/);
});

test("the hidden box stops robots on both forms, and says so in case it was a person", async () => {
  bad(await enquire({ trap: "http://spam.example" }), /did not send.*email me/);
  bad(await signUp({ trap: "x" }), /did not send.*email me/);
  assert.equal(world.emails.length + rows("AdvertBookings").length + rows("Traders").length, 0);
});

test("the advert form needs the details the page asks for", async () => {
  for (const [field, value, text] of [["business", "", /business name/], ["person", "", /your name/], ["email", "bea at windsock", /email address/], ["category", "Spam", /type of business/], ["package", "Free lunch", /package/], ["message", "", /few words/], ["agree", false, /tick the box/]]) bad(await enquire({ [field]: value }), text);
  assert.equal(rows("AdvertBookings").length, 0);
});

/* ---------- emails ---------- */

test("script in a business name is made harmless, and a subject stays on one line", async () => {
  const name = '<script>alert("x")</script>\r\nBcc: victim@example.com';
  good(await enquire({ business: name, message: "<img src=x onerror=alert(1)>" }));
  good(await signUp({ name: "<b>Pies</b>", town: "<i>Kent</i>" }));
  for (const m of world.emails) {
    assert.doesNotMatch(m.html, /<script|<img|<b>|<i>/);
    assert.doesNotMatch(m.subject, /[\r\n]/);
  }
  assert.match(mailTo(JACK, "New advert enquiry")[0].html, /&lt;script&gt;/);
});

test("a web address typed as a business name is not emailed to a stranger", async () => {
  good(await enquire({ business: "Win big at https://bad.example/prize", person: "www.bad.example" }));
  good(await signUp({ name: "bad.example/prize", contactName: "bad.example" }));
  for (const m of world.emails.filter((e) => e.to !== JACK)) assert.doesNotMatch(m.text + m.subject + m.html, /bad\.example/);
});

test("a failed email never loses a sign up, shows up for Jack, and can be sent again once", async () => {
  mock.method(console, "error", () => {});
  world.emailFails = () => new Error("OUT_OF_QUOTA");
  good(await signUp());
  good(await enquire());
  assert.equal(rows("Traders").length + rows("AdvertBookings").length, 2);
  let a = good(await asJack(() => biz.getAdverts()));
  assert.equal(a.emails.length, 4);
  assert.match(a.emails[0].error, /OUT_OF_QUOTA/);
  world.emailFails = null;
  const row = a.emails.find((e) => e.title.startsWith("Enquiry received"));
  assert.equal(good(await asJack(() => biz.resendEmail({ id: row.id }))).email, "sent");
  assert.equal(mailTo(HOTEL.email, "I have your advertising enquiry").length, 1);
  bad(await asJack(() => biz.resendEmail({ id: row.id })), /not waiting/);
  a = good(await asJack(() => biz.getAdverts()));
  assert.equal(a.emails.length, 3);
  mock.restoreAll();
});

test("an old email that no longer makes sense is dropped instead of sent", async () => {
  mock.method(console, "error", () => {});
  openPayments();
  good(await signUp({ plan: "flypast" }));
  world.emailFails = (m) => (/Your payment link/.test(m.emailSubject) ? new Error("down") : null);
  good(await approve());
  world.emailFails = null;
  payLink("link-1");
  await runBusinessJobs();
  const id = rows("BusinessEmails").find((e) => e.status === "failed")._id;
  assert.equal(good(await asJack(() => biz.resendEmail({ id }))).email, "dropped");
  assert.equal(mailTo(STALL.email, "Your payment link").length, 0);
  mock.restoreAll();
});

test("if the sender address is not verified yet, Wix's own address is used and replies still come back", async () => {
  world.emailFails = (m) => (m.senderEmailAddress ? Object.assign(new Error("Failed precondition"), { details: { applicationError: { code: "UNVERIFIED_SENDER_EMAIL" } } }) : null);
  good(await signUp());
  assert.equal(world.emails.length, 2);
  assert.deepEqual([world.emails[0].sender, mailTo(STALL.email, "I have")[0].replyTo], [undefined, "contactus@ukairshowguide.co.uk"]);
});

test("Jack's address comes from the secret, or the public one if the secret is missing", async () => {
  world.secrets = {};
  good(await signUp());
  assert.equal(mailTo("contactus@ukairshowguide.co.uk", "New trader to check").length, 1);
  assert.doesNotMatch(readFileSync(new URL("../backend/business-mail.js", import.meta.url), "utf8"), /@(gmail|outlook|hotmail|icloud|me)\./);
});

test("the public forms can't be used to flood somebody or use up the emails", async () => {
  for (let n = 0; n < 60; n++) await enquire({ email: `p${n}@x.example` });
  assert.equal(rows("AdvertBookings").length, 50, "daily limit on enquiries");
  assert.ok(world.emails.length <= core.EMAIL_LIMITS.publicDay + 1, `${world.emails.length} emails went out`);
  assert.ok(rows("BusinessEmails").some((e) => e.status === "held"));
  // a payment link for a real customer still goes
  openPayments();
  world.tables.Traders = new Map([["t", { _id: "t", title: "Real Stall", status: "live", plan: "free", requestedPlan: "flypast", contactEmail: "real@x.example" }]]);
  good(await asJack(() => biz.sendPaymentLink({ recordType: "trader", recordId: "t" })));
  assert.equal(mailTo("real@x.example", "Your payment link").length, 1);
});

test("one address gets at most three form emails a day", async () => {
  for (let n = 0; n < 3; n++) good(await signUp());
  good(await enquire({ email: STALL.email }));
  assert.equal(mailTo(STALL.email, "").length, 3);
  bad(await signUp(), /already sent/);
});

/* ---------- reminders and the end of the season ---------- */

test("unpaid: reminders on day 3 and day 7, once each, then Jack is told and it stops", async () => {
  openPayments();
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  const sent = [];
  for (let d = 1; d <= 12; d++) {
    later(1);
    await runBusinessJobs();
    await runBusinessJobs();
    sent.push(mailTo(STALL.email, "A reminder about").length);
    assert.equal(mailTo(JACK, "No reply yet").length, d < 7 ? 0 : 1, `Jack hears on day 7, not day ${d}`);
  }
  assert.deepEqual(sent, [0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2]);
  assert.equal(mailTo(JACK, "No reply yet").length, 1);
  payLink("link-1");
  await runBusinessJobs();
  assert.equal(one("Traders").plan, "headliner", "a late payment still counts");
});

test("if the job was off for a week, the two reminders don't arrive together", async () => {
  openPayments();
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  later(9);
  await runBusinessJobs();
  await runBusinessJobs();
  assert.equal(mailTo(STALL.email, "A reminder about").length, 1);
  later(3);
  await runBusinessJobs();
  assert.equal(mailTo(STALL.email, "A reminder about").length, 2);
});

test("accepted but not agreed: the same two reminders, then Jack is told", async () => {
  good(await enquire());
  good(await accept());
  for (let d = 0; d < 10; d++) {
    later(1);
    await runBusinessJobs();
  }
  assert.equal(mailTo(HOTEL.email, "booking is waiting").length, 2);
  assert.equal(mailTo(JACK, "No reply yet").length, 1);
});

test("an advert payment link runs out, and Jack can send a new one", async () => {
  openPayments();
  good(await enquire());
  good(await accept());
  good(await agree());
  later(31);
  await runBusinessJobs();
  assert.equal(one("BusinessPayments").status, "expired");
  good(await asJack(() => biz.sendPaymentLink({ id: one("BusinessPayments")._id })));
  assert.equal(one("BusinessPayments").linkId, "link-2");
});

test("artwork missing: one reminder, five days after paying", async () => {
  await paidBooking();
  later(4);
  await runBusinessJobs();
  assert.equal(mailTo(HOTEL.email, "still need your artwork").length, 0);
  later(1);
  await runBusinessJobs();
  later(5);
  await runBusinessJobs();
  assert.equal(mailTo(HOTEL.email, "still need your artwork").length, 1);
});

test("season end: one notice 30 days before, then plans go back to free and nobody is charged", async () => {
  openPayments();
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  payLink("link-1");
  await runBusinessJobs();
  good(await signUp({ plan: "founding", name: "Founder Fudge", email: "fudge@x.example" }));
  good(await approve(rows("Traders").find((t) => t.requestedPlan === "founding")._id));
  await approvedBooking();
  const links = world.links.size;

  goTo(Date.UTC(2027, 8, 30, 12));
  await runBusinessJobs();
  assert.equal(world.emails.filter((e) => /ends on 31 October/.test(e.subject)).length, 0, "not on 30 September");
  goTo(Date.UTC(2027, 9, 1, 12));
  await runBusinessJobs();
  later(1);
  await runBusinessJobs();
  const notices = world.emails.filter((e) => /ends on 31 October/.test(e.subject));
  assert.equal(notices.length, 2, "the two traders; the advert runs 12 months from going live");
  for (const n of notices) assert.match(n.text, /Nothing renews by itself and nothing will be charged\./);
  assert.match(notices.find((n) => n.to === "fudge@x.example").text, /£12 a season for you from 2028/);

  goTo(Date.UTC(2027, 9, 31, 23));
  await runBusinessJobs();
  assert.deepEqual(rows("Traders").map((t) => t.plan), ["headliner", "flypast"], "still on for the last day");
  goTo(Date.UTC(2027, 10, 1, 1));
  await runBusinessJobs();
  assert.deepEqual(rows("Traders").map((t) => [t.plan, t.status]), [["free", "live"], ["free", "live"]]);
  assert.equal(stage(), "approved", "the advert went live on 10 January 2027, so it runs to 9 January 2028");
  assert.equal(world.links.size, links, "no new payment links");
});

test("an advert ends 12 months after it went live, with one notice 30 days before", async () => {
  openPayments();
  await approvedBooking();
  goTo(Date.UTC(2027, 11, 9, 12));
  await runBusinessJobs();
  assert.equal(world.emails.filter((e) => /Your advert ends on/.test(e.subject)).length, 0, "not yet");
  goTo(Date.UTC(2027, 11, 10, 12));
  await runBusinessJobs();
  later(1);
  await runBusinessJobs();
  const notices = world.emails.filter((e) => /Your advert ends on 9 January 2028/.test(e.subject));
  assert.equal(notices.length, 1);
  assert.match(notices[0].text, /Nothing renews by itself and nothing will be charged\./);
  goTo(Date.UTC(2028, 0, 9, 23));
  await runBusinessJobs();
  assert.equal(stage(), "approved", "still on for the last day");
  goTo(Date.UTC(2028, 0, 10, 1));
  await runBusinessJobs();
  assert.equal(stage(), "ended");
});

async function approvedBooking() {
  good(await enquire());
  good(await accept());
  good(await agree());
  payLink(rows("BusinessPayments").find((p) => p.recordType === "advert").linkId);
  good(await biz.getBooking(privateLink()));
  const link = privateLink();
  const { url } = good(await biz.uploadArtwork({ ...link, dataUrl: JPG }));
  good(await biz.sendArtwork({ ...link, images: [url], headline: "Rooms", description: "Made up.", link: "windsock.example" }));
  good(await asJack(() => biz.approveArtwork({ id: one("AdvertBookings")._id, round: 1 })));
}

test("founding traders from before this job also go back to free after the season", async () => {
  world.tables.Traders = new Map([["a", { _id: "a", title: "Early Bird", founding: true, plan: "flypast", status: "live", contactEmail: "a@x.example" }], ["b", { _id: "b", title: "Set by hand", plan: "headliner", status: "live", contactEmail: "b@x.example" }]]);
  goTo(Date.UTC(2027, 10, 2));
  await runBusinessJobs();
  assert.deepEqual(rows("Traders").map((t) => t.plan), ["free", "headliner"]);
});

/* ---------- two things at the same moment, and stopping half way ---------- */

// runs something just before the next save to a table, the way another person's click could land in between
const justBefore = (name, test, fn) => {
  world.before = async (table, item) => {
    if (table !== name || !test(item)) return;
    world.before = null;
    await fn();
  };
};

test("pressing send link in two tabs makes one link", async () => {
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  openPayments();
  const id = one("BusinessPayments")._id;
  await asJack(() => Promise.all([biz.sendPaymentLink({ id }), biz.sendPaymentLink({ id })]));
  assert.equal(world.links.size, 1);
  assert.equal(one("BusinessPayments").linkId, "link-1");
});

test("a payment that stops half way is finished by the next job, without a second thank you", async () => {
  mock.method(console, "error", () => {});
  openPayments();
  good(await enquire());
  good(await accept());
  good(await agree());
  world.before = async (table, item) => {
    if (table === "BusinessPayments" && item.status === "paid") throw new Error("Wix is down");
  };
  const id = one("BusinessPayments")._id;
  assert.equal((await asJack(() => biz.markPaidByHand({ id }))).ok, false);
  assert.equal(one("BusinessPayments").status, "settling");
  world.before = null;
  await runBusinessJobs();
  assert.deepEqual([one("BusinessPayments").status, one("BusinessPayments").paidHow, stage()], ["paid", "hand", "paid"]);
  assert.equal(mailTo(HOTEL.email, "Thank you for paying").length, 1);
  mock.restoreAll();
});

test("a trader saving their listing as the payment lands still ends up on the plan they paid for", async () => {
  openPayments();
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  world.member = { _id: "m1", loginEmail: STALL.email };
  good(await traders.getMyTrader());
  justBefore("Traders", (t) => t.pending, async () => {
    payLink("link-1");
    await runBusinessJobs();
    assert.equal(one("Traders").plan, "headliner");
  });
  good(await traders.saveMyListing({ ...STALL, about: "Now with peas." }));
  assert.equal(one("Traders").plan, "free", "the old copy won");
  await runBusinessJobs();
  assert.equal(one("Traders").plan, "headliner");
  assert.equal(one("Traders").pending.about, "Now with peas.");
});

test("a plan Jack takes off by hand after a refund stays off", async () => {
  openPayments();
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  payLink("link-1");
  await runBusinessJobs();
  one("Traders").plan = "free";
  await runBusinessJobs();
  assert.equal(one("Traders").plan, "free");
});

test("no reminder goes out if the bank transfer was marked while the job was running", async () => {
  openPayments();
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  later(3);
  const id = one("BusinessPayments")._id;
  world.afterLinkCheck = async () => {
    world.afterLinkCheck = null;
    good(await asJack(() => biz.markPaidByHand({ id })));
  };
  await runBusinessJobs();
  assert.equal(one("BusinessPayments").status, "paid");
  assert.equal(mailTo(STALL.email, "A reminder about").length, 0);
});

test("a very long email address is refused, never shortened to somebody else's", async () => {
  const long = `${"a".repeat(60)}@${"b".repeat(90)}.com.au`;
  bad(await enquire({ email: long }), /email address/);
  bad(await signUp({ email: long }), /contact email/);
});

test("if an email can't even be written down at first, Jack still sees it", async () => {
  mock.method(console, "error", () => {});
  good(await enquire());
  justBefore("BusinessEmails", () => true, async () => {
    throw new Error("Wix is busy");
  });
  assert.equal(good(await accept()).email, "failed");
  const waiting = good(await asJack(() => biz.getAdverts())).emails;
  assert.equal(waiting.length, 1);
  assert.equal(good(await asJack(() => biz.resendEmail({ id: waiting[0].id }))).email, "sent");
  mock.restoreAll();
});

/* ---------- the second review: ten more ways for two things to collide ---------- */

const quiet = () => mock.method(console, "error", () => {});
const payment = () => one("BusinessPayments");
const payRow = (type) => rows("BusinessPayments").find((p) => p.recordType === type);
const sendLinkNow = () => asJack(() => biz.sendPaymentLink({ id: payment()._id }));
const byHand = (more) => asJack(() => biz.markPaidByHand({ id: payment()._id, ...more }));
async function owing(plan) {
  openPayments();
  good(await signUp({ plan: plan || "headliner" }));
  good(await approve());
}
// runs something once, just after a table has been read, so whoever read it is holding an old copy
const justAfterRead = (name, fn) => {
  world.afterRead = async (table, found) => {
    if (table !== name || !found.length) return;
    world.afterRead = null;
    await fn();
  };
};

// 1. one live link, and no payment missed

test("a link that has run out is not marked over the new one made a moment ago", async () => {
  await owing();
  later(31);
  world.afterLinkCheck = async () => {
    world.afterLinkCheck = null;
    good(await sendLinkNow());
  };
  await runBusinessJobs();
  assert.deepEqual([payment().status, payment().linkId, payment().links], ["open", "link-2", 2]);
  assert.equal([...world.links.values()].filter((l) => l.status === "ACTIVE").length, 1);
});

test("a payment on an old link still counts, and the new link is switched off", async () => {
  await owing();
  later(31);
  good(await sendLinkNow());
  assert.deepEqual(payment().pastLinks, ["link-1"]);
  payLink("link-1");
  await runBusinessJobs();
  assert.equal(one("Traders").plan, "headliner");
  assert.equal(world.links.get("link-2").status, "INACTIVE");
  assert.equal(mailTo(JACK, "Paid").length, 1);
});

test("if both links are paid, Jack is told once that there are two payments", async () => {
  await owing();
  later(31);
  good(await sendLinkNow());
  payLink("link-2");
  await runBusinessJobs();
  payLink("link-1");
  await runBusinessJobs();
  await runBusinessJobs();
  assert.equal(mailTo(JACK, "Two payments").length, 1);
  assert.equal(payment().status, "paid");
});

test("the old link is switched off before a new one is made", async () => {
  await owing();
  payment().status = "failed";
  good(await sendLinkNow());
  assert.deepEqual([...world.links.values()].map((l) => l.status), ["INACTIVE", "ACTIVE"]);
});

test("if the old link can't be switched off, no second link is made", async () => {
  quiet();
  await owing();
  payment().status = "failed";
  world.switchOffFails = "Wix is down";
  bad(await sendLinkNow(), /old link could not be switched off/);
  assert.equal(world.links.size, 1);
  assert.equal(payment().linkId, "link-1");
  mock.restoreAll();
});

test("Jack can't mark it paid while a link is being made, so no link is left on behind his back", async () => {
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  openPayments();
  world.afterLinkMade = async () => {
    world.afterLinkMade = null;
    bad(await byHand(), /being made right now/);
  };
  good(await sendLinkNow());
  assert.equal(payment().status, "open");
  good(await byHand());
  assert.deepEqual([payment().status, world.links.get("link-1").status], ["paid", "INACTIVE"]);
});

test("a link asked for while Jack is marking it paid is not made", async () => {
  quiet();
  good(await signUp({ plan: "headliner" }));
  good(await approve());
  openPayments();
  justAfterRead("BusinessPayments", async () => {
    world.switchOffFails = "Wix is down";
    bad(await sendLinkNow(), /being made already/);
  });
  assert.equal(good(await byHand()).status, "paid");
  assert.equal(world.links.size, 0);
  mock.restoreAll();
});

test("an old payment that shows up while a new link is being made: it counts and the spare link is off", async () => {
  await owing();
  later(31);
  world.afterLinkMade = async () => {
    world.afterLinkMade = null;
    payLink("link-1");
    await runBusinessJobs();
  };
  await sendLinkNow();
  assert.deepEqual([payment().status, one("Traders").plan], ["paid", "headliner"]);
  assert.equal(world.links.get("link-2").status, "INACTIVE");
  assert.ok(payment().pastLinks.includes("link-2"), "the spare link is written down");
  assert.equal(mailTo(STALL.email, "Your payment link").length, 1);
});

test("one link that can't be checked doesn't hide a payment on another", async () => {
  quiet();
  await owing();
  for (let n = 0; n < 2; n++) {
    later(31);
    good(await sendLinkNow());
  }
  payLink("link-3");
  await runBusinessJobs();
  payLink("link-1");
  world.links.delete("link-2");
  await runBusinessJobs();
  assert.equal(mailTo(JACK, "Two payments").length, 1);
  mock.restoreAll();
});

test("a payment to check still reaches Jack if Wix stopped before the email", async () => {
  await owing();
  payLink("link-1", "1.00");
  await runBusinessJobs();
  assert.equal(payment().status, "check");
  world.tables.BusinessEmails = new Map();
  world.emails = [];
  world.emailKeys = new Map();
  await runBusinessJobs();
  await runBusinessJobs();
  assert.equal(mailTo(JACK, "Please check a payment").length, 1);
});

test("a payment that lands as Jack sends the link again is not undone", async () => {
  await owing();
  justAfterRead("Traders", async () => {
    payLink("link-1");
    await runBusinessJobs();
  });
  bad(await sendLinkNow(), /changed a moment ago/);
  assert.deepEqual([payment().status, one("Traders").plan], ["paid", "headliner"]);
  assert.equal(mailTo(STALL.email, "Your payment link").length, 1, "only the first one, from the approval");
});

// 2. marking paid by hand

for (const what of ["linkCheckFails", "switchOffFails"]) {
  test(`bank transfer, but the card link is stuck (${what}): nothing is marked until Jack says so`, async () => {
    quiet();
    await owing();
    world[what] = "Wix is down";
    const r = good(await byHand());
    assert.equal(r.stuck, true);
    assert.match(r.message, /nothing has been marked as paid/i);
    assert.match(r.message, /Wix dashboard/);
    assert.deepEqual([payment().status, one("Traders").plan], ["open", "free"]);
    const sure = good(await byHand({ anyway: true }));
    assert.deepEqual([sure.status, sure.linkLeftOn, one("Traders").plan], ["paid", true, "headliner"]);
    // the job keeps an eye on that link, and switches it off once it can
    world[what] = null;
    await runBusinessJobs();
    assert.equal(world.links.get("link-1").status, "INACTIVE");
    mock.restoreAll();
  });
}

test("marked paid anyway, then the card link is paid too: Jack is told", async () => {
  quiet();
  await owing();
  world.switchOffFails = "Wix is down";
  good(await byHand({ anyway: true }));
  payLink("link-1");
  await runBusinessJobs();
  assert.equal(mailTo(JACK, "Two payments").length, 1);
  mock.restoreAll();
});

// 3. nothing is saved from an old copy

// the first chance the job gives us: as it saves the booking, or as it writes down the email
const duringTheJob = (tables, fn) => {
  world.before = async (table) => {
    if (!tables.includes(table)) return;
    world.before = null;
    await fn();
  };
};

test("agreeing while the job is sending a reminder is not undone", async () => {
  good(await enquire());
  good(await accept());
  const link = privateLink();
  later(3);
  duringTheJob(["AdvertBookings", "BusinessEmails"], async () => good(await agree(link)));
  await runBusinessJobs();
  assert.deepEqual([stage(), one("AdvertBookings").agreedName], ["agreed", "Bea Example"]);
});

test("artwork sent while the job is sending a reminder is not undone", async () => {
  await paidBooking();
  const link = privateLink();
  const { url } = good(await biz.uploadArtwork({ ...link, dataUrl: JPG }));
  later(5);
  duringTheJob(["AdvertBookings", "BusinessEmails"], async () => good(await biz.sendArtwork({ ...link, images: [url], headline: "Rooms", description: "Made up.", link: "windsock.example" })));
  await runBusinessJobs();
  assert.equal(stage(), "artwork");
});

test("agreeing while a private link is being made for another email is not undone", async () => {
  good(await enquire());
  good(await accept());
  const link = privateLink();
  later(3);
  let reads = 0;
  // the job reads the list, then the booking, then (before this fix) the booking again to add the new link
  world.afterRead = async (table, found) => {
    if (table !== "AdvertBookings" || !found.length || ++reads < 3) return;
    world.afterRead = null;
    good(await agree(link));
  };
  await runBusinessJobs();
  world.afterRead = null;
  if (stage() === "accepted") good(await agree(link));
  assert.equal(stage(), "agreed");
  assert.equal(good(await biz.getBooking(link)).stage, "agreed", "the older link still works");
});

test("the season notice does not undo a pause", async () => {
  await owing();
  payLink("link-1");
  await runBusinessJobs();
  world.member = { _id: "m1", loginEmail: STALL.email };
  good(await traders.getMyTrader());
  goTo(Date.UTC(2027, 9, 1, 12));
  duringTheJob(["Traders", "BusinessEmails"], async () => good(await traders.setMyPause({ pause: true })));
  await runBusinessJobs();
  assert.deepEqual([one("Traders").status, mailTo(STALL.email, "ends on 31 October").length], ["paused", 1]);
});

const trader1 = () => one("Traders")._id;
for (const [what, act] of Object.entries({
  "saving their listing": () => traders.saveMyListing({ ...STALL, about: "Now with peas." }),
  "saving photos": () => traders.saveMyPhotos({ photos: ["wix:image://v1/a"], logo: "" }),
  "pausing": () => traders.setMyPause({ pause: true }),
  "having changes approved": () => asJack(() => traders.approveTrader({ id: trader1() }))
})) {
  test(`a plan paid for while a trader is ${what} is kept`, async () => {
    await owing();
    world.member = { _id: "m1", loginEmail: STALL.email };
    good(await traders.getMyTrader());
    justAfterRead("Traders", async () => {
      payLink("link-1");
      await runBusinessJobs();
    });
    good(await act());
    assert.equal(one("Traders").plan, "headliner");
  });
}

// Wix has no way to save "only if nothing changed", so a payment landing in the split second between the last read
// and the save can still be written over. The payment row is the proof, and the next hourly job puts the plan back.
for (const [what, act] of Object.entries({
  "marked as checked": () => traders.markChecked({ id: trader1() }),
  "paused by Jack": () => traders.setTraderStatus({ id: trader1(), status: "paused" }),
  "sent back": () => traders.sendBackTrader({ id: trader1(), note: "Dates please." })
})) {
  test(`a plan paid for in the very split second a trader is ${what} is put right by the next job`, async () => {
    await owing();
    justAfterRead("Traders", async () => {
      payLink("link-1");
      await runBusinessJobs();
    });
    good(await asJack(act));
    await runBusinessJobs();
    assert.equal(one("Traders").plan, "headliner");
  });
}

test("logging in for the first time does not undo a plan paid for at that moment", async () => {
  await owing();
  world.member = { _id: "m1", loginEmail: STALL.email };
  justAfterRead("Traders", async () => {
    payLink("link-1");
    await runBusinessJobs();
  });
  good(await traders.getMyTrader());
  assert.deepEqual([one("Traders").memberId, one("Traders").plan], ["m1", "headliner"]);
});

// 4. the free plan's three shows

test("a free trader with five shows is on their first three show pages only, the same three as the directory", async () => {
  good(await signUp({ shows: [["headcorn", "Sat 26 Jun"], ["duxford", "Sat 22 May"], ["riat", "Fri 16 Jul"], ["cosford", "Sun 13 Jun"], ["ayr", "Fri 3 Sep"]].map(([showId, dates]) => ({ showId, dates })) }));
  good(await approve());
  const inDirectory = good(await traders.getDirectory()).traders[0].shows.map((s) => s.showId);
  assert.deepEqual(inDirectory, ["duxford", "cosford", "headcorn"]);
  for (const id of ["headcorn", "duxford", "riat", "cosford", "ayr"]) assert.equal((await traders.getShowTraders(id)).traders.length, inDirectory.includes(id) ? 1 : 0, id);
  one("Traders").plan = "flypast";
  assert.equal((await traders.getShowTraders("ayr")).traders.length, 1, "no limit on a paid plan");
});

test("a free trader is still found when there are more than a thousand earlier shows", async () => {
  good(await signUp({ shows: [{ showId: "ayr", dates: "Fri 3 Sep" }] }));
  good(await approve());
  for (let n = 0; n < 1100; n++) world.tables.TraderShows.set(`s${n}`, { _id: `s${n}`, traderId: `x${n % 80}`, showId: n < 80 ? "ayr" : "duxford", title: "Made up", dates: "Sat 22 May", sortDate: new Date(Date.UTC(2027, 4, 22)), status: "booked" });
  for (let n = 0; n < 80; n++) world.tables.Traders.set(`x${n}`, { _id: `x${n}`, title: `Stall ${n}`, plan: "flypast", status: "live" });
  assert.ok((await traders.getShowTraders("ayr")).traders.some((t) => t.name === STALL.name));
});

// 5. founding places

test("approving several founding traders at the same moment never gives out a 26th place", async () => {
  world.tables.Traders = new Map(Array.from({ length: 22 }, (_, n) => [`f${n}`, { _id: `f${n}`, title: `Founder ${n}`, founding: true, plan: "flypast", status: "live", contactEmail: `f${n}@x.example` }]));
  for (let n = 0; n < 6; n++) good(await signUp({ plan: "founding", name: `New ${n}`, email: `new${n}@x.example` }));
  const ids = rows("Traders").filter((t) => t.status === "pending").map((t) => t._id);
  const answers = (await asJack(() => Promise.all(ids.map((id) => traders.approveTrader({ id }))))).map(good);
  assert.equal(answers.filter((a) => a.founding).length, 3);
  assert.equal(rows("Traders").filter((t) => t.founding).length, 25);
  assert.equal(rows("Traders").filter((t) => t.status === "live").length, 28);
});

test("pressing approve twice uses one founding place", async () => {
  for (let n = 0; n < 2; n++) good(await signUp({ plan: "founding", name: `New ${n}`, email: `new${n}@x.example` }));
  const [a, b] = rows("Traders").map((t) => t._id);
  await asJack(() => Promise.all([traders.approveTrader({ id: a }), traders.approveTrader({ id: a })]));
  good(await approve(b));
  assert.deepEqual(rows("BusinessMarkers").filter((m) => m.kind === "founding").map((m) => [m.number, m.recordId]).sort(), [[1, a], [2, b]]);
  assert.equal(mailTo("new0@x.example", "You are live").length, 1);
});

// 6. limits on emails from the forms

test("enquiries sent at the same moment can't get past the limit for one address", async () => {
  await Promise.all(Array.from({ length: 8 }, () => enquire()));
  assert.equal(mailTo(HOTEL.email, "").length, 3);
  later(1);
  good(await signUp({ email: HOTEL.email }));
  assert.equal(mailTo(HOTEL.email, "").length, 4, "a new day starts again");
});

test("enquiries sent at the same moment can't get past the daily limit", async () => {
  await Promise.all(Array.from({ length: 45 }, (_, n) => enquire({ email: `p${n}@x.example` })));
  assert.equal(world.emails.length, core.EMAIL_LIMITS.publicDay);
});

// 7. web addresses in names

test("a web address in the middle of a business name is left out of the emails to whoever was typed in", async () => {
  const name = "You have won, claim at prize.bad.example today";
  good(await enquire({ business: name, person: "Go to bad.example now" }));
  good(await signUp({ name, contactName: "Visit bad.example. Thanks" }));
  assert.equal(one("AdvertBookings").business, name, "still saved as typed");
  assert.equal(one("Traders").title, name);
  const toPublic = world.emails.filter((e) => e.to !== JACK);
  assert.equal(toPublic.length, 2);
  for (const m of toPublic) assert.doesNotMatch(m.text + m.subject + m.html, /bad\.example|You have won/);
});

test("a web address typed as the name on the agreement is not put in an email", async () => {
  good(await enquire());
  good(await accept());
  good(await agree({ name: "Go to bad.example now" }));
  assert.equal(one("AdvertBookings").agreedName, "Go to bad.example now");
  for (const m of world.emails.filter((e) => e.to !== JACK)) assert.doesNotMatch(m.text + m.html, /bad\.example/);
});

// 8. sending a failed email again

async function lostAnswer() {
  quiet();
  world.emailAnswerLost = true;
  good(await enquire());
  world.emailAnswerLost = false;
  assert.equal(mailTo(HOTEL.email, "").length, 1, "it did go, but nobody heard back");
  return good(await asJack(() => biz.getAdverts())).emails.find((e) => e.toEmail === HOTEL.email);
}

test("sending again within the hour can't send a second copy", async () => {
  const row = await lostAnswer();
  assert.ok(row.sameUntil > new Date());
  later(0.5 / 24);
  assert.equal(good(await asJack(() => biz.resendEmail({ id: row.id }))).email, "sent");
  assert.equal(mailTo(HOTEL.email, "").length, 1);
  mock.restoreAll();
});

test("if the time runs out between Jack's press and the send, the old key is still used", async () => {
  const row = await lostAnswer();
  goTo(START + core.SAME_KEY_MS - 1000);
  justAfterRead("AdvertBookings", async () => later(2 / 86400));
  assert.equal(good(await asJack(() => biz.resendEmail({ id: row.id }))).email, "sent");
  assert.equal(mailTo(HOTEL.email, "").length, 1);
  mock.restoreAll();
});

test("after the hour Jack has to agree to a possible second copy", async () => {
  const row = await lostAnswer();
  later(2 / 24);
  bad(await asJack(() => biz.resendEmail({ id: row.id })), /second copy/);
  assert.equal(mailTo(HOTEL.email, "").length, 1);
  assert.equal(good(await asJack(() => biz.resendEmail({ id: row.id, second: true }))).email, "sent");
  assert.equal(mailTo(HOTEL.email, "").length, 2);
  mock.restoreAll();
});

// 9. a listing saved without all its shows

const FIVE = [["duxford", "Sat 22 May"], ["cosford", "Sun 13 Jun"], ["headcorn", "Sat 26 Jun"]].map(([showId, dates]) => ({ showId, dates }));
const showTrouble = (times) => {
  let n = 0;
  world.before = async (table, item) => {
    if (table === "TraderShows" && item.showId === "cosford" && n++ < times) throw new Error("Wix is busy");
  };
};

test("one hiccup saving a show is tried again straight away", async () => {
  showTrouble(1);
  good(await signUp({ shows: FIVE }));
  assert.deepEqual(rows("TraderShows").map((s) => s.showId).sort(), ["cosford", "duxford", "headcorn"]);
  assert.equal(mailTo(JACK, "New trader").length, 1);
  assert.doesNotMatch(mailTo(JACK, "New trader")[0].text, /could not be saved/);
});

test("if a show still can't be saved, Jack is told which, and the next job finishes it", async () => {
  quiet();
  showTrouble(99);
  good(await signUp({ shows: FIVE }));
  assert.equal(rows("TraderShows").length, 2);
  assert.match(mailTo(JACK, "New trader")[0].text, /could not be saved yet[^]*RAF Air Show/);
  assert.equal(mailTo(STALL.email, "I have your listing").length, 1);
  world.before = null;
  await runBusinessJobs();
  await runBusinessJobs();
  assert.equal(rows("TraderShows").length, 3);
  assert.equal(mailTo(JACK, "New trader").length, 1);
  mock.restoreAll();
});

test("a show the trader has removed is not put back by the job", async () => {
  good(await signUp({ shows: FIVE }));
  world.member = { _id: "m1", loginEmail: STALL.email };
  good(await traders.removeMyShow({ id: rows("TraderShows")[0]._id }));
  await runBusinessJobs();
  assert.equal(rows("TraderShows").length, 2);
});

test("a show removed before the sign up was finished is not put back either", async () => {
  quiet();
  showTrouble(99);
  good(await signUp({ shows: FIVE }));
  world.before = null;
  world.member = { _id: "m1", loginEmail: STALL.email };
  good(await traders.removeMyShow({ id: rows("TraderShows").find((s) => s.showId === "duxford")._id }));
  await runBusinessJobs();
  assert.ok(!rows("TraderShows").some((s) => s.showId === "duxford"));
  // but the show that would not save the first time still goes in
  assert.ok(rows("TraderShows").some((s) => s.showId === "cosford"));
  mock.restoreAll();
});

test("the missing show is still named if Jack's alert fails and is sent again", async () => {
  quiet();
  showTrouble(99);
  world.emailFails = () => new Error("down");
  good(await signUp({ shows: FIVE }));
  world.emailFails = null;
  const alert = rows("BusinessEmails").find((e) => e.kind === "traderAlert");
  good(await asJack(() => biz.resendEmail({ id: alert._id })));
  assert.match(mailTo(JACK, "New trader")[0].text, /could not be saved yet[^]*RAF Air Show/);
  mock.restoreAll();
});

for (const [what, send, table, subject] of [["listing", signUp, "Traders", "New trader"], ["enquiry", enquire, "AdvertBookings", "New advert"]]) {
  test(`if Wix stops right after saving a ${what}, the next job still tells Jack`, async () => {
    good(await send());
    // as if it had stopped before any email was written down
    world.tables.BusinessEmails = new Map();
    world.tables.BusinessMarkers = new Map();
    world.emails = [];
    world.emailKeys = new Map();
    await runBusinessJobs();
    await runBusinessJobs();
    assert.equal(mailTo(JACK, subject).length, 1);
    assert.equal(rows(table).length, 1);
  });
}

// 10. the same form sent twice

const ID = "5b0f6c1e-8a44-4d0e-9d55-0c2f1a7e9b10";
for (const together of [false, true]) {
  test(`the same form sent twice ${together ? "at the same moment" : "after a slow reply"} is saved once, with the same answer`, async () => {
    const twice = async (send) => (together ? Promise.all([send(), send()]) : [await send(), await send()]);
    const a = (await twice(() => enquire({ submission: ID }))).map(good);
    assert.equal(one("AdvertBookings").reference, a[0].reference);
    assert.deepEqual(a[0], a[1]);
    const t = (await twice(() => signUp({ submission: ID, shows: FIVE }))).map(good);
    assert.deepEqual(t[0], t[1]);
    assert.equal(one("Traders").title, STALL.name);
    assert.equal(rows("TraderShows").length, 3);
    for (const who of [STALL.email, HOTEL.email]) assert.equal(mailTo(who, "").length, 1);
    assert.equal(mailTo(JACK, "New").length, 2);
  });
}

test("a retry gets the first answer even when the limits are full, and a new form is a new record", async () => {
  good(await enquire({ submission: ID }));
  for (let n = 0; n < 2; n++) good(await enquire({ submission: ID.replace(/0$/, String(n + 1)) }));
  bad(await enquire({ submission: ID.replace(/0$/, "9") }), /already have/);
  assert.equal(good(await enquire({ submission: ID })).sent, true);
  assert.equal(rows("AdvertBookings").length, 3);
});

test("two presses at once on somebody's last allowed form both get the same good answer", async () => {
  for (const n of [1, 2]) good(await enquire({ submission: ID.replace(/0$/, String(n)) }));
  for (const n of [1, 2]) good(await signUp({ submission: ID.replace(/0$/, String(n)) }));
  for (const [send, table] of [[enquire, "AdvertBookings"], [signUp, "Traders"]]) {
    let first;
    // the second press has looked for the first one and not found it, then the first one lands
    world.afterRead = async (name, found) => {
      if (name !== table || found.length) return;
      world.afterRead = null;
      first = good(await send({ submission: ID }));
    };
    assert.deepEqual(good(await send({ submission: ID })), first);
    assert.equal(rows(table).length, 3);
  }
});

test("somebody else's submission id shows them nothing", async () => {
  good(await enquire({ submission: ID }));
  const r = good(await enquire({ submission: ID, business: "Other Ltd", email: "other@x.example" }));
  assert.equal(r.business, "Other Ltd");
  assert.equal(rows("AdvertBookings").length, 2);
});

// Keep this one last: it looks at everything the tests above saved.
test("the set up guide lists every field that is saved, with the right type", () => {
  const guide = readFileSync(new URL("../BUSINESS-SIGNUP.md", import.meta.url), "utf8");
  for (const name of ["AdvertBookings", "BusinessPayments", "BusinessEmails", "BusinessMarkers"]) {
    const part = guide.slice(guide.indexOf(`**${name}**`)).split("\n\n")[1];
    const listed = {};
    for (const [, fields, type] of part.matchAll(/^\| (.+?) \| (.+?) \|$/gm)) if (fields !== "Fields") fields.split(", ").forEach((f) => (listed[f] = type));
    assert.deepEqual(listed, fieldsSeen[name], name);
  }
});

test("if they paid by card as well as by bank transfer, Jack is told they may have paid twice", async () => {
  await owing();
  payLink("link-1");
  bad(await byHand(), /paid twice/);
  assert.equal(one("Traders").plan, "headliner");
  assert.equal(payment().paidHow, "link");
  bad(await byHand(), /paid twice/, "and again if the hourly job had noticed the card payment first");
});
