// Page code for /team-admin (Jack's Team Admin: the volunteer queue, volunteers, requests and notes).
// Set this page to Members only in the editor (Page settings, Permissions), so it is never shown to visitors.
// The backend also checks the Admin role on every request, so nobody else can see the queue or change anything.
// The page has ONE HTML embed, set to Website address:
//   https://jskedge1.github.io/airshow-pages/team-admin.html
// Its ID must be html1 (click the embed, Properties panel). Change ADMIN_BOX below if it is different.
// 15 Dec 2026: 'vol' with a: 'on' also sends the welcome email, and 'note' takes email: true to email it too.
// Both answers carry emailsReady and emailed, worked out in backend/team.web.js. Nothing else changed here.
import { getTeamAdmin, decideTeamWork, setVolunteer, addTeamRequest, finishTeamRequest, moveTeamRequestUp, saveTeamNote } from 'backend/team.web';
import { authentication } from 'wix-members-frontend';

const ADMIN_BOX = '#html1';
const SOURCE = 'ukag-team';

$w.onReady(function () {
  const box = $w(ADMIN_BOX);
  authentication.onLogin(() => box.postMessage({ source: SOURCE, event: 'refresh' }));

  box.onMessage(async (event) => {
    const m = event.data;
    if (!m || m.source !== SOURCE) return;
    const reply = { source: SOURCE, id: m.id, ok: true };
    try {
      const p = m.payload || {};
      let res;
      switch (m.action) {
        case 'admin': res = await getTeamAdmin(); break;
        case 'login': await authentication.promptLogin({ mode: 'login' }); res = await getTeamAdmin(); break;
        case 'decide': res = await decideTeamWork(p); break;
        case 'vol': res = await setVolunteer(p); break;
        case 'addReq': res = await addTeamRequest(p); break;
        case 'doneReq': res = await finishTeamRequest(p); break;
        case 'upReq': res = await moveTeamRequestUp(p); break;
        case 'note': res = await saveTeamNote(p); break;
        default: throw new Error('Unknown request.');
      }
      if (!res.ok) throw new Error(res.error);
      reply.data = res.data;
    } catch (err) {
      reply.ok = false;
      reply.error = (err && err.message) || 'Something went wrong.';
    }
    box.postMessage(reply);
  });
});
