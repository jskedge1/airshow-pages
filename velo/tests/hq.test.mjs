// Site Admin HQ (15 Dec 2026): velo/backend/hq.web.js with pretend Wix parts and made up people,
// plus checks that admin/hq.js, admin/hq-demo.js and velo/page-code/site-admin.js agree on every action.
// Run: node --test velo/tests/
import { beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { reset, world } from "./wix-stand-ins.mjs";

const hq = await import("backend/hq.web");
const repo = join(dirname(fileURLToPath(import.meta.url)), "../..");
const DAY = 864e5;

// the backend logs every refusal with console.error; the tests expect lots of them
beforeEach(() => {
  reset();
  mock.method(console, "error", () => {});
});

const put = (name, list) => {
  const t = (world.tables[name] = world.tables[name] || new Map());
  list.forEach((r) => {
    const when = r._createdDate || new Date();
    const row = Object.assign({ _id: `${name}-${t.size + 1}`, _createdDate: when, _updatedDate: when }, r);
    t.set(row._id, row);
  });
};
const rows = (name) => [...(world.tables[name] || new Map()).values()];
const good = (r) => {
  assert.equal(r.ok, true, r.error);
  return r.data;
};
const bad = (r, text) => {
  assert.equal(r.ok, false, "it should have been refused");
  assert.match(r.error, text);
};
const daysAgo = (n) => new Date(Date.now() - n * DAY);
const asAdmin = () => {
  world.member = { _id: "jack", loginEmail: "site.admin@example.com", firstName: "Jack", lastName: "Example" };
  world.admin = true;
};
const asMember = (id = "m1") => {
  world.member = { _id: id, loginEmail: `${id}@example.com`, firstName: "Pat" };
  world.admin = false;
};

/* ---------- who can open it ---------- */

test("the home check says who is looking, and tells a non admin nothing else", async () => {
  assert.deepEqual(good(await hq.getAdminHome()), { loggedIn: false, admin: false });
  asMember();
  put("Members/PrivateMembersData", [{ _id: "m1", loginEmail: "m1@example.com" }]);
  assert.deepEqual(good(await hq.getAdminHome()), { loggedIn: true, admin: false });
  asAdmin();
  const h = good(await hq.getAdminHome());
  assert.equal(h.admin, true);
  assert.equal(h.first, "Jack");
});

test("every other HQ read and action refuses anyone who is not the admin, and changes nothing", async () => {
  put("ProgrammeUploads", [{ _id: "u1", status: "Held", title: "Running order" }]);
  put("ForumProfiles", [{ _id: "fp1", memberId: "m2", title: "Sam" }]);
  const before = JSON.stringify(world.tables);
  const calls = Object.keys(hq).filter((k) => k !== "getAdminHome");
  assert.equal(calls.length, 16);
  for (const name of calls) {
    world.member = null;
    bad(await hq[name]({ id: "u1", a: "live", memberId: "m2", blocked: true, audience: "all", heading: "Hi", kind: "thread" }), /Please log in first/);
    asMember();
    bad(await hq[name]({ id: "u1", a: "live", memberId: "m2", blocked: true, audience: "all", heading: "Hi", kind: "thread" }), /site admin only/);
  }
  assert.equal(JSON.stringify(world.tables), before);
});

test("the admin log in email comes from the Wix secret, and is not written in any HQ file", async () => {
  for (const f of ["velo/backend/hq.web.js", "admin/hq.html", "admin/hq.js", "velo/page-code/site-admin.js"]) {
    const src = readFileSync(join(repo, f), "utf8");
    assert.doesNotMatch(src, /(?<![\w.+-])[\w.+-]+@(?!example\.com)[\w-]+\.[\w.]+/, `${f} has an email address in it`);
  }
  world.member = { _id: "j2", loginEmail: "Jack.Admin@Example.com" };
  world.admin = false;
  assert.equal(good(await hq.getAdminHome()).admin, false, "no secret, no role: not admin");
  world.secrets.adminLoginEmail = " jack.admin@example.com ";
  assert.equal(good(await hq.getAdminHome()).admin, true, "the secret matches, whatever the capitals");
  world.member = { _id: "j3", loginEmail: "" };
  assert.equal(good(await hq.getAdminHome()).admin, false, "an empty email never matches");
});

/* ---------- home ---------- */

test("home counts everything that needs me, and the sign ups", async () => {
  asAdmin();
  put("Members/PrivateMembersData", [{ _createdDate: daysAgo(0) }, { _createdDate: daysAgo(10) }, { _createdDate: daysAgo(90) }]);
  put("ForumThreads", [{ reportCount: 2 }, { reportCount: 1, hidden: true }, { reportCount: 0 }]);
  put("ForumPhotos", [{ reportCount: 1 }]);
  put("ForumComments", [{ reportCount: 0 }]);
  put("ForumGroups", [{ status: "suggested" }, { status: "active" }]);
  put("ForumProfiles", [{ memberId: "a" }, { memberId: "b" }]);
  put("TeamVolunteers", [{ status: "waiting" }, { status: "active" }, { status: "none" }]);
  put("TeamWork", [{ status: "sent" }, { status: "live" }]);
  put("Traders", [{ status: "pending" }, { status: "live", pending: { about: "New words" } }, { status: "live", pending: {} }]);
  put("AdvertBookings", [{ stage: "new" }, { stage: "artwork" }, { stage: "paid" }]);
  put("BusinessEmails", [{ status: "failed" }, { status: "held" }, { status: "sent" }]);
  put("ProgrammeUploads", [{ status: "Held" }, { status: "Reported" }, { status: "Live" }]);
  put("ContactMessages", [{ email: "a@example.com" }, { email: "b@example.com", repliedOn: new Date() }, { email: "" }]);
  put("contactForm", [{ email: "old@example.com", _createdDate: daysAgo(80) }, { email: "c@example.com" }]);
  const h = good(await hq.getAdminHome());
  assert.deepEqual(h.attention, {
    forumReports: 2, groupsWaiting: 1, volunteerSignups: 1, volunteerWork: 1, traderApplications: 1, traderChanges: 1,
    advertBookings: 2, contactUnanswered: 2, emailsFailed: 2, uploadsWaiting: 2
  });
  assert.deepEqual(h.signups, { members: 3, week: 1, month: 2, profiles: 2, volunteers: 2, traders: 2, adverts: 3, tripGroups: 0 });
});

/* ---------- members ---------- */

test("members show which parts of the site each one uses", async () => {
  asAdmin();
  put("Members/PrivateMembersData", [
    { _id: "m1", firstName: "Amy", lastName: "Hart", loginEmail: "Amy.Hart@example.com", _createdDate: daysAgo(1) },
    { _id: "m2", firstName: "Ben", loginEmail: "ben@example.com", _createdDate: daysAgo(3) },
    { _id: "m3", nickname: "cara", loginEmail: "cara@example.com", _createdDate: daysAgo(20) },
    { _id: "m4", firstName: "Dev", loginEmail: "dev@example.com", _createdDate: daysAgo(40) },
    { _id: "m5", firstName: "Eve", loginEmail: "eve@example.com", _createdDate: daysAgo(60) }
  ]);
  put("MemberTrips", [{ memberId: "m1" }]);
  put("MemberMustSee", [{ memberId: "m1" }]);
  put("ForumProfiles", [{ memberId: "m2" }]);
  put("ForumThreads", [{ authorId: "m2" }]);
  put("TeamVolunteers", [{ memberId: "m3", status: "active" }, { memberId: "m4", status: "none" }]);
  put("Traders", [{ memberId: "m5", status: "sentBack" }]);
  put("AdvertBookings", [{ contactEmail: "amy.hart@example.com" }]);
  put("TripGroups", [{ members: [{ memberId: "m3" }] }]);
  put("contactForm", [{ email: "DEV@example.com" }]);
  const m = good(await hq.getMembersAdmin());
  assert.equal(m.total, 5);
  assert.equal(m.weeks.length, 8);
  assert.deepEqual(m.list.map((x) => x.id), ["m1", "m2", "m3", "m4", "m5"], "newest first");
  const uses = Object.fromEntries(m.list.map((x) => [x.id, x.uses]));
  assert.deepEqual(uses, { m1: ["hub", "adverts"], m2: ["forum", "posters"], m3: ["volunteers", "tripGroups"], m4: ["contact"], m5: [] });
  assert.equal(m.none, 1);
  assert.equal(m.list[0].name, "Amy Hart");
  assert.equal(m.list[2].name, "cara");
  assert.equal(m.areas.find((a) => a.key === "hub").members, 1);
  assert.equal(m.areas.find((a) => a.key === "traders").members, 0, "a trader who was sent back is not counted");
});

/* ---------- notices ---------- */

test("a group notice checks the count first, then goes to that group only, and is logged", async () => {
  asAdmin();
  put("MemberTrips", [{ memberId: "m1" }, { memberId: "m1" }]);
  put("MemberHangar", [{ memberId: "m2" }]);
  put("ForumProfiles", [{ memberId: "m3" }, { memberId: "m4", blocked: true }]);
  const check = good(await hq.sendGroupNotice({ audience: "hub", check: true }));
  assert.deepEqual(check, { audience: "hub", count: 2 });
  assert.equal(rows("MemberUpdates").length, 0, "checking sends nothing");
  const sent = good(await hq.sendGroupNotice({ audience: "hub", heading: "Cosford tickets", body: "On sale now", link: "/cosford" }));
  assert.equal(sent.sent, 2);
  const notes = rows("MemberUpdates");
  assert.deepEqual(notes.map((n) => n.memberId).sort(), ["m1", "m2"]);
  notes.forEach((n) => {
    assert.equal(n.kind, "site");
    assert.equal(n.read, false);
    assert.equal(n.link, "/cosford");
  });
  assert.match(rows("AdminLog")[0].title, /Notice sent to 2 Airshow Hub users: Cosford tickets/);
  assert.equal(rows("AdminLog")[0].source, "Site admin HQ");
  assert.equal(good(await hq.sendGroupNotice({ audience: "forum", check: true })).count, 1, "blocked members are left out");
});

test("a notice refuses a missing heading, a bad link, an unknown group or an empty group", async () => {
  asAdmin();
  put("Members/PrivateMembersData", [{ _id: "m1" }]);
  bad(await hq.sendGroupNotice({ audience: "everyone", heading: "Hi" }), /Pick who the notice is for/);
  bad(await hq.sendGroupNotice({ audience: "all", heading: "  " }), /Give the notice a heading/);
  bad(await hq.sendGroupNotice({ audience: "all", heading: "Hi", link: "javascript:alert(1)" }), /must start with https/);
  bad(await hq.sendGroupNotice({ audience: "all", heading: "Hi", link: "http://example.com" }), /must start with https/);
  bad(await hq.sendGroupNotice({ audience: "traders", heading: "Hi" }), /Nobody is in that group yet/);
  assert.equal(rows("MemberUpdates").length, 0);
});

test("a notice to every member reaches past the first thousand, in batches", async () => {
  asAdmin();
  put("Members/PrivateMembersData", Array.from({ length: 1203 }, (_, i) => ({ _id: `m${i}` })));
  assert.equal(good(await hq.sendGroupNotice({ audience: "all", heading: "Season dates" })).sent, 1203);
  assert.equal(new Set(rows("MemberUpdates").map((n) => n.memberId)).size, 1203);
});

/* ---------- inbox and emails ---------- */

test("the inbox joins both contact boxes, newest first, and counts what waits", async () => {
  asAdmin();
  put("ContactMessages", [{ _id: "c1", name: "Ruth", email: "ruth@example.com", message: "Parking?", _createdDate: daysAgo(2) }]);
  put("contactForm", [
    { _id: "f1", firstName: "Kev", lastName: "B", email: "kev@example.com", subject: "Adverts", body: "Price?", _createdDate: daysAgo(1) },
    { _id: "f2", name: "No email", message: "Map broken", _createdDate: daysAgo(3) },
    { _id: "f3", name: "Jo", email: "jo@example.com", repliedOn: new Date(), _createdDate: daysAgo(4) }
  ]);
  const r = good(await hq.getInbox());
  assert.deepEqual(r.list.map((m) => [m.id, m.box]), [["f1", "contactForm"], ["c1", "contact"], ["f2", "contactForm"], ["f3", "contactForm"]]);
  assert.equal(r.list[0].name, "Kev B");
  assert.equal(r.list[0].topic, "Adverts");
  assert.equal(r.list[0].message, "Price?");
  assert.equal(r.waiting, 2, "replied and no email are not waiting");
});

test("the email log marks a send that never finished, and hides addresses of emails to me", async () => {
  asAdmin();
  put("BusinessEmails", [
    { _id: "e1", title: "Stuck", status: "sending", toEmail: "a@example.com", _createdDate: new Date(Date.now() - 20 * 6e4) },
    { _id: "e2", title: "Going now", status: "sending", toEmail: "b@example.com", _createdDate: new Date(Date.now() - 2 * 6e4) },
    { _id: "e3", title: "Alert", status: "sent", toJack: true, toEmail: "private@example.com" },
    { _id: "e4", title: "Broke", status: "failed", error: "No answer", toEmail: "c@example.com" }
  ]);
  const r = good(await hq.getEmailLog());
  const by = Object.fromEntries(r.list.map((e) => [e.id, e]));
  assert.equal(by.e1.status, "stuck");
  assert.equal(by.e1.canRetry, true);
  assert.match(by.e1.error, /did not finish/);
  assert.equal(by.e2.status, "sending");
  assert.equal(by.e2.canRetry, false);
  assert.equal(by.e3.toEmail, "", "my own address is not shown");
  assert.equal(by.e4.canRetry, true);
  assert.deepEqual(r.counts, { sentMonth: 1, failed: 1, held: 0, sending: 2 });
});

/* ---------- forum ---------- */

test("forum lists count only what is showing, and bring hidden items back", async () => {
  asAdmin();
  put("ForumThreads", [{ _id: "t1", title: "Hidden one", hidden: true, hiddenBy: "Admin" }, { _id: "t2", title: "Showing", reportCount: 1 }]);
  put("ForumPhotos", [{ _id: "p1", title: "Spitfire", image: "wix:image://v1/abc.jpg/abc.jpg#originWidth=10" }]);
  put("ForumProfiles", [{ memberId: "m1", title: "Amy", blocked: true }, { memberId: "m2", title: "Ben" }]);
  const f = good(await hq.getForumAdmin());
  assert.equal(f.counts.threads, 1);
  assert.equal(f.counts.blocked, 1);
  assert.equal(f.photos[0].url, "https://static.wixstatic.com/media/abc.jpg");
  bad(await hq.restoreForumItem({ kind: "page", id: "t1" }), /Pick a post, photo or comment/);
  bad(await hq.restoreForumItem({ kind: "thread", id: "nope" }), /That item has gone/);
  assert.equal(good(await hq.restoreForumItem({ kind: "thread", id: "t1" })).hidden, false);
  assert.equal(world.tables.ForumThreads.get("t1").hidden, false);
  assert.match(rows("AdminLog").at(-1).title, /Forum thread shown again: Hidden one/);
});

test("a forum ban sets blocked on their profile, and I can't block myself", async () => {
  asAdmin();
  put("ForumProfiles", [{ _id: "fp1", memberId: "m2", title: "Ben" }, { _id: "fp2", memberId: "jack", title: "Jack" }]);
  assert.deepEqual(good(await hq.setForumBlocked({ memberId: "m2", blocked: true })), { memberId: "m2", blocked: true });
  assert.equal(world.tables.ForumProfiles.get("fp1").blocked, true);
  assert.equal(good(await hq.setForumBlocked({ memberId: "m2", blocked: false })).blocked, false);
  assert.equal(good(await hq.setForumBlocked({ memberId: "m2", blocked: "yes" })).blocked, false, "only true blocks");
  bad(await hq.setForumBlocked({ memberId: "jack", blocked: true }), /can't block your own account/);
  bad(await hq.setForumBlocked({ memberId: "m9", blocked: true }), /no forum profile yet/);
  bad(await hq.setForumBlocked({}), /Pick a member/);
});

/* ---------- Airshow Hub ---------- */

test("held and flagged programme photos wait for me, and put live or remove sets their status", async () => {
  asAdmin();
  put("ProgrammeUploads", [
    { _id: "u1", status: "Held", title: "Page 2", photo: "wix:image://v1/run.jpg/run.jpg" },
    { _id: "u2", status: "Reported", title: "Board", reports: 2 },
    { _id: "u3", status: "Live", title: "Already live" }
  ]);
  const h = good(await hq.getHubAdmin());
  assert.deepEqual(h.uploads.map((u) => u.id).sort(), ["u1", "u2"]);
  assert.equal(h.uploads.find((u) => u.id === "u1").url, "https://static.wixstatic.com/media/run.jpg");
  assert.equal(h.counts.uploadsWaiting, 2);
  bad(await hq.decideUpload({ id: "u1", a: "publish" }), /Pick put live or remove/);
  bad(await hq.decideUpload({ id: "gone", a: "live" }), /That photo has gone/);
  assert.equal(good(await hq.decideUpload({ id: "u1", a: "live" })).status, "Live");
  assert.equal(good(await hq.decideUpload({ id: "u2", a: "remove" })).status, "Removed");
  assert.equal(world.tables.ProgrammeUploads.get("u2").status, "Removed");
  assert.equal(rows("AdminLog").length, 2);
});

/* ---------- the screen, the example data and the page code agree ---------- */

const read = (f) => readFileSync(join(repo, f), "utf8");

function loadDemo() {
  const store = new Map();
  const win = { sessionStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) } };
  win.window = win;
  vm.runInNewContext(read("admin/hq-demo.js"), win);
  return win.HQDEMO;
}

