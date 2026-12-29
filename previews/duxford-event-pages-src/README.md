# New feature pages (Duxford first)

`python3 build.py` makes `previews/duxford-event-pages.html`, the preview. `WIX=1 python3 build.py` makes `previews/duxford-event-pages-wix.html`,
the version for inside Wix (no stand in header, full picture addresses). Nothing here is live.

- `show.py` settings and words, `build.py` the builder, `event.js` / `event.css` the new page, `sun-map.*` the 3D airfield with the sun dial.
- `live-duxford.html` is a copy of the live page. Copy it again from `camping-layout/duxford.html` on main before a build.
- `undate.py` takes out "last checked" dates. Jack doesn't want them on any page.
- `tools/wix_cdp.py` and `wix_test.py` open the real Wix page in a private Chrome and swap the new page in, so it can be tested with nothing published.


## More than one show

The same builder makes every show's feature pages.

    python3 build.py              Duxford, from show.py
    python3 build.py eastbourne   Eastbourne, from show_eastbourne.py
    WIX=1 python3 build.py eastbourne   the copy for the Wix site

To add a show, copy `show_eastbourne.py` (a seafront show) or `show.py` (an airfield show), then add `live-<show>.html`
(the live page), `<show>-3d.webp`, `sun-map/<show>.json` with six pictures, and `photos-<show>/`. Steps only Duxford needs
are marked `DUX` in `build.py`.
