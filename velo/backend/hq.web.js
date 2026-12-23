// backend/hq.web.js
// The Big Guide to UK Airshows: Site Admin HQ (Wix page /site-admin, page code velo/page-code/site-admin.js,
// screen admin/hq.html). The reads and small actions the HQ needs that no other backend file has yet:
// what needs Jack now, members and where they signed up, the contact inbox, the business email log,
// the forum lists and forum bans, notices to one group, and the Airshow Hub lists.
// Everything else the HQ does reuses the existing files (command, admin, traders, business, team, forum),
// so there is still one set of rules for each job.
//
// Every export checks admin first. Admin means the Wix Admin role (the same check as command.web.js),
// or the logged in member whose log in email matches the Wix secret "adminLoginEmail". The email is kept
// in the Secrets Manager only, never in this repo, the page or its scripts. With no secret, the role check alone decides.

import { Permissions, webMethod } from "wix-web-module";
import wixData from "wix-data";
import { currentMember } from "wix-members-backend";
import { getSecret } from "wix-secrets-backend";
import { setVolunteer } from "backend/team.web";

const ADMIN_ROLE_ID = "00000000-0000-0000-0000-000000000001";
const ADMIN_LOGIN_SECRET = "adminLoginEmail";
const OPTS = { suppressAuth: true };
const PAGE = 1000;
const MAX_ROWS = 5000;
const DAY = 86400000;
const WEEKS_SHOWN = 8;
const UNANSWERED_DAYS = 60;

const C = {
  members: "Members/PrivateMembersData",
  trips: "MemberTrips",
  mustSee: "MemberMustSee",
  hangar: "MemberHangar",
  updates: "MemberUpdates",
  past: "PastShows",
  tripGroups: "TripGroups",
  groupMessages: "GroupMessages",
  profiles: "ForumProfiles",
  threads: "ForumThreads",
  comments: "ForumComments",
  photos: "ForumPhotos",
  likes: "ForumLikes",
  follows: "ForumFollows",
  forumGroups: "ForumGroups",
  vols: "TeamVolunteers",
  work: "TeamWork",
  traders: "Traders",
  adverts: "AdvertBookings",
  payments: "BusinessPayments",
  emails: "BusinessEmails",
  contact: "ContactMessages",
  contactForm: "contactForm",
  crowd: "CrowdReports",
  uploads: "ProgrammeUploads",
  chats: "MemberChats",
  messages: "MemberMessages",
  care: "MemberCare",
  log: "AdminLog"
};

// Who a group notice can go to. Each one is a list of member ids worked out in audienceIds().
const AUDIENCES = {
  all: "every member",
  hub: "Airshow Hub users",
  forum: "forum members",
  volunteers: "volunteers",
  traders: "traders"
};

/* ---------- helpers ---------- */

function fail(message) {
  throw { hqMessage: message };
}

async function wrap(fn) {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    console.error("Site admin HQ error", e);
    return { ok: false, error: (e && e.hqMessage) || "Something went wrong. Please try again in a moment." };
  }
}

async function memberOrNull() {
  try {
    return (await currentMember.getMember({ fieldsets: ["FULL"] })) || null;
  } catch (e) {
    return null;
  }
}

// The same role check as command.web.js, plus Jack's own log in as an extra.
async function access() {
  const member = await memberOrNull();
  if (!member) return { member: null, admin: false };
  let admin = false;
  try {
    const roles = await currentMember.getRoles();
    admin = roles.some((r) => r._id === ADMIN_ROLE_ID || r._id === "2162459d-8a75-4c73-9f2f-0f821a5e21a2" || r.title === "Admin" || r["name"] === "Admin" || r.title === "Guide Admin" || r["name"] === "Guide Admin");
  } catch (e) {
    admin = false;
  }
  if (!admin) admin = await isAdminLogin(member.loginEmail);
  return { member, admin };
}

// Jack's admin log in email, from the Secrets Manager. A missing secret means no match.
async function isAdminLogin(email) {
  const mine = String(email || "").trim().toLowerCase();
  if (!mine) return false;
  try {
    return mine === String(await getSecret(ADMIN_LOGIN_SECRET)).trim().toLowerCase();
  } catch (e) {
    return false;
  }
}

async function requireAdmin() {
  const a = await access();
  if (!a.member) fail("Please log in first.");
  if (!a.admin) fail("This page is for the site admin only.");
  return a.member;
}

function clean(value, max) {
  if (typeof value !== "string") return "";
  let out = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if ((code >= 32 && code !== 127) || code === 10) out += ch;
  }
  return out.trim().slice(0, max);
}

