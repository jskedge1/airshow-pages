# Page editors

Each editor is a claude.ai artifact that shows one page and lets Jack edit its text, photos and links,
or remove parts. Edits are saved in that artifact's database, not in this repo.

| Editor | Pages (key: file) | Editor artifact | Slug |
|---|---|---|---|
| `home` | `home`: home.html | https://claude.ai/artifact/JMNsK8mKurpsDFGccxXXZS | `8c83b57b-d18e-4ceb-9431-57b2a8a693d1` |
| `hub` | `my-airshow-hub`: my-airshow-hub.html (visitor view, and a member view with the example data from tools-hub-demo.py), `join-my-airshow-hub`: join-my-airshow-hub.html, `show-day`: show-day.html | https://claude.ai/artifact/A2RY3U8ivomCBR8s3Bt6AY | `49151cb0-e559-4b51-b42b-4de06c97f1b5` |
| `shows-a` | `ayr`, `blackpool`, `clacton`, `cosford`, `duxford`, `eastbourne`, `gransden`: camping-layout/<key>.html | https://claude.ai/artifact/AbwqHdVTpsZuanSPLTDH3j | `4dc353ef-1498-4113-b86d-ee4e0681623e` |
| `shows-b` | `headcorn`, `midlands`, `shuttleworth`, `southport`, `wales`: camping-layout/<key>.html | https://claude.ai/artifact/7bBj5TnZK8N2x82MLPGytW | `355cbadd-7ced-44ba-a7d3-5cc990f6cea3` |

Build an editor with `python3 build.py <home|hub|shows-a|shows-b> <out.html>` and republish its `index.html`. To add pages or a new editor,
add them to `CONFIGS` in build.py (a new editor is a new artifact: declare
`{"db":{"rules":[{"path":"","read":"admin","write":"admin"}]},"downloads":true}` and add a row here).

An editor opens on the page named in its link's hash, for example `.../AbwqHdVTpsZuanSPLTDH3j#duxford` (the page key). The Command Center's Edit this page button uses this. RIAT has no editor: camping-layout/riat.html is built by `previews/big-guide-to-riat-src/golive.py`.

**Show pages (shows-a, shows-b):** each camping-layout page is built from `previews/<show>-new-design-src/live-source.html`. After step 3, make the same text, link and image changes in that show's `live-source.html` (and copy in any new photo), so the next build keeps them. Commit both files together.

## Going live ("put my home page live", "put my Airshow Hub live")

1. Read the editor artifact's `golive/request` (its `pages` lists each page key with changes). For each key read
   `draft/<key>` (text, attr, hide, order, imgs, src) and, for each id in `imgs`, `draftimg/<key>~<id>` (`src` is a data URL).
2. Write each as `{"key": "<key>", "main": <draft/<key>>, "imgs": {"<id>": "<src>"}}` to a file.
3. Build the editor from the current page files (`python3 build.py <editor> editor.html`), then
   `node golive.js editor.html draft.json ../<page file>` for each page. It refuses a draft whose `src` does not match the
   page version inside the editor (someone changed home.html since the draft was made): then tell
   Jack and do not guess.
4. Look at the diff, commit the page file, push to `main`. GitHub Pages serves it about a minute later.
5. Write `golive/done` = `{"at": <ISO time>, "commit": <sha>}` so the editor shows "Last put live".

## When a page is changed any other way

An editor embeds a copy of its page. After changing the page file directly, rebuild its editor
and republish its `index.html` to the artifact, or its saved
drafts will no longer apply. Drafts made on the old version are kept but not loaded.
