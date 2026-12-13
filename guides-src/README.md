# Planning guides look

The planning guides linked from `visitor-planning-guides.html` share one look.

- `guide.css` is the shared style for the eight `first-airshow-*` guides. Change it here, then run `python3 guides-src/build.py`.
- `build.py` only refreshes the style block on pages already converted, so edit the words directly in each page.
- `typepass.py` puts an older page into Barlow with square corners. Run it once per page.
- `edits.py` is a small find and replace helper that says when wording is not found.

`public-transport.html` and `questions-and-answers.html` are built from `public-transport-src/` and `qa-src/`. Change the source as well as the page. `public-transport-src/fixes.json` holds wording that has moved on since the show pages were written.
