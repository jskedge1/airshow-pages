// Page code for /site-admin: Jack's one admin home, Site Admin HQ (15 Dec 2026).
// The site is at the Wix 100 page limit, so every admin screen shares this one hidden, members only page.
//   /site-admin               opens Site Admin HQ          (admin/hq.html,      messages source 'ukag-hq', plus 'ukag-team')
//   /site-admin?view=command  opens the old Command Centre (admin/command.html, messages source 'ukag-command')
//   /site-admin?view=board    opens the Departures Board   (admin/board.html,   messages source 'ukag-admin')
// The HQ's Volunteers tab runs the same Team Admin script as /team-admin (team-api.js), which talks on 'ukag-team',
// so this page answers that channel too, with the same actions as velo/page-code/team-admin.js.
// The backend web modules check admin on every request, so nobody else sees or changes anything.
// The page has ONE HTML embed with the ID html1, set to Website address. This code points it at the right screen.
import { getCommand, hideForumItem, clearForumReports, sendMemberNotice, markReplied } from 'backend/command.web';
import { getBoard, setPlanStatus, addPlan, addIdea, voteIdea, scheduleIdea, addLogEntry, setCheck, publishSite, unpublishSite } from 'backend/admin.web';
import { getAdmin, approveTrader, sendBackTrader, setTraderStatus, markChecked } from 'backend/traders.web';
import { getAdverts, acceptAdvert, declineAdvert, approveArtwork, askForChanges, resendEmail, sendPaymentLink, markPaidByHand } from 'backend/business.web';
import { getTeamAdmin, decideTeamWork, addTeamRequest, finishTeamRequest, moveTeamRequestUp, saveTeamNote } from 'backend/team.web';
import { adminOverview, adminAction } from 'backend/forum.web';
import { getAdminHome, getMembersAdmin, sendGroupNotice, getInbox, getEmailLog, getForumAdmin, restoreForumItem, setForumBlocked, getHubAdmin, decideUpload, sendMemberMessage, getMyChats, getMyChat, setMemberAge, getYoungMembers, markParentChecked, getReportedChats, clearChatReported } from 'backend/hq.web';
import { setVolunteerSafely } from 'backend/care.web';
import { authentication } from 'wix-members-frontend';
import wixLocation from 'wix-location-frontend';

const BOX = '#html1';
const BASE = 'https://jskedge1.github.io/airshow-pages/admin/';
const SCREENS = {
  hq: { url: BASE + 'hq.html', source: 'ukag-hq' },
  command: { url: BASE + 'command.html', source: 'ukag-command' },
  board: { url: BASE + 'board.html', source: 'ukag-admin' }
};

const login = async (then) => { await authentication.promptLogin({ mode: 'login' }); return then(); };

// Site Admin HQ: every tab's reads and actions.
const HQ = {
  // home and members
  home: () => getAdminHome(),
  command: () => getCommand(),
  members: () => getMembersAdmin(),
  // messages
  inbox: () => getInbox(),
  replied: (p) => markReplied(p),
  myChats: () => getMyChats(),
  myChat: (p) => getMyChat(p),
  memberAge: (p) => setMemberAge(p),
  young: () => getYoungMembers(),
  parentChecked: (p) => markParentChecked(p),
  message: (p) => sendMemberMessage(p),
  groupNotice: (p) => sendGroupNotice(p),
  chatReports: () => getReportedChats(),
  clearChat: (p) => clearChatReported(p),
  // emails
  emails: () => getEmailLog(),
  resendEmail: (p) => resendEmail(p),
  // forum
  forumAdmin: () => getForumAdmin(),
  forumMod: () => adminOverview(),
  forumAction: (p) => adminAction(p),
  hideItem: (p) => hideForumItem(p),
  restoreItem: (p) => restoreForumItem(p),
  forumBlock: (p) => setForumBlocked(p),
  // traders and business
  traderAdmin: () => getAdmin(),
  approveTrader: (p) => approveTrader(p),
  sendBackTrader: (p) => sendBackTrader(p),
  traderStatus: (p) => setTraderStatus(p),
  traderChecked: (p) => markChecked(p),
  adverts: () => getAdverts(),
  acceptAdvert: (p) => acceptAdvert(p),
  declineAdvert: (p) => declineAdvert(p),
  approveArtwork: (p) => approveArtwork(p),
  askForChanges: (p) => askForChanges(p),
  sendPaymentLink: (p) => sendPaymentLink(p),
  markPaidByHand: (p) => markPaidByHand(p),
  // airshow hub
  hubAdmin: () => getHubAdmin(),
  upload: (p) => decideUpload(p),
  // pages and board
  board: () => getBoard(),
  check: (p) => setCheck(p),
  publish: () => publishSite(),
  unpublish: () => unpublishSite(),
  planStatus: (p) => setPlanStatus(p),
  addPlan: (p) => addPlan(p),
  addIdea: (p) => addIdea(p),
  vote: (p) => voteIdea(p),
  schedule: (p) => scheduleIdea(p),
  log: (p) => addLogEntry(p),
  login: () => login(() => getAdminHome())
};

