// Page code for /blog (Airshow Blog, under Community).
// The page is the Wix Blog app's own Blog page, reused so the site stays inside the
// 100 page limit. Hide or delete the blog feed on it and add ONE HTML embed, stretched
// full width, set to Website address:
//   https://jskedge1.github.io/airshow-pages/airshow-blog.html
// Set BLOG_BOX below to that embed's ID (html1 if it is the first one on the page).
//
// The page sits in a normal box and grows to its full height through fit-frame.js.
// The box cannot see the site address, so a shared link such as
// /blog?post=how-to-plan-your-first-airshow-day is passed in here and the post opens.
// Posts written in the Wix Blog app load into the page by themselves.
import wixLocation from 'wix-location';

const BLOG_BOX = '#html1';

$w.onReady(function () {
  const post = wixLocation.query.post;
  if (!post) return;
  const box = $w(BLOG_BOX);
  // Send it a few times in case the page in the box is still loading.
  [800, 2000, 4000].forEach(function (ms) {
    setTimeout(function () { box.postMessage({ source: 'ukag-blog', post: String(post) }); }, ms);
  });
});
