# Page editors

Each editor is a claude.ai artifact that shows one page and lets Jack edit its text, photos and links,
or remove parts. Edits are saved in that artifact's database, not in this repo.

| Page | Editor artifact | Slug | Build |
|---|---|---|---|
| `home.html` | https://claude.ai/artifact/JMNsK8mKurpsDFGccxXXZS | `8c83b57b-d18e-4ceb-9431-57b2a8a693d1` | `python3 build.py ../home.html "Home Page"` |
| `my-airshow-hub.html` | https://claude.ai/artifact/A2RY3U8ivomCBR8s3Bt6AY | `49151cb0-e559-4b51-b42b-4de06c97f1b5` | `python3 build.py ../my-airshow-hub.html "Airshow Hub"` |

To add an editor for another page: build it with `build.py <page> "<Title>" <out.html>`, publish the output as a
new artifact, declare `{"db":{"rules":[{"path":"","read":"admin","write":"admin"}]},"downloads":true}`, and add a row here.

## Going live ("put my home page live", "put my Airshow Hub live")

1. Read the artifact's database: `draft/main` (text, attr, hide, order, imgs, src) and, for each
   id in `imgs`, `draftimg/<id>` (`src` is a data URL). Check `golive/request` exists.
2. Write them as `{"main": <draft/main>, "imgs": {"<id>": "<src>"}}` to a file.
3. Build that page's editor from the current page file (the Build column above, output `index.html`), then
   `node golive.js draft.json ../<page file>`. It refuses a draft whose `src` does not match the
   page version inside the editor (someone changed home.html since the draft was made): then tell
   Jack and do not guess.
4. Look at the diff, commit the page file, push to `main`. GitHub Pages serves it about a minute later.
5. Write `golive/done` = `{"at": <ISO time>, "commit": <sha>}` so the editor shows "Last put live".

## When a page is changed any other way

An editor embeds a copy of its page. After changing the page file directly, rebuild its editor
and republish its `index.html` to the artifact, or its saved
drafts will no longer apply. Drafts made on the old version are kept but not loaded.