// The Volunteers tab: the same actions as velo/page-code/team-admin.js.
const TEAM = {
  admin: () => getTeamAdmin(),
  login: () => login(() => getTeamAdmin()),
  decide: (p) => decideTeamWork(p),
  vol: (p) => setVolunteerSafely(p),
  addReq: (p) => addTeamRequest(p),
  doneReq: (p) => finishTeamRequest(p),
  upReq: (p) => moveTeamRequestUp(p),
  note: (p) => saveTeamNote(p)
};

const COMMAND = {
  command: () => getCommand(),
  planStatus: (p) => setPlanStatus(p),
  log: (p) => addLogEntry(p),
  check: (p) => setCheck(p),
  vote: (p) => voteIdea(p),
  schedule: (p) => scheduleIdea(p),
  publish: () => publishSite(),
  unpublish: () => unpublishSite(),
  approveTrader: (p) => approveTrader(p),
  sendBackTrader: (p) => sendBackTrader(p),
  traderStatus: (p) => setTraderStatus(p),
  hideItem: (p) => hideForumItem(p),
  clearReports: (p) => clearForumReports(p),
  notice: (p) => sendMemberNotice(p),
  replied: (p) => markReplied(p),
  addPlan: (p) => addPlan(p),
  login: () => login(() => getCommand())
};

const BOARD = {
  board: () => getBoard(),
  planStatus: (p) => setPlanStatus(p),
  addPlan: (p) => addPlan(p),
  addIdea: (p) => addIdea(p),
  vote: (p) => voteIdea(p),
  schedule: (p) => scheduleIdea(p),
  log: (p) => addLogEntry(p),
  check: (p) => setCheck(p),
  publish: () => publishSite(),
  unpublish: () => unpublishSite(),
  login: () => login(() => getBoard())
};

$w.onReady(function () {
  const box = $w(BOX);
  const view = wixLocation.query.view;
  const which = view === 'board' ? 'board' : view === 'command' ? 'command' : 'hq';
  const screen = SCREENS[which];
  // which actions each message source may call on this screen
  const channels = which === 'hq' ? { 'ukag-hq': HQ, 'ukag-team': TEAM } : which === 'board' ? { 'ukag-admin': BOARD } : { 'ukag-command': COMMAND };
  if (box.src !== screen.url) box.src = screen.url;

  authentication.onLogin(() => Object.keys(channels).forEach((source) => box.postMessage({ source, event: 'refresh' })));

  box.onMessage(async (event) => {
    const m = event.data;
    const actions = m && channels[m.source];
    if (!actions) return;
    const reply = { source: m.source, id: m.id, ok: true };
    try {
      const run = Object.prototype.hasOwnProperty.call(actions, m.action) ? actions[m.action] : null;
      if (!run) throw new Error('Unknown request.');
      const res = await run(m.payload || {});
      if (!res || !res.ok) throw new Error((res && res.error) || 'Something went wrong.');
      reply.data = res.data;
    } catch (err) {
      reply.ok = false;
      reply.error = (err && err.message) || 'Something went wrong.';
    }
    box.postMessage(reply);
  });
});
