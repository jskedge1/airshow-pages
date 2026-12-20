// Page code for /business-booking (the private page where a business agrees, pays and sends artwork).
// People only get here from the link in their email: /business-booking?b=UKAG-2027-XXXX&t=the private code
// The page has ONE HTML embed, set to Website address:
//   https://jskedge1.github.io/airshow-pages/traders/booking.html
// Its ID must be html1 (click the embed, Properties panel). Change BOOKING_BOX below if it is different.
// Hide this page from search engines and menus. Leave it open to everyone: the private code is the key.
import { getBooking, agreeTerms, uploadArtwork, sendArtwork } from 'backend/business.web';
import wixLocation from 'wix-location';

const BOOKING_BOX = '#html1';
const SOURCE = 'ukag-traders';

// Some email apps copy the link with "&amp;" in place of "&", so "t" arrives as "amp;t".
// Read the part either way.
function fromLink(name) {
  const query = wixLocation.query || {};
  for (const k of Object.keys(query)) {
    if (k.replace(/^(amp;)+/, '') === name) return String(query[k] || '').trim();
  }
  return '';
}

$w.onReady(function () {
  const box = $w(BOOKING_BOX);
  // The code stays here and goes only to the backend. The embedded page never sees it.
  const key = { reference: fromLink('b'), token: fromLink('t') };

  box.onMessage(async (event) => {
    const m = event.data;
    if (!m || m.source !== SOURCE) return;
    const reply = { source: SOURCE, id: m.id, ok: true };
    try {
      const p = Object.assign({}, m.payload, key);
      let res;
      switch (m.action) {
        case 'booking': res = await getBooking(key); break;
        case 'agree': res = await agreeTerms(p); break;
        case 'upload': res = await uploadArtwork(p); break;
        case 'artwork': res = await sendArtwork(p); break;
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