// Links in notices must be on the web (https) or a page on the guide ("/airshow-news").
function cleanLink(value) {
  const v = clean(value, 200);
  if (!v) return "";
  if (/^https:\/\/[^\s"'<>]+$/i.test(v) || /^\/(?!\/)[\w\-/?=&#.%]*$/.test(v)) return v;
  fail("The link must start with https:// or with / for a page on the guide.");
}

function londonDate(d) {
  return new Date(d).toLocaleDateString("en-CA", { timeZone: "Europe/London" });
}

function startOfWeek(date) {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d;
}

function byWeek(items) {
  const since = startOfWeek(new Date(Date.now() - (WEEKS_SHOWN - 1) * 7 * DAY));
  const weeks = [];
  for (let i = 0; i < WEEKS_SHOWN; i++) {
    const start = new Date(since.getTime() + i * 7 * DAY);
    weeks.push({ start: londonDate(start), count: 0, t: start.getTime() });
  }
  items.forEach((m) => {
    const t = new Date(m._createdDate).getTime();
    for (let i = weeks.length - 1; i >= 0; i--) {
      if (t >= weeks[i].t) {
        weeks[i].count++;
        break;
      }
    }
  });
  return weeks.map((w) => ({ start: w.start, count: w.count }));
}

function tally(items, keyOf) {
  const out = {};
  items.forEach((i) => {
    const k = keyOf(i);
    if (k) out[k] = (out[k] || 0) + 1;
  });
  return Object.keys(out).map((k) => ({ name: k, count: out[k] })).sort((a, b) => b.count - a.count);
}

async function count(collection, build) {
  try {
    let q = wixData.query(collection);
    if (build) q = build(q);
    return await q.count(OPTS);
  } catch (e) {
    return null;
  }
}

async function find(collection, build, limit) {
  try {
    let q = wixData.query(collection);
    if (build) q = build(q);
    return (await q.limit(limit || 100).find(OPTS)).items;
  } catch (e) {
    return [];
  }
}

// Every row, a thousand at a time, up to MAX_ROWS. A collection that is missing gives an empty list.
async function every(collection, build) {
  const out = [];
  try {
    for (let skip = 0; skip < MAX_ROWS; skip += PAGE) {
      let q = wixData.query(collection);
      if (build) q = build(q);
      const res = await q.skip(skip).limit(PAGE).find(OPTS);
      out.push(...res.items);
      if (res.items.length < PAGE) break;
    }
  } catch (e) {
    console.error("Could not read " + collection, e && e.message);
  }
  return out;
}

const idsOf = (rows, field) => new Set(rows.map((r) => r[field]).filter(Boolean));
const emailOf = (v) => String(v || "").trim().toLowerCase();

function memberName(m) {
  const first = m.firstName || (m.contactDetails && m.contactDetails.firstName) || "";
  const last = m.lastName || (m.contactDetails && m.contactDetails.lastName) || "";
  return clean((first + " " + last).trim() || m.name || m.nickname || (m.profile && m.profile.nickname) || m.slug || "Member", 80);
}

function wixImage(u) {
  const m = /^wix:image:\/\/v1\/([^/#]+)/.exec(String(u || ""));
  if (m) return "https://static.wixstatic.com/media/" + m[1];
  return /^https:\/\//.test(String(u || "")) ? String(u) : "";
}

async function addLog(type, what, area) {
  try {
    await wixData.insert(C.log, { logDate: londonDate(Date.now()), type, title: what, area, source: "Site admin HQ", link: "" }, OPTS);
  } catch (e) {
    console.error("Could not write the admin log", e && e.message);
  }
}

/* ---------- home: what needs me now ---------- */

export const getAdminHome = webMethod(Permissions.Anyone, () => wrap(async () => {
  const a = await access();
  if (!a.member) return { loggedIn: false, admin: false };
  if (!a.admin) return { loggedIn: true, admin: false };
  const now = Date.now();
  const weekStart = startOfWeek(new Date());
  const monthStart = new Date(now - 30 * DAY);
  const since = new Date(now - UNANSWERED_DAYS * DAY);
  const [
    members, week, month, profiles, volsAll, traderRows, adverts, tripGroups,
    repThreads, repPhotos, repComments, groupsWaiting, volsWaiting, workWaiting,
    advertsWaiting, emailsFailed, uploadsWaiting, contactA, contactB
  ] = await Promise.all([
    count(C.members),
    count(C.members, (q) => q.ge("_createdDate", weekStart)),
    count(C.members, (q) => q.ge("_createdDate", monthStart)),
    count(C.profiles),
    count(C.vols, (q) => q.hasSome("status", ["active", "paused", "waiting"])),
    find(C.traders, null, 1000),
    count(C.adverts),
    count(C.tripGroups),
    count(C.threads, (q) => q.gt("reportCount", 0).ne("hidden", true)),
    count(C.photos, (q) => q.gt("reportCount", 0).ne("hidden", true)),
    count(C.comments, (q) => q.gt("reportCount", 0).ne("hidden", true)),
    count(C.forumGroups, (q) => q.hasSome("status", ["suggested", "pending"])),
    count(C.vols, (q) => q.eq("status", "waiting")),
    count(C.work, (q) => q.hasSome("status", ["sent", "checking", "removal"])),
    count(C.adverts, (q) => q.hasSome("stage", ["new", "artwork"])),
    count(C.emails, (q) => q.hasSome("status", ["failed", "held"])),
    count(C.uploads, (q) => q.hasSome("status", ["Held", "Reported"])),
    find(C.contact, (q) => q.ge("_createdDate", since), 1000),
    find(C.contactForm, (q) => q.ge("_createdDate", since), 1000)
  ]);
  const sum = (...n) => (n.every((x) => x === null) ? null : n.reduce((t, x) => t + (x || 0), 0));
  return {
    loggedIn: true,
    admin: true,
    first: clean(String(memberName(a.member)).split(" ")[0], 40),
    now: new Date().toISOString(),
    attention: {
      forumReports: sum(repThreads, repPhotos, repComments),
      groupsWaiting,
      volunteerSignups: volsWaiting,
      volunteerWork: workWaiting,
      traderApplications: traderRows.filter((t) => t.status === "pending").length,
      traderChanges: traderRows.filter((t) => t.status !== "pending" && t.pending && Object.keys(t.pending).length).length,
      advertBookings: advertsWaiting,
      contactUnanswered: contactA.concat(contactB).filter((m) => !m.repliedOn && m.email).length,
      emailsFailed,
      uploadsWaiting
    },
    unansweredDays: UNANSWERED_DAYS,
    signups: {
      members, week, month, profiles,
      volunteers: volsAll,
      traders: traderRows.filter((t) => t.status === "live").length,
      adverts, tripGroups
    }
  };
}));

/* ---------- members and where they signed up ---------- */

async function areaSets() {
  const [trips, mustSee, hangar, profiles, threads, vols, traders, groups, adverts, contactA, contactB] = await Promise.all([
    every(C.trips),
    every(C.mustSee),
    every(C.hangar),
    every(C.profiles),
    every(C.threads),
    every(C.vols),
    every(C.traders),
    every(C.tripGroups),
    every(C.adverts),
    every(C.contact),
    every(C.contactForm)
  ]);
  const hub = new Set([...idsOf(trips, "memberId"), ...idsOf(mustSee, "memberId"), ...idsOf(hangar, "memberId")]);
  const inGroups = new Set();
  groups.forEach((g) => (Array.isArray(g.members) ? g.members : []).forEach((p) => p && p.memberId && inGroups.add(p.memberId)));
  return {
    hub,
    forum: idsOf(profiles, "memberId"),
    posters: idsOf(threads, "authorId"),
    volunteers: idsOf(vols.filter((v) => v.status !== "none"), "memberId"),
    traders: idsOf(traders.filter((t) => t.status !== "sentBack"), "memberId"),
    tripGroups: inGroups,
    advertEmails: new Set(adverts.map((b) => emailOf(b.contactEmail)).filter(Boolean)),
    contactEmails: new Set(contactA.concat(contactB).map((m) => emailOf(m.email)).filter(Boolean)),
    totals: { trips: trips.length, groups: groups.length, adverts: adverts.length, contact: contactA.length + contactB.length, threads: threads.length }
  };
}

const AREA_LABELS = [
  ["hub", "Airshow Hub"],
  ["forum", "Forum profile"],
  ["posters", "Forum posts"],
  ["volunteers", "Volunteer team"],
  ["traders", "Traders"],
  ["adverts", "Advert bookings"],
  ["tripGroups", "Trip groups"],
  ["contact", "Contact messages"]
];

function usesOf(m, sets) {
  const email = emailOf(m.loginEmail);
  const out = [];
  if (sets.hub.has(m._id)) out.push("hub");
  if (sets.forum.has(m._id)) out.push("forum");
  if (sets.posters.has(m._id)) out.push("posters");
  if (sets.volunteers.has(m._id)) out.push("volunteers");
  if (sets.traders.has(m._id)) out.push("traders");
  if (email && sets.advertEmails.has(email)) out.push("adverts");
  if (sets.tripGroups.has(m._id)) out.push("tripGroups");
  if (email && sets.contactEmails.has(email)) out.push("contact");
  return out;
}

export const getMembersAdmin = webMethod(Permissions.Anyone, () => wrap(async () => {
  await requireAdmin();
  const [members, sets] = await Promise.all([every(C.members, (q) => q.descending("_createdDate")), areaSets()]);
  const now = Date.now();
  const weekStart = startOfWeek(new Date()).getTime();
  const list = members.map((m) => ({
    id: m._id,
    name: memberName(m),
    email: clean(m.loginEmail || "", 120),
    joined: m._createdDate || null,
    lastLogin: m.lastLogin || m.lastLoginDate || null,
    status: clean(m.status || "", 20),
    uses: usesOf(m, sets)
  }));
  const used = {};
  AREA_LABELS.forEach(([k]) => (used[k] = 0));
  list.forEach((m) => m.uses.forEach((k) => (used[k] = (used[k] || 0) + 1)));
  return {
    total: members.length,
    capped: members.length >= MAX_ROWS,
    week: members.filter((m) => new Date(m._createdDate).getTime() >= weekStart).length,
    month: members.filter((m) => new Date(m._createdDate).getTime() >= now - 30 * DAY).length,
    none: list.filter((m) => !m.uses.length).length,
    weeks: byWeek(members),
    areas: AREA_LABELS.map(([key, label]) => ({ key, label, members: used[key] || 0 })),
    totals: sets.totals,
    list: list.slice(0, PAGE)
  };
}));

/* ---------- notices to one group ---------- */

async function audienceIds(audience) {
  if (audience === "all") return (await every(C.members)).map((m) => m._id);
  if (audience === "hub") {
    const [trips, mustSee, hangar] = await Promise.all([every(C.trips), every(C.mustSee), every(C.hangar)]);
    return [...new Set([...idsOf(trips, "memberId"), ...idsOf(mustSee, "memberId"), ...idsOf(hangar, "memberId")])];
  }
  if (audience === "forum") return [...idsOf((await every(C.profiles)).filter((p) => !p.blocked), "memberId")];
  if (audience === "volunteers") return [...idsOf((await every(C.vols)).filter((v) => v.status === "active"), "memberId")];
  if (audience === "traders") return [...idsOf((await every(C.traders)).filter((t) => t.status === "live" || t.status === "paused"), "memberId")];
  return fail("Pick who the notice is for.");
}

// Drops the same on-site notice as sendMemberNotice in command.web.js (the bell in My Airshow Hub and My Profile),
// to one group. With check: true it only says how many people it would go to.
export const sendGroupNotice = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  await requireAdmin();
  const i = input || {};
  const audience = Object.prototype.hasOwnProperty.call(AUDIENCES, i.audience) ? i.audience : fail("Pick who the notice is for.");
  const ids = await audienceIds(audience);
  if (i.check === true) return { audience, count: ids.length };
  const heading = clean(i.heading, 80);
  const body = clean(i.body, 300);
  const link = cleanLink(i.link);
  if (!heading) fail("Give the notice a heading.");
  if (!ids.length) fail("Nobody is in that group yet.");
  const stamp = Date.now();
  const rows = ids.map((id) => ({ title: "notice:" + stamp + ":" + id, memberId: id, kind: "site", heading, body, showSlug: "", link, read: false }));
  for (let n = 0; n < rows.length; n += 50) await wixData.bulkInsert(C.updates, rows.slice(n, n + 50), OPTS);
  await addLog("Added", "Notice sent to " + rows.length + " " + AUDIENCES[audience] + ": " + heading, "Members");
  return { audience, sent: rows.length };
}));

/* ---------- contact inbox ---------- */

export const getInbox = webMethod(Permissions.Anyone, () => wrap(async () => {
  await requireAdmin();
  const [a, b] = await Promise.all([
    find(C.contact, (q) => q.descending("_createdDate"), 150),
    find(C.contactForm, (q) => q.descending("_createdDate"), 150)
  ]);
  const view = (box) => (m) => ({
    id: m._id,
    box,
    when: m._createdDate,
    name: clean(m.name || [m.firstName, m.lastName].filter(Boolean).join(" ") || m.title || "", 80),
    email: clean(m.email || "", 120),
    topic: clean(m.topic || m.subject || m.show || "", 100),
    message: clean(m.message || m.body || m.text || "", 3000),
    repliedOn: m.repliedOn || null
  });
  const list = a.map(view("contact")).concat(b.map(view("contactForm"))).sort((x, y) => new Date(y.when) - new Date(x.when));
  return { list, waiting: list.filter((m) => !m.repliedOn && m.email).length };
}));

/* ---------- emails the site sent ---------- */

export const getEmailLog = webMethod(Permissions.Anyone, () => wrap(async () => {
  await requireAdmin();
  const monthStart = new Date(Date.now() - 30 * DAY);
  const [rows, sent, failed, held, sending] = await Promise.all([
    find(C.emails, (q) => q.descending("_createdDate"), 300),
    count(C.emails, (q) => q.eq("status", "sent").ge("_createdDate", monthStart)),
    count(C.emails, (q) => q.eq("status", "failed")),
    count(C.emails, (q) => q.eq("status", "held")),
    count(C.emails, (q) => q.eq("status", "sending"))
  ]);
  const tenMinutesAgo = Date.now() - 6e5;
  return {
    counts: { sentMonth: sent, failed, held, sending },
    list: rows.map((r) => {
      const stuck = r.status === "sending" && new Date(r._updatedDate || r._createdDate).getTime() < tenMinutesAgo;
      return {
        id: r._id,
        title: clean(r.title || "", 140),
        kind: clean(r.kind || "", 40),
        toEmail: r.toJack ? "" : clean(r.toEmail || "", 120),
        toJack: !!r.toJack,
        status: stuck ? "stuck" : clean(r.status || "", 20),
        error: clean(stuck ? "It started but did not finish, so it may not have gone." : r.error || "", 300),
        date: r._createdDate,
        sentDate: r.sentDate || null,
        tries: r.tries || 0,
        canRetry: stuck || r.status === "failed" || r.status === "held"
      };
    })
  };
}));

/* ---------- forum lists, hiding and bans ---------- */

export const getForumAdmin = webMethod(Permissions.Anyone, () => wrap(async () => {
  await requireAdmin();
  const [profiles, threads, photos, comments, likes, follows, recentThreads, recentPhotos, allThreads, profileRows] = await Promise.all([
    count(C.profiles),
    count(C.threads, (q) => q.ne("hidden", true)),
    count(C.photos, (q) => q.ne("hidden", true)),
    count(C.comments, (q) => q.ne("hidden", true)),
    count(C.likes, (q) => q.eq("title", "like")),
    count(C.follows),
    find(C.threads, (q) => q.descending("_createdDate"), 60),
    find(C.photos, (q) => q.descending("_createdDate"), 24),
    find(C.threads, (q) => q.ne("hidden", true), 1000),
    every(C.profiles, (q) => q.descending("_createdDate"))
  ]);
  return {
    counts: { profiles, threads, photos, comments, likes, follows, blocked: profileRows.filter((p) => p.blocked).length },
    weeks: byWeek(allThreads),
    threads: recentThreads.map((t) => ({
      id: t._id,
      title: clean(t.title || "", 120),
      by: clean(t.authorName || "", 60),
      authorId: t.authorId || "",
      group: clean(t.groupSlug || "", 60),
      when: t._createdDate,
      comments: t.commentCount || 0,
      likes: t.likeCount || 0,
      reports: t.reportCount || 0,
      pinned: !!t.pinned,
      locked: !!t.locked,
      hidden: !!t.hidden
    })),
    photos: recentPhotos.map((p) => ({
      id: p._id,
      title: clean(p.title || p.caption || "", 100),
      by: clean(p.authorName || "", 60),
      when: p._createdDate,
      url: wixImage(p.image || p.photo || ""),
      hidden: !!p.hidden,
      reports: p.reportCount || 0
    })),
    profiles: profileRows.slice(0, PAGE).map((p) => ({
      memberId: p.memberId || "",
      name: clean(p.title || p.name || "Airshow fan", 60),
      role: clean(p.role || "", 30),
      blocked: !!p.blocked,
      joined: p._createdDate
    }))
  };
}));

const FORUM_ITEMS = { thread: C.threads, photo: C.photos, comment: C.comments };

// Brings back a post, photo or comment that was hidden. hideForumItem in command.web.js hides them.
export const restoreForumItem = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  await requireAdmin();
  const coll = FORUM_ITEMS[input && input.kind] || fail("Pick a post, photo or comment.");
  const item = await wixData.get(coll, String(input.id || ""), OPTS);
  if (!item) fail("That item has gone.");
  await wixData.update(coll, Object.assign({}, item, { hidden: false, hiddenBy: "", hiddenOn: null }), OPTS);
  await addLog("Changed", "Forum " + input.kind + " shown again: " + clean(item.title || item.caption || item.body || "", 60), "Community");
  return { hidden: false };
}));

