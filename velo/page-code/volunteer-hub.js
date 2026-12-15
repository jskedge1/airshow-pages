// Page code for /volunteer-hub (volunteer log in and the Volunteer Hub).
// The page has ONE HTML embed, set to Website address:
//   https://jskedge1.github.io/airshow-pages/volunteer-hub.html
// Its ID must be html1 (click the embed, Properties panel). Change HUB_BOX below if it is different.
// The backend web module is backend/team.web.js (velo/backend/team.web.js in the repository).
// The Join the team button links here as /volunteer-hub?join=1&roles=photo,video&shows=riat,duxford. The embed cannot see
// the page address, so this code reads wixLocation.query and adds it to the 'me', 'prompt' and 'login' answers as
// joinAsk: { join: true|false, roles: ['photo','video'], shows: ['riat','duxford'] }. The hub then opens the sign up window
// and ticks those roles and shows.
import { getMe, applyToJoin, uploadTeamPhoto, sendTeamWork, cancelTeamWork, askTakeDown, markChangeMade, saveTeamProfile } from 'backend/team.web';
import { authentication } from 'wix-members-frontend';
import wixLocation from 'wix-location';

const HUB_BOX = '#html1';
const SOURCE = 'ukag-team';
const ROLE_KEYS = ['expert', 'photo', 'video', 'blog', 'social', 'tube', 'spot', 'org'];
const SHOW_KEYS = ['riat', 'cosford', 'duxford', 'shuttleworth', 'gransden', 'eastbourne', 'clacton', 'wales', 'midlands', 'blackpool', 'southport', 'ayr', 'headcorn'];
// the smaller shows (T.SMALL_SHOW_KEYS in team-demo.js), so a smaller show picked on the Join page is ticked too
const SMALL_SHOW_KEYS = ['abingdon', 'battleproms', 'bristolballoon', 'capel', 'chatsworth', 'cromer', 'eastkirkby', 'elvington', 'englishriviera', 'falmouth', 'ggeorge', 'goodwoodfos', 'goodwoodrevival', 'henstridge', 'heveningham', 'icons', 'jersey', 'laarally', 'lancaster', 'odyssey', 'northcoates', 'popham', 'rochester', 'scarborough', 'sidmouth', 'sleap', 'stowmaries', 'stowwheels', 'swanage', 'sywell', 'victory', 'wallop', 'westonpark', 'weymouth', 'whitby', 'withernsea'];

function keys(value, known) {
  return String(value || '').split(',').map((k) => k.trim()).filter((k, i, all) => known.includes(k) && all.indexOf(k) === i);
}

function joinAsk() {
  const q = wixLocation.query || {};
  return { join: q.join === '1', roles: keys(q.roles, ROLE_KEYS), shows: keys(q.shows, SHOW_KEYS.concat(SMALL_SHOW_KEYS)) };
}

$w.onReady(function () {
  const box = $w(HUB_BOX);

  // Tell the page when someone logs in or out, so it swaps between the log in screen and the hub.
  authentication.onLogin(() => box.postMessage({ source: SOURCE, event: 'refresh' }));
  authentication.onLogout(() => box.postMessage({ source: SOURCE, event: 'refresh' }));

  box.onMessage(async (event) => {
    const m = event.data;
    if (!m || m.source !== SOURCE) return;
    const reply = { source: SOURCE, id: m.id, ok: true };
    try {
      const p = m.payload || {};
      let res;
      switch (m.action) {
        case 'me': res = await getMe(); break;
        case 'prompt':
        case 'login':
          await authentication.promptLogin({ mode: p.mode === 'signup' ? 'signup' : 'login' });
          res = await getMe();
          break;
        case 'logout':
          await authentication.logout();
          res = { ok: true, data: { loggedIn: false } };
          break;
        case 'apply': res = await applyToJoin(p); break;
        case 'upload': res = await uploadTeamPhoto(p); break;
        case 'send': res = await sendTeamWork(p); break;
        case 'cancel': res = await cancelTeamWork(p); break;
        case 'takeDown': res = await askTakeDown(p); break;
        case 'fixed': res = await markChangeMade(p); break;
        case 'profile': res = await saveTeamProfile(p); break;
        default: throw new Error('Unknown request.');
      }
      if (!res.ok) throw new Error(res.error);
      reply.data = res.data;
      if (['me', 'prompt', 'login'].includes(m.action) && reply.data) reply.data.joinAsk = joinAsk();
    } catch (err) {
      reply.ok = false;
      const msg = (err && err.message) || '';
      reply.error = (m.action === 'prompt' || m.action === 'login') && /cancel|closed/i.test(msg)
        ? 'The log in window was closed. Tap log in to try again.'
        : (msg || 'Something went wrong.');
    }
    box.postMessage(reply);
  });
});