function hqActions() {
  const src = read("admin/hq.js");
  const names = new Set();
  for (const m of src.matchAll(/(?<![.\w])call\('(\w+)'/g)) names.add(m[1]);
  for (const m of src.matchAll(/\bact\(\w+,'(\w+)'/g)) names.add(m[1]);
  return names;
}

test("every action the HQ screen asks for is on the site-admin list and in the example data", async () => {
  const names = hqActions();
  assert.ok(names.size >= 40, `found only ${names.size} actions`);
  const page = read("velo/page-code/site-admin.js");
  const block = page.slice(page.indexOf("const HQ = {"), page.indexOf("};", page.indexOf("const HQ = {")));
  const allowed = new Set([...block.matchAll(/^\s+(\w+):/gm)].map((m) => m[1]));
  const demo = loadDemo();
  for (const n of names) {
    assert.ok(allowed.has(n), `site-admin.js does not pass on "${n}"`);
    const answer = await demo.answer(n, {}).then(() => "ok", (e) => e.message);
    assert.notEqual(answer, "Unknown request.", `hq-demo.js does not answer "${n}"`);
  }
  for (const n of allowed) assert.ok(names.has(n) || n === "login", `site-admin.js passes on "${n}", which the HQ never asks for`);
  assert.equal(await demo.answer("wipeEverything", {}).then(() => "ok", (e) => e.message), "Unknown request.");
});

test("the example data has made up people only", () => {
  const src = read("admin/hq-demo.js");
  const emails = [...src.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)].map((m) => m[0]);
  emails.forEach((e) => assert.match(e, /@example\.com$/));
  assert.doesNotMatch(src, /skedge/i);
});

test("the HQ escapes member text and only shows web pictures and links", () => {
  const win = { document: { referrer: "", getElementById: () => null }, location: {} };
  win.window = win;
  win.parent = win;
  vm.runInNewContext(read("admin/hq.js"), win);
  const { esc, safeUrl, wixImage } = win.HQ;
  assert.equal(win.HQ.LIVE, false, "a page on its own is the preview");
  assert.equal(esc(`<img src=x onerror="alert('1')">`), "&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt;");
  assert.equal(esc(null), "");
  assert.equal(safeUrl("javascript:alert(1)"), "");
  assert.equal(safeUrl('https://example.com/a" onerror="x'), "");
  assert.equal(safeUrl("data:image/png;base64,AAAA"), "");
  assert.equal(safeUrl("https://static.wixstatic.com/media/a.jpg"), "https://static.wixstatic.com/media/a.jpg");
  assert.equal(safeUrl("../forum-img/spitfire.webp"), "../forum-img/spitfire.webp");
  assert.equal(wixImage("wix:image://v1/abc.jpg/abc.jpg#originWidth=1"), "https://static.wixstatic.com/media/abc.jpg");
});

test("the HQ page loads its scripts in the order the Volunteers tab needs", () => {
  const html = read("admin/hq.html");
  const order = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1].split("?")[0]);
  assert.deepEqual(order, ["../team-demo.js", "../team-api.js", "hq-demo.js", "hq-more.js", "hq.js", "../team-more.js", "../team-admin.js"]);
  for (const id of ["locked", "lockMsg", "lockBtn", "adminView", "suList", "queue", "vols", "reqForm", "noteForm", "liveList", "log", "toast", "resetDemo"]) {
    assert.match(html, new RegExp(`id="${id}"`), `team-admin.js needs #${id}`);
  }
  assert.match(html, /<!-- mobile-fit -->\s*<\/body>/);
});

