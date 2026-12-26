/* The Big Guide to RIAT: keep every tab inside ukairshowguide.co.uk/riat (17 Dec 2026).
   golive.py adds this to every live guide page. On the Wix site the airshow-page element draws the guide
   in its shadow root; this swaps the page in place by changing the element's src, and keeps the address
   on the Wix site (/riat, /riat?page=camping/index, /riat?page=camping/stonehenge-campsite ...).
   Opened on its own from GitHub it does nothing, so the links work as before. */
(function () {
  var GH = "https://jskedge1.github.io/airshow-pages/big-guide-to-riat/";
  // Pages that have their own Wix page (19 Dec 2026): their links go straight to that page on the site
  var SITE = "https://www.ukairshowguide.co.uk";
  var OWN = { "index": "/riat", "what-we-know": "/riat-what-we-know", "still-to-come": "/riat-still-to-come",
    "already-booked": "/riat-already-booked", "camping/index": "/riat-camping", "camping/aircraft": "/riat-aircraft",
    "camping/stockbridge-view": "/riat-stockbridge-view", "camping/stonehenge-campsite": "/riat-stonehenge-campsite" };
  function ownHref(href) {
    var u;
    try { u = new URL(href, GH); } catch (e) { return null; }
    if (u.href.indexOf(GH) !== 0) return null;
    var p = u.pathname.slice(new URL(GH).pathname.length).replace(/\.html$/, "") || "index";
    return OWN[p] ? SITE + OWN[p] + u.hash : null;
  }
  function relinkOwn(scope) {
    Array.prototype.forEach.call(scope.querySelectorAll("a[href]"), function (a) {
      if (a.target === "_blank" || a.hasAttribute("data-own")) return;
      var w = ownHref(a.getAttribute("data-gh") || a.href);
      if (!w) return;
      a.setAttribute("data-own", "1");
      a.setAttribute("href", w);
      a.setAttribute("target", "_top");
    });
  }
  var b = document.body, root = b && b.getRootNode && b.getRootNode(), host = root && root.host;
  if (!host || !/^airshow-page$/i.test(host.tagName) || host.hasAttribute("auto")) {
    // shown in an HTML embed on its own Wix page: every guide link opens the guide's Wix page
    var framed = false;
    try { framed = window.top !== window; } catch (e) { framed = true; }
    if (framed && b) relinkOwn(document);
    return;
  }
  relinkOwn(root);
  var OK = /^(?:camping\/)?[a-z0-9-]+$/;

  function pageOf(href) {
    var u;
    try { u = new URL(href, GH); } catch (e) { return null; }
    var p;
    if (u.href.indexOf(GH) === 0) p = u.pathname.slice(new URL(GH).pathname.length).replace(/\.html$/, "") || "index";
    else if (u.origin === location.origin && u.pathname === location.pathname) p = u.searchParams.get("page") || "index";
    else return null;
    return OK.test(p) ? { p: p, h: u.hash.slice(1) } : null;
  }
  function wixUrl(p) { return location.pathname + (p === "index" ? "" : "?page=" + p); }

  // links in the page now show the Wix address (so a new tab or a shared link stays on the site)
  Array.prototype.forEach.call(root.querySelectorAll("a[href]"), function (a) {
    if (a.target === "_blank" || a.hasAttribute("data-gh")) return;
    var t = pageOf(a.href);
    if (!t || a.href.indexOf(GH) !== 0) return;
    a.setAttribute("data-gh", a.href);
    a.setAttribute("href", location.origin + wixUrl(t.p) + (t.h ? "#" + t.h : ""));
  });

  if (host.__riatNav) return;
  host.__riatNav = true;
  var home = host.getAttribute("src") || GH + "index.html";
  host.__riatPage = (pageOf(home) || { p: "index" }).p;
  if (home.indexOf(GH) !== 0) host.__riatPage = "index";

  function srcFor(p) { return p === "index" ? home : GH + p + ".html"; }
  function scrollToAt(h) {
    var el = h && root.getElementById(h);
    var y = el ? el.getBoundingClientRect().top + window.pageYOffset - 90 : 0;
    window.scrollTo(0, Math.max(0, y));
  }
  function go(t, push) {
    if (push) history.pushState({ riat: t.p }, "", wixUrl(t.p));
    if (t.p === host.__riatPage) { scrollToAt(t.h); return; }
    host.__riatPage = t.p;
    host.__riatAt = t.h || "";
    host.__riatMoved = true;
    host.setAttribute("src", srcFor(t.p));
  }

  host.addEventListener("airshow-page-ready", function () {
    if (!host.__riatMoved) return;
    host.__riatMoved = false;
    b = root.querySelector(".ae-body");
    var at = host.__riatAt;
    scrollToAt(at);
    setTimeout(function () { scrollToAt(at); }, 400); // again once photos have taken their space
  });
  host.addEventListener("airshow-page-failed", function () {
    location.href = srcFor(host.__riatPage);
  });

  root.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("data-own")) return;
    var t = pageOf(a.getAttribute("data-gh") || a.href);
    if (!t) return;
    e.preventDefault();
    go(t, true);
  });

  window.addEventListener("popstate", function () {
    var p = new URLSearchParams(location.search).get("page") || "index";
    if (OK.test(p)) go({ p: p, h: "" }, false);
  });

  // arriving on /riat?page=... (a shared link, a refresh or a new tab)
  var start = new URLSearchParams(location.search).get("page");
  if (start && OK.test(start) && start !== host.__riatPage) {
    b.style.visibility = "hidden";
    setTimeout(function () { go({ p: start, h: location.hash.slice(1) }, false); }, 0);
  }
})();