// A forum ban: sets blocked on the member's forum profile, so the forum stops them posting.
export const setForumBlocked = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  const me = await requireAdmin();
  const memberId = clean(input && input.memberId, 60);
  if (!memberId) fail("Pick a member.");
  if (memberId === me._id) fail("You can't block your own account.");
  const res = await wixData.query(C.profiles).eq("memberId", memberId).limit(1).find(OPTS);
  const p = res.items[0];
  if (!p) fail("They have no forum profile yet, so there is nothing to block.");
  const blocked = input.blocked === true;
  await wixData.update(C.profiles, Object.assign({}, p, { blocked }), OPTS);
  await addLog("Changed", (blocked ? "Blocked in the forum: " : "Unblocked in the forum: ") + clean(p.title || "a member", 60), "Community");
  return { memberId, blocked };
}));

/* ---------- Airshow Hub ---------- */

export const getHubAdmin = webMethod(Permissions.Anyone, () => wrap(async () => {
  await requireAdmin();
  const [trips, mustSee, hangar, groups, groupMessages, past, updates, crowd, tripsAll, recentTrips, recentGroups, recentCrowd, waiting] = await Promise.all([
    count(C.trips, (q) => q.ne("archived", true)),
    count(C.mustSee),
    count(C.hangar),
    count(C.tripGroups),
    count(C.groupMessages),
    count(C.past),
    count(C.updates, (q) => q.eq("read", false)),
    count(C.crowd),
    find(C.trips, (q) => q.ne("archived", true), 1000),
    find(C.trips, (q) => q.descending("_createdDate"), 12),
    find(C.tripGroups, (q) => q.descending("_createdDate"), 12),
    find(C.crowd, (q) => q.descending("_createdDate"), 12),
    find(C.uploads, (q) => q.hasSome("status", ["Held", "Reported"]).descending("_createdDate"), 40)
  ]);
  const ids = [...new Set(recentTrips.map((t) => t.memberId).filter(Boolean))];
  const people = ids.length ? await find(C.members, (q) => q.hasSome("_id", ids), ids.length) : [];
  const names = {};
  people.forEach((m) => (names[m._id] = memberName(m)));
  return {
    counts: { trips, mustSee, hangar, groups, groupMessages, past, unread: updates, crowd, uploadsWaiting: waiting.length },
    tripsByShow: tally(tripsAll, (t) => t.showName || t.showSlug).slice(0, 13),
    recentTrips: recentTrips.map((t) => ({ show: clean(t.showName || t.showSlug || "", 80), who: names[t.memberId] || "A member", when: t._createdDate, archived: !!t.archived })),
    groups: recentGroups.map((g) => ({ title: clean(g.title || "", 80), show: clean(g.showName || "", 80), people: Array.isArray(g.members) ? g.members.length : 0, when: g._createdDate })),
    crowd: recentCrowd.map((c) => ({ title: clean(c.title || "", 120), place: clean(c.place || "", 60), status: clean(c.status || "", 40), note: clean(c.note || "", 100), confirms: c.confirms || 0, when: c._createdDate })),
    uploads: waiting.map((u) => ({
      id: u._id,
      title: clean(u.title || "", 140),
      show: clean(u.showName || "", 80),
      by: clean(u.firstName || u.memberName || "A member", 40),
      status: u.status,
      when: u._createdDate,
      url: wixImage(u.photo),
      checks: clean(u.checks || "", 800),
      note: clean(u.note || "", 200),
      reports: u.reports || 0
    }))
  };
}));