/* ---------- private messages and reported chats ---------- */

test("a message to one member lands in their chat with me, the way the site's own messaging stores it", async () => {
  asAdmin();
  const pat = "a1b2c3d4-0000-4000-8000-000000000001";
  put("Members/PrivateMembersData", [{ _id: pat, firstName: "Pat", lastName: "Example" }]);
  put("MemberCare", [{ memberId: pat, age: "adult" }]);
  bad(await hq.sendMemberMessage({ memberId: pat, body: "" }), /Write the message first/);
  bad(await hq.sendMemberMessage({ memberId: "not-a-member", body: "Hello" }), /Pick who the message goes to/);
  bad(await hq.sendMemberMessage({ memberId: "a1b2c3d4-0000-4000-8000-000000000999", body: "Hello" }), /could not find that member/);
  good(await hq.sendMemberMessage({ memberId: pat, body: "Hello Pat, thanks for helping at Duxford." }));
  const key = ["jack", pat].sort().join("|");
  let chats = rows("MemberChats");
  assert.equal(chats.length, 1);
  assert.equal(chats[0].chatKey, key);
  assert.deepEqual(chats[0].memberIds, ["jack", pat].sort());
  assert.deepEqual(chats[0].unreadFor, [pat]);
  assert.equal(chats[0].lastFrom, "jack");
  assert.equal(chats[0].reported, false);
  assert.match(chats[0].title, /^(Jack Example and Pat Example|Pat Example and Jack Example)$/);
  const msgs = rows("MemberMessages");
  assert.equal(msgs.length, 1);
  assert.equal(msgs[0].title, "Jack Example to Pat Example");
  assert.equal(msgs[0].chatKey, key);
  assert.equal(msgs[0].toId, pat);
  assert.equal(msgs[0].read, false);
  // a second message reuses the same chat and shows it again if Pat had hidden it
  chats[0].hiddenFor = [pat];
  good(await hq.sendMemberMessage({ memberId: pat, body: "One more thing." }));
  chats = rows("MemberChats");
  assert.equal(chats.length, 1);
  assert.deepEqual(chats[0].hiddenFor, []);
  assert.equal(chats[0].lastBody, "One more thing.");
  assert.equal(rows("MemberMessages").length, 2);
});

