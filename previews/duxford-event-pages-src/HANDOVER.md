# Show feature pages

**Status (29 December 2026):** Duxford and Eastbourne are finished as private previews. Jack has approved starting Cosford. Nothing is live.

**Build folder:** /Users/jackskedge/airshow-pages-repo/previews/duxford-event-pages-src (its README.md explains the builder)
**Backup:** GitHub branch `duxford-feature-pages` of jskedge1/airshow-pages, last commit made at handover. The main checkout is on `display-team-pages`, where this folder is untracked, so copy into a worktree of the backup branch to commit.
**Private previews (Claude artifacts, owner only):**
- Duxford: slug d7e0ec7f-00a4-48cc-aa0c-2b4bf91abaab, https://claude.ai/artifact/Tf9CnX6C5APBRSaTkvMPnJ
- Eastbourne: slug e8a2cf0f-be55-4e1f-bce2-34b77cc2f111, https://claude.ai/artifact/VjAEKmFjMuTg84Xyj3F5kt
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

## Next steps
1. Cosford, as a private preview (new artifact, private). See the order below.
2. Then Shuttleworth, Headcorn, Little Gransden, Midlands, then Blackpool, Clacton, Southport, Ayr, Wales. RIAT is left out, it has its own guide.

### Cosford
1. Copy the live page: `git show origin/main:camping-layout/cosford.html > live-cosford.html`. Wix page: ukairshowguide.co.uk/cosfordairshow.
2. Send airshow-researcher for official facts (cosfordairshow.co.uk first, then its ticket shop and the RAF Museum Midlands): 2027 date, tickets, parking, trains, access, rules, what is allowed, what is nearby. Say what is 2026 only and what isn't confirmed.
3. List the live page's sections, photos, Get creative ideas and quick answers (they must match show_cosford.py exactly or the build stops).
4. Photos: Jack's own, in /Volumes/Jacks Drive/Skedge Media/site/img/cosford-2023 to cosford-2026 and /Volumes/Jacks Drive/Airshows/RAF Cosford*. Match each photo to its title. No photo twice on a page.
5. Write show_cosford.py, build, look at every page on computer and phone, run the tools, test in Wix, Codex check, make the private artifact, commit and push to the backup branch.

## Waiting for Jack (don't do without his yes)
- Live Eastbourne page: pier advice, Bandstand seats, fireworks and the Saturday lunchtime plan are wrong there. He has been asked once and did not answer.
- Live last way home board misses some last services, on every show page. Asked once.
- Taking "last checked" dates off the whole live site (undate.py, 119 files). Asked once.
- Putting either guide live. He should try the 3D seafront on his phone first.

## Gotchas
- Never show a "last checked" date. British spelling, no dashes in text, Jack's first person voice, no photo captions, square corners. Transport look only for transport information.
- Never write a claim about Jack that he hasn't made (for example that he isn't paid).
- Official sites first. If it isn't confirmed, say so on the page.
- AI pictures Jack has supplied are fine. Never AI aircraft.
- zip() colour lists, missing live page parts and a show with no `luShows` have each stopped a build or a page before: check the console, and open a page by its address, not only through the menu.
- 3D files are fetched, so test them through a local web server, not file://.
- git push: `git -c credential.helper= -c credential.helper='!gh auth git-credential' push`.