// A programme photo that failed the automatic check, or that members flagged: put it live on Show Day, or take it off.
export const decideUpload = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  await requireAdmin();
  const a = input && input.a;
  const status = a === "live" ? "Live" : a === "remove" ? "Removed" : fail("Pick put live or remove.");
  const item = await wixData.get(C.uploads, clean(input.id, 60) || "none", OPTS);
  if (!item) fail("That photo has gone.");
  await wixData.update(C.uploads, Object.assign({}, item, { status, reviewedOn: new Date() }), OPTS);
  await addLog("Changed", "Show Day programme photo " + (status === "Live" ? "put live" : "removed") + ": " + clean(item.title || "", 80), "Show Day");
  return { id: item._id, status };
}));

/* ---------- member messages: private chats, as the site's own messaging stores them ---------- */
// A chat is one MemberChats row per pair of members. chatKey is the two member ids in order, joined
// by "|", memberIds holds the same two ids in the same order, and the title reads "Name and Name".
// Each message is one MemberMessages row titled "Name to Name". unreadFor holds whoever has not read
// it yet, sentBy everyone who has written in it, hiddenFor anyone who has hidden it from their list.

const CHAT_BODY_MAX = 2000;

async function nameById(id) {
  const rows = await find(C.members, (q) => q.eq("_id", id), 1);
  return rows.length ? memberName(rows[0]) : "";
}