test("reported chats list both people and the last messages, and Dealt with clears the report", async () => {
  asAdmin();
  const a = "a1b2c3d4-0000-4000-8000-00000000000a";
  const b = "a1b2c3d4-0000-4000-8000-00000000000b";
  put("Members/PrivateMembersData", [{ _id: a, firstName: "Isla" }, { _id: b, firstName: "Danny" }]);
  put("MemberChats", [
    { _id: "c1", chatKey: a + "|" + b, memberIds: [a, b], reported: true, title: "Isla and Danny" },
    { _id: "c2", chatKey: "x|y", memberIds: ["x", "y"], reported: false, title: "Quiet chat" }
  ]);
  put("MemberMessages", [
    { chatKey: a + "|" + b, fromId: a, toId: b, body: "Are you going to Cosford?" },
    { chatKey: a + "|" + b, fromId: b, toId: a, body: "<b>Yes</b>" }
  ]);
  const list = good(await hq.getReportedChats());
  assert.equal(list.length, 1);
  assert.deepEqual(list[0].people.map((p) => p.name).sort(), ["Danny", "Isla"]);
  assert.equal(list[0].messages.length, 2);
  good(await hq.clearChatReported({ chatId: "c1" }));
  assert.equal(good(await hq.getReportedChats()).length, 0);
});

