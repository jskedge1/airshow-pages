// Ages and parent checks for under 18s: velo/backend/care-core.js through the web methods the pages use.
// Run: node --test velo/tests/
import { beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { reset, world } from "./wix-stand-ins.mjs";

const care = await import("backend/care.web");
const core = await import("backend/care-core");
const hq = await import("backend/hq.web");

const KIM = "a1b2c3d4-0000-4000-8000-000000000001";
const PAT = "a1b2c3d4-0000-4000-8000-000000000002";
const DAY = 864e5;
const people = { [KIM]: { _id: KIM, firstName: "Kim", lastName: "Surname", loginEmail: "kim@example.com" }, [PAT]: { _id: PAT, firstName: "Pat", loginEmail: "pat@example.com" } };

beforeEach(() => {
  reset();
  mock.method(console, "error", () => {});
  world.tables["Members/PrivateMembersData"] = new Map(Object.entries(structuredClone(people)));
});
const as = (id) => { world.member = id ? structuredClone(people[id]) : null; world.admin = false; };
const asJack = () => { world.member = { _id: "jack", firstName: "Jack" }; world.admin = true; };
const good = (r) => { assert.equal(r.ok, true, r.error); return r.data; };
const bad = (r, text) => { assert.equal(r.ok, false, "it should have been refused"); assert.match(r.error, text); };
const row = (id) => [...(world.tables.MemberCare || new Map()).values()].find((r) => r.memberId === id);
const change = (id, c) => Object.assign([...world.tables.MemberCare.values()].find((r) => r.memberId === id), c);
const linkIn = (mail) => /\?parent=([0-9a-f.-]+)/.exec(mail.text || mail.html)[1];
const parent = { parentName: "Sam", parentEmail: "sam.parent@example.org" };
async function asked() {
  as(KIM);
  good(await care.sayMyAge({ says: "teen" }));
  good(await care.askMyParent(parent));
  const link = linkIn(world.emails.at(-1));
  as(null);
  return link;
}

test("a member says their age once, and only Jack can change it", async () => {
  as(null);
  bad(await care.sayMyAge({ says: "adult" }), /log in/);
  as(KIM);
  bad(await care.sayMyAge({ says: "old" }), /pick your age/);
  assert.equal(good(await care.sayMyAge({ says: "teen" })).age, "young");
  bad(await care.sayMyAge({ says: "adult" }), /already saved/);
  assert.equal(good(await care.getMyCare()).age, "young");
});

test("saying 18 or over does not open private chat. Jack still has to mark it", async () => {
  as(KIM);
  good(await care.sayMyAge({ says: "adult" }));
  asJack();
  bad(await hq.sendMemberMessage({ memberId: KIM, body: "Hello" }), /18 and over/);
  good(await hq.setMemberAge({ memberId: KIM, age: "adult" }));
  good(await hq.sendMemberMessage({ memberId: KIM, body: "Hello" }));
});

test("the parent's email goes to the parent, gives only a first name, and opening the link changes nothing", async () => {
  const link = await asked();
  const mail = world.emails[0];
  assert.equal(world.emails.length, 1);
  assert.equal(mail.to, parent.parentEmail);
  assert.match(mail.html, /Kim/);
  assert.doesNotMatch(mail.html, /Surname|kim@example\.com/);
  assert.doesNotMatch(JSON.stringify(row(KIM)), new RegExp(link.split(".")[1]), "only the hash of the link is kept");
  assert.equal((world.tables.BusinessEmails || new Map()).size, 0);
  assert.deepEqual(good(await care.seeParentLink({ link })), { first: "Kim", parentName: "Sam", second: false });
  assert.equal(row(KIM).parentState, "asked");
});

test("a child can't use their own inbox, a throwaway one, or a friend who is under 18", async () => {
  as(PAT);
  good(await care.sayMyAge({ says: "teen" }));
  as(KIM);
  bad(await care.askMyParent(parent), /only for members under 18/);
  good(await care.sayMyAge({ says: "teen" }));
  for (const [e, why] of [["kim@example.com", /your own/], ["KIM+mum@example.com", /your own/], ["x@mailinator.com", /throwaway/], ["pat@example.com", /can't use that address/], ["nope", /does not look right/]]) bad(await care.askMyParent({ parentName: "Sam", parentEmail: e }), why);
  assert.equal(world.emails.length, 0);
  assert.equal(core.sameInbox("kim.smith+x@gmail.com", "kimsmith@googlemail.com"), true);
  assert.equal(core.sameInbox("a@example.com", "b@example.com"), false);
});

test("yes needs the 18 or over tick, works once, and starts the month", async () => {
  const link = await asked();
  bad(await care.answerParentLink({ link, answer: "yes" }), /tick the box/);
  bad(await care.answerParentLink({ link: KIM + "." + "0".repeat(64), answer: "yes", adult: true }), /used or has run out/);
  bad(await care.answerParentLink({ link: "rubbish", answer: "no" }), /used or has run out/);
  good(await care.answerParentLink({ link, answer: "yes", adult: true }));
  assert.equal(row(KIM).parentState, "yes");
  bad(await care.answerParentLink({ link, answer: "no" }), /used or has run out/);
});

test("volunteering stays shut until the second yes, at least 30 days after the first", async () => {
  const on = async () => { asJack(); return care.setVolunteerSafely({ id: KIM, a: "on" }); };
  world.tables.TeamVolunteers = new Map([["v1", { _id: "v1", memberId: KIM, name: "Kim Surname", first: "Kim", status: "waiting", roles: [], shows: [], joined: new Date(), _createdDate: new Date() }]]);
  bad(await on(), /do not know if Kim is 18/);
  const link = await asked();
  bad(await on(), /has not answered yet/);
  good(await care.answerParentLink({ link, answer: "yes", adult: true }));
  bad(await on(), /one month check is due/);
  const now = Date.now();
  assert.equal(await core.runCare(new Date(now + 29 * DAY)), 0);
  assert.equal(world.emails.length, 1);
  assert.equal(await core.runCare(new Date(now + 30 * DAY + 1000)), 1);
  assert.equal(world.emails.length, 2);
  assert.equal(world.emails[1].to, parent.parentEmail);
  assert.equal(await core.runCare(new Date(now + 30 * DAY + 5000)), 0, "it goes once");
  bad(await on(), /has not been answered/);
  const second = linkIn(world.emails[1]);
  as(null);
  assert.equal(good(await care.seeParentLink({ link: second })).second, true);
  good(await care.answerParentLink({ link: second, answer: "yes", adult: true }));
  assert.equal(row(KIM).parentState, "ok");
  good(await on());
  // still no private chat, whatever the parent says
  bad(await hq.sendMemberMessage({ memberId: KIM, body: "Hello" }), /under 18/);
});

test("two visits at the same moment send the month email once, and a failed one is tried again", async () => {
  const link = await asked();
  good(await care.answerParentLink({ link, answer: "yes", adult: true }));
  const later = new Date(Date.now() + 31 * DAY);
  world.emailFails = () => new Error("down");
  assert.equal(await core.runCare(later), 0);
  assert.equal(row(KIM).parentState, "yes");
  world.emailFails = null;
  const sent = await Promise.all([core.runCare(later), core.runCare(later), core.runCare(later)]);
  assert.equal(sent.reduce((a, b) => a + b), 1);
  assert.equal(world.emails.length, 2);
  good(await care.seeParentLink({ link: linkIn(world.emails[1]) }));
});

test("someone who is not the admin can't switch a volunteer on", async () => {
  world.tables.TeamVolunteers = new Map([["v1", { _id: "v1", memberId: KIM, name: "Kim", status: "waiting" }]]);
  as(KIM);
  good(await care.sayMyAge({ says: "adult" }));
  bad(await care.setVolunteerSafely({ id: KIM, a: "on" }), /admin only/);
  as(PAT);
  good(await care.sayMyAge({ says: "teen" }));
  as(KIM);
  const r = await care.setVolunteerSafely({ id: PAT, a: "on" });
  assert.equal(r.ok, false);
  assert.doesNotMatch(r.error, /18|parent/, "it must not say who is under 18");
  assert.equal(world.tables.TeamVolunteers.get("v1").status, "waiting");
});

test("a no pauses them, deletes the parent's details and can't be got round with another address", async () => {
  const link = await asked();
  world.tables.TeamVolunteers = new Map([["v1", { _id: "v1", memberId: KIM, name: "Kim", status: "active" }]]);
  good(await care.answerParentLink({ link, answer: "no" }));
  assert.equal(world.tables.TeamVolunteers.get("v1").status, "paused");
  assert.equal(row(KIM).parentEmail, "");
  as(KIM);
  bad(await care.askMyParent({ parentName: "Al", parentEmail: "al@example.org" }), /said no/);
});

test("no answer in 14 days: the address is deleted, the link stops, and there are three tries at most", async () => {
  const link = await asked();
  change(KIM, { askedOn: new Date(Date.now() - 15 * DAY) });
  bad(await care.answerParentLink({ link, answer: "yes", adult: true }), /used or has run out/);
  await core.runCare(new Date());
  assert.equal(row(KIM).parentState, "lapsed");
  assert.equal(row(KIM).parentEmail, "");
  as(KIM);
  good(await care.askMyParent(parent));
  bad(await care.askMyParent(parent), /ten minutes/);
  change(KIM, { askedOn: new Date(Date.now() - DAY) });
  good(await care.askMyParent(parent));
  change(KIM, { askedOn: new Date(Date.now() - DAY) });
  bad(await care.askMyParent(parent), /most times/);
});

test("if the email does not go, nothing is kept and they can try again", async () => {
  as(KIM);
  good(await care.sayMyAge({ says: "teen" }));
  world.emailFails = () => new Error("down");
  bad(await care.askMyParent(parent), /could not be sent/);
  assert.equal(row(KIM).parentEmail, "");
  assert.equal(row(KIM).asks, 0);
  world.emailFails = null;
  good(await care.askMyParent(parent));
});

test("if ages can't be read, volunteering and chat both stay shut", async () => {
  as(KIM);
  good(await care.sayMyAge({ says: "adult" }));
  world.afterRead = (name) => { if (name === "MemberCare") throw new Error("down"); };
  assert.match(await core.volunteerStop(KIM, "Kim"), /could not check/);
  asJack();
  bad(await hq.sendMemberMessage({ memberId: KIM, body: "Hello" }), /18 and over/);
});

test("Jack sees everyone under 18 and nobody else does", async () => {
  await asked();
  as(PAT);
  bad(await hq.getYoungMembers(), /admin only/);
  asJack();
  const { list } = good(await hq.getYoungMembers());
  assert.deepEqual(list.map((x) => [x.name, x.parent.state, x.parent.name]), [["Kim Surname", "asked", "Sam"]]);
});