function addId(list, id) {
  const out = Array.isArray(list) ? list.slice() : [];
  if (out.indexOf(id) === -1) out.push(id);
  return out;
}

// The guide's accounts are for people aged 18 and over (23 Dec 2026). MemberCare holds what I have marked for a member:
// age is "adult" (18 or over) or "young" (under 18). No row, or one that cannot be read, counts as not known, and not
// known is never enough to send a private message or to switch a volunteer on.
const CHAT_PAGE = 40;
const CHATS_SHOWN = 200;
const MEMBER_ID = /^[0-9a-f-]{36}$/i;

async function agesOf(ids) {
  const out = {};
  if (!ids.length) return out;
  const rows = await find(C.care, (q) => q.hasSome("memberId", ids), 1000);
  // if a member ever has two rows, under 18 wins
  rows.forEach((r) => { if (out[r.memberId] !== "young") out[r.memberId] = r.age === "adult" || r.age === "young" ? r.age : ""; });
  return out;
}

function chatKeyOf(a, b) {
  return [a, b].sort().join("|");
}

// The one message that can go to someone whose age I do not know. The words are fixed here.
function ageQuestion(first) {
  return "Hi " + first + ", it's Jack from the guide. Accounts here are for people aged 18 and over, so I check before I chat. Are you 18 or over? Just reply and tell me. Thanks!";
}