/* ---------- two way chat, 18 and over only (22 Dec 2026) ---------- */

const PAT = "a1b2c3d4-0000-4000-8000-000000000001";
const KIM = "a1b2c3d4-0000-4000-8000-000000000002";
const people = () => put("Members/PrivateMembersData", [{ _id: PAT, firstName: "Pat", lastName: "Example", loginEmail: "pat@example.com" }, { _id: KIM, firstName: "Kim", loginEmail: "kim@example.com" }]);
const keyFor = (id) => ["jack", id].sort().join("|");

test("nobody gets a private chat until they are marked 18 or over, and under 18s never do", async () => {
  asAdmin();
  people();
  bad(await hq.sendMemberMessage({ memberId: PAT, body: "Hello Pat" }), /18 and over/);
  good(await hq.setMemberAge({ memberId: PAT, age: "young" }));
  bad(await hq.sendMemberMessage({ memberId: PAT, body: "Hello Pat" }), /under 18/);
  assert.equal(rows("MemberMessages").length, 0);
  assert.equal(rows("MemberChats").length, 0);
  good(await hq.setMemberAge({ memberId: PAT, age: "adult" }));
  assert.equal(rows("MemberCare").length, 1, "changing the mark does not add a second row");
  const sent = good(await hq.sendMemberMessage({ memberId: PAT, body: "Hello Pat" }));
  assert.equal(sent.message.body, "Hello Pat");
  good(await hq.setMemberAge({ memberId: PAT, age: "" }));
  bad(await hq.sendMemberMessage({ memberId: PAT, body: "Hello again" }), /18 and over/);
  for (const age of ["18", null, undefined, true]) bad(await hq.setMemberAge({ memberId: PAT, age }), /Pick 18 or over/);
  bad(await hq.setMemberAge({ memberId: "nope", age: "adult" }), /Pick a member/);
});

