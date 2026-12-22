// Page code for /my-profile (My Profile: one profile with a tab for every part of the site the member has signed up to).
// The page has ONE HTML embed, set to Website address:
//   https://jskedge1.github.io/airshow-pages/my-profile.html
// Its ID must be html1. Change PROFILE_BOX below if it is different.
// The backend web module is backend/profile.web.js (velo/backend/profile.web.js in the repository).
// One log in for the whole site (15 Dec 2026). Other pages send people to
//   /my-profile?tab=hub|forum|volunteer|trader|settings|admin&auth=login|signup
// The embed cannot see the Wix address, so this code adds the tab to every 'me' and 'login' answer as openTab,
// and when auth=login or auth=signup is in the address and nobody is logged in, it opens the Wix member window
// straight away. After a log in, onLogin tells the embed to load the profile again.
import { getMyProfile, saveProfile, uploadPhoto, savePrivacy } from 'backend/profile.web';
import { getMyCare, sayMyAge, askMyParent, seeParentLink, answerParentLink } from 'backend/care.web';
import { authentication } from 'wix-members-frontend';
import wixLocation from 'wix-location';

const PROFILE_BOX = '#html1';
const SOURCE = 'ukag-profile';
const TABS = ['hub', 'forum', 'volunteer', 'trader', 'settings', 'admin'];

function openTab() {
  const t = String((wixLocation.query || {}).tab || '').toLowerCase();
  return TABS.includes(t) ? t : '';
}

function parentLink() {
  return String((wixLocation.query || {}).parent || '');
}

$w.onReady(function () {
  const box = $w(PROFILE_BOX);

  authentication.onLogin(() => box.postMessage({ source: SOURCE, event: 'refresh' }));
  authentication.onLogout(() => box.postMessage({ source: SOURCE, event: 'refresh' }));

  // ?auth=login or ?auth=signup from a log in or join button elsewhere on the site
  const auth = String((wixLocation.query || {}).auth || '').toLowerCase();
  if ((auth === 'login' || auth === 'signup') && !authentication.loggedIn()) {
    authentication.promptLogin({ mode: auth }).catch(() => {});
  }

  box.onMessage(async (event) => {
    const m = event.data;
    if (!m || m.source !== SOURCE) return;
    const reply = { source: SOURCE, id: m.id, ok: true };
    try {
      const p = m.payload || {};
      let res;
      switch (m.action) {
        case 'me': res = await getMyProfile(); break;
        case 'login':
          await authentication.promptLogin({ mode: p.mode === 'signup' ? 'signup' : 'login' });
          res = await getMyProfile();
          break;
        case 'logout':
          await authentication.logout();
          res = { ok: true, data: { loggedIn: false } };
          break;
        case 'save': res = await saveProfile(p); break;
        case 'photo': res = await uploadPhoto(p); break;
        case 'privacy': res = await savePrivacy(p); break;
        // age, and the parent check for under 18s
        case 'care': res = await getMyCare(); break;
        case 'sayAge': res = await sayMyAge(p); break;
        case 'askParent': res = await askMyParent(p); break;
        // a parent opening /my-profile?parent=... from their email
        case 'parentSees': res = await seeParentLink({ link: parentLink() }); break;
        case 'parentAnswers': res = await answerParentLink({ link: parentLink(), answer: p.answer, adult: p.adult }); break;
        case 'go':
          wixLocation.to(String(p.url || '/'));
          res = { ok: true, data: {} };
          break;
        default: throw new Error('Unknown request.');
      }
      if (!res.ok) throw new Error(res.error);
      reply.data = res.data;
      if ((m.action === 'me' || m.action === 'login') && reply.data) { reply.data.openTab = openTab(); reply.data.parentLink = !!parentLink(); }
    } catch (err) {
      reply.ok = false;
      const msg = (err && err.message) || '';
      reply.error = m.action === 'login' && /cancel|closed/i.test(msg)
        ? 'The log in window was closed. Tap log in to try again.'
        : (msg || 'Something went wrong.');
    }
    box.postMessage(reply);
  });
});