// The chats my own account is in. Chats between other members are private and are never read here.
export const getMyChats = webMethod(Permissions.Anyone, () => wrap(async () => {
  const me = await requireAdmin();
  const res = await wixData.query(C.chats).hasSome("memberIds", [me._id]).descending("lastAt").limit(CHATS_SHOWN).find(OPTS);
  const mine = res.items
    .filter((c) => !(Array.isArray(c.hiddenFor) ? c.hiddenFor : []).includes(me._id))
    .map((c) => ({ c, other: (Array.isArray(c.memberIds) ? c.memberIds : []).find((id) => id !== me._id) }))
    .filter((x) => x.other);
  const ids = mine.map((x) => x.other);
  const [people, ages] = await Promise.all([ids.length ? find(C.members, (q) => q.hasSome("_id", ids), 1000) : [], agesOf(ids)]);
  const names = {};
  people.forEach((m) => (names[m._id] = memberName(m)));
  return {
    chats: mine.map(({ c, other }) => ({
      memberId: other,
      name: names[other] || "A member",
      age: ages[other] || "",
      unread: (Array.isArray(c.unreadFor) ? c.unreadFor : []).includes(me._id),
      last: clean(c.lastBody || "", 200),
      lastMine: c.lastFrom === me._id,
      at: c.lastAt || c._updatedDate || null
    })),
    capped: res.items.length >= CHATS_SHOWN
  };
}));