test("if the age cannot be read, or two marks disagree, the message is refused", async () => {
  asAdmin();
  people();
  put("MemberCare", [{ memberId: PAT, age: "young" }, { memberId: PAT, age: "adult" }, { memberId: KIM, age: "adult" }]);
  bad(await hq.sendMemberMessage({ memberId: PAT, body: "Hello Pat" }), /under 18/);
  world.afterRead = (name) => { if (name === "MemberCare") throw new Error("down"); };
  bad(await hq.sendMemberMessage({ memberId: KIM, body: "Hello Kim" }), /18 and over/);
  assert.equal(rows("MemberMessages").length, 0);
});

test("the age question is the one message that can go to anyone, in fixed words, and not twice in a row", async () => {
  asAdmin();
  people();
  good(await hq.sendMemberMessage({ memberId: PAT, ask: true, body: "my own words" }));
  const [m] = rows("MemberMessages");
  assert.match(m.body, /Are you 18 or over/);
  assert.doesNotMatch(m.body, /my own words/);
  bad(await hq.sendMemberMessage({ memberId: PAT, ask: true }), /already asked/);
  bad(await hq.sendMemberMessage({ memberId: PAT, ask: "yes", body: "Hello" }), /18 and over/);
});

test("my chat list shows only my own chats, newest first, and never a chat between two members", async () => {
  asAdmin();
  people();
  put("MemberCare", [{ memberId: KIM, age: "young" }]);
  put("MemberChats", [
    { _id: "c1", chatKey: keyFor(PAT), memberIds: ["jack", PAT].sort(), unreadFor: ["jack"], lastBody: "See you there", lastFrom: PAT, lastAt: daysAgo(2) },
    { _id: "c2", chatKey: keyFor(KIM), memberIds: ["jack", KIM].sort(), unreadFor: [KIM], lastBody: "Thanks", lastFrom: "jack", lastAt: daysAgo(1) },
    { _id: "c3", chatKey: [PAT, KIM].join("|"), memberIds: [PAT, KIM], unreadFor: [KIM], lastBody: "SECRET", lastFrom: PAT, lastAt: daysAgo(0) },
    { _id: "c4", chatKey: keyFor("x"), memberIds: ["jack", "x"], hiddenFor: ["jack"], lastBody: "Hidden", lastFrom: "x", lastAt: daysAgo(0) }
  ]);
  const r = good(await hq.getMyChats());
  assert.deepEqual(r.chats.map((c) => [c.name, c.unread, c.lastMine, c.age]), [["Kim", false, true, "young"], ["Pat Example", true, false, ""]]);
  assert.doesNotMatch(JSON.stringify(r), /SECRET|Hidden/);
});

