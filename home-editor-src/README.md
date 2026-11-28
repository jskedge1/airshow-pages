# Home Page Editor

The Home Page Editor is a claude.ai artifact (https://claude.ai/artifact/JMNsK8mKurpsDFGccxXXZS,
slug `8c83b57b-d18e-4ceb-9431-57b2a8a693d1`). It shows `home.html` and lets Jack edit its text,
photos and links, or remove parts. Edits are saved in the artifact's database, not in this repo.

## Going live ("put my home page live")

1. Read the artifact's database: `draft/main` (text, attr, hide, order, imgs, src) and, for each
   id in `imgs`, `draftimg/<id>` (`src` is a data URL). Check `golive/request` exists.
2. Write them as `{"main": <draft/main>, "imgs": {"<id>": "<src>"}}` to a file.
3. Build the editor from the current `home.html` (`python3 build.py ../home.html`), then
   `node golive.js draft.json ../home.html`. It refuses a draft whose `src` does not match the
   page version inside the editor (someone changed home.html since the draft was made): then tell
   Jack and do not guess.
4. Look at the diff, commit `home.html`, push to `main`. GitHub Pages serves it about a minute later.
5. Write `golive/done` = `{"at": <ISO time>, "commit": <sha>}` so the editor shows "Last put live".

## When home.html is changed any other way

The editor embeds a copy of `home.html`. After changing `home.html` directly, rebuild the editor
(`python3 build.py ../home.html`) and republish its `index.html` to the artifact, or its saved
drafts will no longer apply. Drafts made on the old version are kept but not loaded.