// One chat between me and a member, newest page first in time order, marked as read.
export const getMyChat = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  const me = await requireAdmin();
  const memberId = clean(input && input.memberId, 60);
  if (!MEMBER_ID.test(memberId) || memberId === me._id) fail("Pick who to chat with.");
  const rows = await find(C.members, (q) => q.eq("_id", memberId), 1);
  if (!rows.length) fail("I could not find that member.");
  const before = input && input.before ? new Date(input.before) : null;
  if (before && isNaN(before)) fail("Those older messages could not be found.");
  const chatKey = chatKeyOf(me._id, memberId);
  let q = wixData.query(C.messages).eq("chatKey", chatKey);
  if (before) q = q.lt("_createdDate", before);
  const [found, chats, ages] = await Promise.all([
    q.descending("_createdDate").limit(CHAT_PAGE + 1).find(OPTS),
    find(C.chats, (x) => x.eq("chatKey", chatKey), 1),
    agesOf([memberId])
  ]);
  const page = found.items.slice(0, CHAT_PAGE);
  if (!before) await markChatRead(chats[0], page, me._id);
  return {
    memberId,
    name: memberName(rows[0]),
    email: clean(rows[0].loginEmail || "", 120),
    age: ages[memberId] || "",
    more: found.items.length > CHAT_PAGE,
    messages: page.reverse().map((m) => ({ id: m._id, mine: m.fromId === me._id, body: clean(m.body || "", CHAT_BODY_MAX), at: m._createdDate }))
  };
}));

// Reading must still work if marking as read does not.
async function markChatRead(chat, messages, myId) {
  try {
    if (chat && Array.isArray(chat.unreadFor) && chat.unreadFor.includes(myId)) {
      chat.unreadFor = chat.unreadFor.filter((id) => id !== myId);
      await wixData.update(C.chats, chat, OPTS);
    }
    await Promise.all(messages.filter((m) => m.toId === myId && m.read !== true).map((m) => wixData.update(C.messages, Object.assign({}, m, { read: true }), OPTS)));
  } catch (e) {
    console.error("Site admin HQ: could not mark a chat as read", e);
  }
}

// Under 18: no posting in the forum and no volunteering. Closing the account itself is done in Wix.
async function shutOut(memberId) {
  const profiles = (await wixData.query(C.profiles).eq("memberId", memberId).limit(10).find(OPTS)).items;
  await Promise.all(profiles.filter((p) => !p.blocked).map((p) => wixData.update(C.profiles, Object.assign({}, p, { blocked: true }), OPTS)));
  const vols = (await wixData.query(C.vols).eq("memberId", memberId).limit(10).find(OPTS)).items;
  await Promise.all(vols.filter((v) => v.status === "active").map((v) => wixData.update(C.vols, Object.assign({}, v, { status: "paused" }), OPTS)));
}

// The admin's volunteer switch. Nobody is switched on until I have marked them as 18 or over.
export const setVolunteerSafely = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  await requireAdmin();
  const i = input || {};
  const id = clean(String(i.id || ""), 60);
  if (i.a === "on" && (await agesOf([id]))[id] !== "adult") fail("Volunteers have to be 18 or over. Open a chat with them in Messages and mark their age first.");
  const r = await setVolunteer(i);
  if (!r.ok) fail(r.error);
  return r.data;
}));