test("opening a chat shows both sides in order, marks it read, and pages back through older messages", async () => {
  asAdmin();
  people();
  put("MemberChats", [{ _id: "c1", chatKey: keyFor(PAT), memberIds: ["jack", PAT].sort(), unreadFor: ["jack", PAT] }]);
  put("MemberMessages", Array.from({ length: 45 }, (_, i) => ({ chatKey: keyFor(PAT), fromId: i % 2 ? "jack" : PAT, toId: i % 2 ? PAT : "jack", body: "m" + i, read: false, _createdDate: new Date(Date.now() - (45 - i) * 60000) })));
  put("MemberMessages", [{ chatKey: [PAT, KIM].join("|"), fromId: PAT, toId: KIM, body: "SECRET" }]);
  const a = good(await hq.getMyChat({ memberId: PAT }));
  assert.equal(a.name, "Pat Example");
  assert.equal(a.messages.length, 40);
  assert.equal(a.more, true);
  assert.equal(a.messages[39].body, "m44");
  assert.equal(a.messages[39].mine, false);
  assert.deepEqual(rows("MemberChats")[0].unreadFor, [PAT], "only my own unread mark goes");
  assert.equal(rows("MemberMessages").filter((m) => m.read && m.toId !== "jack").length, 0);
  const b = good(await hq.getMyChat({ memberId: PAT, before: a.messages[0].at }));
  assert.deepEqual(b.messages.map((m) => m.body), ["m0", "m1", "m2", "m3", "m4"]);
  assert.equal(b.more, false);
  assert.doesNotMatch(JSON.stringify([a, b]), /SECRET/);
  bad(await hq.getMyChat({ memberId: "jack" }), /Pick who/);
});

