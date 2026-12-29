# Show feature pages

**Status (29 December 2026):** Duxford, Eastbourne, Cosford and Shuttleworth are finished as private previews. Next is Headcorn, once Jack says so. Nothing is live.

**Build folder:** /Users/jackskedge/airshow-pages-repo/previews/duxford-event-pages-src (its README.md explains the builder)
**Backup:** GitHub branch `duxford-feature-pages` of jskedge1/airshow-pages, last commit made at handover. The main checkout is on `display-team-pages`, where this folder is untracked, so copy into a worktree of the backup branch to commit.
**Private previews (Claude artifacts, owner only):**
- Duxford: slug d7e0ec7f-00a4-48cc-aa0c-2b4bf91abaab, https://claude.ai/artifact/Tf9CnX6C5APBRSaTkvMPnJ
- Eastbourne: slug e8a2cf0f-be55-4e1f-bce2-34b77cc2f111, https://claude.ai/artifact/VjAEKmFjMuTg84Xyj3F5kt
- Cosford: slug 015d4425-7b60-43f7-a4df-098599a9b5e7, https://claude.ai/artifact/1AmjwnvE7FRmWXxd8hoRE6
- Shuttleworth: slug a0679775-3e11-43b5-a84e-75c05a9736ac, https://claude.ai/artifact/LoqGJhBQwoq5HgYncAPnb5
**Skills:** no-slop-web. Agents: airshow-researcher for facts, 3d-builder for 3D. Codex second check after a big change.

## How a show is made
- `build.py <show>` reads `show_<show>.py` (Duxford is `show.py`), `live-<show>.html` (copy of the live page from origin/main:camping-layout/<show>.html), `<show>-3d.webp`, `sun-map/<show>.json` with six pictures, and `photos-<show>/`. Prefix `WIX=1` for the copy that goes in Wix. Run with PYTHONDONTWRITEBYTECODE=1.
- Steps only Duxford needs are marked `DUX` in build.py. Non Duxford shows use body_days, body_watch, body_sun_sea and so on, so an airfield show like Cosford may need the Duxford versions opened up (tickets, wind, flightline). Duxford's output must not change when you do that.
- ORDER and PARTS set the reading order. Every page ends with Next and Previous (flow_nav).
- Test tools: `sh tools/work/setup.sh <scratch folder>` puts them in place. stage.py and stage-eb.py make the copy for the artifact, ifr.py <folder> <width> <js> runs fl.js (flow, dead links, repeated photos, overflow), im.js (broken pictures), lw.js (last way home). crop.sh takes screenshots. wix/t2.py d|m <show> tests inside the real Wix page (its Wix address is <show>airshow except Duxford).
- 3D data for all shows: tools/work/plan/*.js, shows-3d.js, airfield-cutouts.json. The six pictures per show are in artifact 021931fa-c781-4d04-9ace-eef7ee96db89 at img/plan/<show>-0.webp to -5.webp.

## Done
- Duxford: 26 pages. Eastbourne: 25 pages, with the 3D seafront (seafront-3d/, made in Blender) from the Western Lawns past the pier. Jack said the pier looks right.
- Both: Next and Previous, new Accessibility, Weather, What to pack and Getting home pages, his AI pictures (photos/ai-*.webp, reusable), last way home board fixed in the previews.

- Cosford: 25 pages, the model for a one day airfield show (show_cosford.py: TICKETS, BUYING, DAY_STRIP, PAGES, PACK). tools/work/stage-cf.py stages it.
- Shuttleworth: 28 pages, the model for a season of shows on one airfield (show_shuttleworth.py: PICK_NOTE turns on body_tickets_many, LIGHT_ROWS, LIGHT_TITLE, camping in PAGES). tools/work/stage-sw.py stages it. Its live Wix address is /shuttleworthairshows. It uses only Jack's own photos, apart from the live page's credited ones.

## Next steps
1. Headcorn, Little Gransden, Midlands, then Blackpool, Clacton, Southport, Ayr, Wales. Copy show_cosford.py for an airfield, show_eastbourne.py for a seafront.
2. The Mac's disk was nearly full on 29 December 2026 (about 300 MB). Check `df -h /` first and clear up test browser folders as you go.

## Waiting for Jack (don't do without his yes)
- Live Eastbourne page: pier advice, Bandstand seats, fireworks and the Saturday lunchtime plan are wrong there. He has been asked once and did not answer.
- Live last way home board misses some last services, on every show page. Asked once.
- Taking "last checked" dates off the whole live site (undate.py, 119 files). Asked once.
- Putting either guide live. He should try the 3D seafront on his phone first.

- Live Cosford page: the photographer day plan says the sun is behind you at 14:30 (it is about 15:40), and the walking plan gives the 2026 Newport Road closure as if it were for 2027.
- Live Shuttleworth page: the Shuttle bus box on Getting there is blank (a script strips prices), sunsets are about 5 minutes early, the Proms child price should be from £22 (£22 to £25, ages 4 to 16), and it says the hangars are included at most shows, which Shuttleworth only confirms for the Proms.
- Shuttleworth to confirm: Festival of Flight price (event page says from £36, ticket shop says £49 a day), hangar access on show days, wheelchair hire.

## Gotchas
- Never show a "last checked" date. British spelling, no dashes in text, Jack's first person voice, no photo captions, square corners. Transport look only for transport information.
- Never write a claim about Jack that he hasn't made (for example that he isn't paid).
- Official sites first. If it isn't confirmed, say so on the page.
- AI pictures Jack has supplied are fine. Never AI aircraft.
- zip() colour lists, missing live page parts and a show with no `luShows` have each stopped a build or a page before: check the console, and open a page by its address, not only through the menu.
- 3D files are fetched, so test them through a local web server, not file://.
- git push: `git -c credential.helper= -c credential.helper='!gh auth git-credential' push`.