export const setMemberAge = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  await requireAdmin();
  const memberId = clean(input && input.memberId, 60);
  const age = input && input.age;
  if (!MEMBER_ID.test(memberId)) fail("Pick a member first.");
  if (age !== "adult" && age !== "young" && age !== "") fail("Pick 18 or over, or under 18.");
  if (!(await nameById(memberId))) fail("I could not find that member.");
  const rows = (await wixData.query(C.care).eq("memberId", memberId).limit(50).find(OPTS)).items;
  const setOn = new Date();
  if (rows.length) await Promise.all(rows.map((r) => wixData.update(C.care, Object.assign({}, r, { age, setOn }), OPTS)));
  else await wixData.insert(C.care, { title: "Age check", memberId, age, setOn }, OPTS);
  if (age === "young") await shutOut(memberId);
  return { memberId, age };
}));

export const sendMemberMessage = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  const me = await requireAdmin();
  const myId = me._id;
  const toId = clean(input && input.memberId, 60);
  const ask = !!(input && input.ask === true);
  let body = ask ? "" : clean(input && input.body, CHAT_BODY_MAX);
  if (!MEMBER_ID.test(toId)) fail("Pick who the message goes to.");
  if (toId === myId) fail("That is my own account.");
  if (!ask && body.length < 2) fail("Write the message first.");
  const theirName = await nameById(toId);
  if (!theirName) fail("I could not find that member.");
  const age = (await agesOf([toId]))[toId] || "";
  if (!ask && age === "young") fail(theirName + " is under 18, so no private chat.");
  if (!ask && age !== "adult") fail("Private chat is for 18 and over. Mark " + theirName + " as 18 or over first, or ask them.");
  if (ask) body = ageQuestion(theirName.split(" ")[0]);
  const myName = memberName(me);
  const chatKey = chatKeyOf(myId, toId);
  const pair = chatKey.split("|");
  const names = pair.map((id) => (id === myId ? myName : theirName));
  const now = new Date();
  const found = await wixData.query(C.chats).eq("chatKey", chatKey).limit(1).find(OPTS);
  let chat = found.items[0];
  if (ask && chat && chat.lastFrom === myId && chat.lastBody === body) fail("I have already asked. They have not replied yet.");
  if (chat) {
    chat.lastBody = body;
    chat.lastFrom = myId;
    chat.lastAt = now;
    chat.sentBy = addId(chat.sentBy, myId);
    chat.unreadFor = addId(chat.unreadFor, toId);
    chat.hiddenFor = (Array.isArray(chat.hiddenFor) ? chat.hiddenFor : []).filter((id) => id !== toId && id !== myId);
    chat = await wixData.update(C.chats, chat, OPTS);
  } else {
    chat = await wixData.insert(C.chats, {
      title: names.join(" and "),
      chatKey,
      memberIds: pair,
      startedBy: myId,
      sentBy: [myId],
      unreadFor: [toId],
      hiddenFor: [],
      lastBody: body,
      lastFrom: myId,
      lastAt: now,
      reported: false
    }, OPTS);
    await addLog("Updated", "Started a private chat with " + theirName, "Members");
  }
  const msg = await wixData.insert(C.messages, { title: myName + " to " + theirName, chatKey, fromId: myId, toId, body, read: false }, OPTS);
  return { sent: true, chatId: chat._id, message: { id: msg._id, mine: true, body, at: msg._createdDate } };
}));

export const getReportedChats = webMethod(Permissions.Anyone, () => wrap(async () => {
  await requireAdmin();
  const chats = await find(C.chats, (q) => q.eq("reported", true).descending("_updatedDate"), 50);
  const out = [];
  for (const c of chats) {
    const ids = Array.isArray(c.memberIds) ? c.memberIds : String(c.chatKey || "").split("|");
    const people = await Promise.all(ids.map(async (id) => ({ id, name: (await nameById(id)) || "A member" })));
    const nameOf = (id) => (people.find((p) => p.id === id) || {}).name || "A member";
    const msgs = await find(C.messages, (q) => q.eq("chatKey", c.chatKey).descending("_createdDate"), 6);
    out.push({
      id: c._id,
      people: people.map((p) => ({ name: p.name })),
      reportedBy: "",
      reason: "",
      at: c._updatedDate || c.lastAt || null,
      messages: msgs.reverse().map((m) => ({ from: nameOf(m.fromId), body: clean(m.body || "", 400) }))
    });
  }
  return out;
}));

export const clearChatReported = webMethod(Permissions.Anyone, (input) => wrap(async () => {
  await requireAdmin();
  const id = clean(input && input.chatId, 60);
  if (!id) fail("Which chat?");
  const chat = await wixData.get(C.chats, id, OPTS);
  if (!chat) fail("That chat has gone.");
  chat.reported = false;
  await wixData.update(C.chats, chat, OPTS);
  await addLog("Updated", "Cleared a reported member chat", "Members");
  return { cleared: true };
}));