test("marking someone under 18 blocks them in the forum, pauses volunteering and keeps chat shut", async () => {
  asAdmin();
  people();
  put("ForumProfiles", [{ _id: "fp", memberId: PAT, title: "Pat", blocked: false }]);
  put("TeamVolunteers", [{ _id: "v1", memberId: PAT, name: "Pat", status: "active" }]);
  good(await hq.setMemberAge({ memberId: PAT, age: "young" }));
  assert.equal(rows("ForumProfiles")[0].blocked, true);
  assert.equal(rows("TeamVolunteers")[0].status, "paused");
  bad(await hq.setVolunteerSafely({ id: PAT, a: "on" }), /18 or over/);
  bad(await hq.sendMemberMessage({ memberId: PAT, body: "Hello" }), /under 18/);
});

test("a volunteer is only switched on once marked 18 or over", async () => {
  asAdmin();
  people();
  put("TeamVolunteers", [{ _id: "v1", memberId: PAT, name: "Pat", status: "waiting", joined: new Date() }]);
  bad(await hq.setVolunteerSafely({ id: PAT, a: "on" }), /mark their age first/);
  assert.equal(rows("TeamVolunteers")[0].status, "waiting");
  good(await hq.setMemberAge({ memberId: PAT, age: "adult" }));
  good(await hq.setVolunteerSafely({ id: PAT, a: "on" }));
  assert.equal(rows("TeamVolunteers")[0].status, "active");
});

test("the admin link only passes on admin work, and only between the site and the admin box", async () => {
  const src = await (await import("node:fs/promises")).readFile(new URL("../../app/admin-bridge.js", import.meta.url), "utf8");
  const may = [...src.matchAll(/may:'([^']+)'/g)].flatMap((m) => m[1].split(" "));
  assert.ok(may.length > 25);
  ["deleteOwnPost", "logout", "login", "saveMyProfile", "blockMember", "publish", "unpublish"].forEach((a) => assert.ok(!may.includes(a), a));
  assert.ok(src.includes("e.origin===BOX&&") && src.includes("window.top!==window"));
  assert.ok(!/postMessage\([^;]*['"]\*['"]\)/.test(src), "never posts to any address");
  const far = await (await import("node:fs/promises")).readFile(new URL("../../admin/bridge.html", import.meta.url), "utf8");
  assert.ok(far.includes("e.source===top&&e.origin===SITE") && !/['"]\*['"]/.test(far));
});
