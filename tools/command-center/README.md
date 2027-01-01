# Command Center live sync

Keeps Jack's private Command Center app (a Claude artifact) up to date with this website.

## How it works

1. Something changes on `main`: a push, a YouTube update, or the 3-hourly safety check.
2. `.github/workflows/command-center-sync.yml` runs `node tools/command-center/sync.mjs`.
3. `sync.mjs` does three things:
   - It exports every live page as a note (`export_site.py`, the same script the AIOS uses).
   - It builds the page graph (`build.mjs`).
   - It reads the 2027 dates from `home.html`, recent changes from the git log, and the latest videos from `youtube/videos.json`.
4. It saves two items to the Wix CMS collection **CommandCenterLive**. Only site admins can read or write it.
   - `live` holds the graph, dates, changes and videos.
   - `notes` holds the page notes.
   - Both are gzip-compressed JSON stored as base64.
5. The Command Center checks that collection through Jack's Wix connector every 5 minutes. When the site commit is new, it downloads the update and refreshes.

If the `live` item already has the current commit, nothing is sent.

## One-time setup

The workflow needs a Wix API key saved as the repository secret `WIX_API_KEY`.

- Create the key in Wix under **API Keys** with the **Wix Data** permission for this site.
- Save it on GitHub under **Settings > Secrets and variables > Actions**.

Until the secret is there, the workflow logs a line and does nothing.

## Run by hand

```
node tools/command-center/sync.mjs --dry-run      # build only, print sizes
WIX_API_KEY=... node tools/command-center/sync.mjs --force
```

Each Wix item must stay under 500 KB. They are currently about 55 KB and 106 KB.

Private notes (business, voice, skills) never come here. They stay in the AIOS repo and in the artifact's own snapshot.
