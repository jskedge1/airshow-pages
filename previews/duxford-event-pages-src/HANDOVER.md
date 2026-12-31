# Show feature pages

**Status (29 December 2026):** Duxford, Eastbourne, Cosford, Shuttleworth and Headcorn are finished as private previews. On 30 December 2026 Jack said "make the rest of the pages", so the last seven can be built one after another without asking again. Nothing is live, and nothing goes live without his yes.

**Build folder:** /Users/jackskedge/airshow-pages-repo/previews/duxford-event-pages-src (its README.md explains the builder)
**Backup:** GitHub branch `duxford-feature-pages` of jskedge1/airshow-pages, last commit made at handover. The main checkout is on `display-team-pages`, where this folder is untracked, so copy into a worktree of the backup branch to commit.
**Private previews (Claude artifacts, owner only):**
- Duxford: slug d7e0ec7f-00a4-48cc-aa0c-2b4bf91abaab, https://claude.ai/artifact/Tf9CnX6C5APBRSaTkvMPnJ
- Eastbourne: slug e8a2cf0f-be55-4e1f-bce2-34b77cc2f111, https://claude.ai/artifact/VjAEKmFjMuTg84Xyj3F5kt
- Cosford: slug 015d4425-7b60-43f7-a4df-098599a9b5e7, https://claude.ai/artifact/1AmjwnvE7FRmWXxd8hoRE6
- Shuttleworth: slug a0679775-3e11-43b5-a84e-75c05a9736ac, https://claude.ai/artifact/LoqGJhBQwoq5HgYncAPnb5
- Headcorn: slug 79b6f76a-e695-4f32-8482-e9b130592aa4, https://claude.ai/artifact/G2jRQtZa3BykUDk9EbEN9R
- Little Gransden: slug cb851d87-4c57-4574-ac87-14803fe737eb, https://claude.ai/artifact/S8dRA48u8eLg2AWuf9sYm8
- Midlands: slug d5bcc7a0-f7b1-4957-9d2f-7f24c88a0e40, https://claude.ai/artifact/TPokbQ8az8JiiB5gkiRH5h
- Blackpool: slug e47ab744-6432-45b3-8cec-982c5535de92, https://claude.ai/artifact/VDPZxY37KGDxpeRdfBspyP
- Clacton: slug fbe4c268-fcfb-4b4b-bfa0-d723f8650723, https://claude.ai/artifact/Y75sBoMPuR4iqHZAA6WsZc
- Southport: slug 2d7b663b-5d95-4f18-8a17-47165ce9ce6f, https://claude.ai/artifact/6ckHQzibwH8UhHBkqsLgcn
- Ayr: slug 32526de4-cb4b-44c2-b3b5-6151b3b7dac5, https://claude.ai/artifact/7DQorQhG4kZqcP4LiQRHZv
- Wales: slug e4d5dbdc-67dc-4f40-aca3-1ec5997cf0c4, https://claude.ai/artifact/VFwTp7FHyGyV1RHDNJFjsh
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
- Headcorn: 29 pages, the model for a weekend show (show_headcorn.py: DAY_STRIP, PICK_DAY, SHOW_SUN, GLANCE on the line-up, PAGES for arrivals day, camping, seats and the ground show). tools/work/stage-hc.py stages it and copies pictures from Wix's store, which the preview can't load. Its live Wix address is /headcorn-air-show. Jack has no Headcorn photos, so the aircraft are his from other shows.

- Little Gransden: 25 pages, one day airfield show (show_gransden.py). All his own photos from the 2026 show. The organiser's information pages are down, so rules and parking say 2026. TIDY_CHECKED takes out "when I last checked".
- Midlands: 29 pages, balloon weekend (show_midlands.py). Prices read from the official shop, which only shows them in a browser. Balloon pictures are cut from his own 3D view (photos-midlands), as he has no balloon photos.
- Blackpool, Clacton and Southport: 25 pages each. `seaside.py` holds what every free seaside show shares, and each show file gives it its own words. Seafront pictures are his AI pictures, aircraft are his photos with only sky behind them. Southport 2027 is the Armed Forces Day National Event on Saturday 26 June, with only parts of the air show confirmed.
- Ayr and Wales: 26 pages each, also from `seaside.py`. burnsmuseum.org.uk now lands on a payday loan site, so never link to it.

**Quicker tools (30 Dec 2026):** `ship.sh <show> <folder> "<words>" "<finished shows>"` builds, stages, slims and tests the preview copy. `go.sh <show> <folder> "<words>"` builds, stages and runs every test at once. `slim.py <folder>` folds small pictures into the page so the preview has about 70 files, not 140. `codex.sh <show> "<facts>"` runs the second check. `mk.py <show> "<Name>" 2027-8-29` prints the sun times and writes sun-map/<show>.json with the photo points as pins. `ptext.py live-<show>.html <panel>` prints a panel's words. `imp.sh` turns one of his photos into a webp. `sheet.sh` and `mont.sh` picture several pages side by side. `same.sh` checks the finished guides are unchanged. `backup.sh "<message>"` copies, commits and pushes the backup (check its worktree path first).

## Next steps
1. All twelve guides are built and in private previews (RIAT and Hampshire are left out on purpose). Nothing is live. Next is Jack's yes before any of them go on the site.
2. When all are done: one short summary with every link, what isn't confirmed, and the live page faults found.

## Faults on the live pages found while building the last seven (for the final summary)
- Little Gransden: the ticket table leaves out the £20 motorcycle ticket and the £100 VIP ticket. The early bird date on the booking page (Monday 24 August) doesn't fit 2027.
- Shuttleworth preview: gransden_corsair is a Spartan Executive (NC17633), not a naval fighter. Its picture description needs changing.
- Midlands: the live page doesn't have the Slipstream Enclosure price (£50 a day, £150 for three) or the balloon times given to the pilots.
- Clacton: the live page says the sun is behind you from about 17:00 on the promenade. It is off to the side from about 16:40, and behind you from about 16:15 only on the West Greensward.

## Faults on the live pages found while making the maps (30 December, not fixed)
- Shuttleworth: hotel miles are measured from about 0.9 miles east of the airfield.
- Duxford: Red Cow Chrishall 5.5 should be 4.3, Travelodge Cambridge Central 8.3 should be 6.8, Premier Inn Saffron Walden 6.7 should be 7.8, Cambridge club site 4.1 should be 5.0.
- Headcorn: Little Silver 7 should be 4.9, Holiday Inn Maidstone Sevenoaks 20 should be 16.5, School House Farm 1.5 should be 2.8, Go Glamp 1.8 should be 0.8, Westover 2.7 should be 1.5. Little Gransden is out by up to about a mile.
- Blackpool: Pipers Height is on Peel Road and takes families, not adults only at Weeton (3.7 miles, not 7). Newton Hall is in Staining (2.3, not 5), Ream Hills is at Weeton (4.6, not 10), Stanley Villa Farm is at Greenhalgh (5.8, not 12).
- Clacton: the second Premier Inn is at Weeley. Wales: Holiday Inn Express Swansea East is at Llandarcy, not Llansamlet. Swansea Marriott and Tudor Park are now Delta Hotels by Marriott.
- Cosford: Severn Gorge Park is adults only, so that one is right. Travelodge calls its hotel Telford, not Telford Central. Southport: the Premier Inn phone number differs from the official one. Ayr: the Western House Hotel website is fine.
- Pictures of the wrong place: five Little Gransden ones on Headcorn, one Old Warden one on Midlands, one RIAT campsite on Little Gransden.

## Fact check, 30 December 2026 (council; Codex was out of allowance, so four fresh Claude researchers, every point then checked on the official page)
- Put right: Eastbourne Pier closed (council prohibition notice, no reopening date: look again before the guide goes live), Shuttleworth shuttle £10 return, Duxford permits only at the two Big Air Shows, Gransden 2026 times labelled, Cosford museum booking recommended and not required, Wales scooter hire by email and the Civic Centre Changing Places warning, sun times on the Wales, Clacton and Gransden maps matched to the 2027 tables, no "last checked" wording on any guide.
- Checked and right, so leave them: Cosford Gate 4 at about 18:00 and Gate 2 from about 13:00 (rafairshow.co.uk FAQ), Midlands gates (public opening times on midlandsairfestival.com/exhibitors.html), Headcorn P-47 and free Friday for veterans and schools (headcornairshow.com/futures), Ayr beach closed on show days (official FAQ), Clacton's Carnarvon Road car park closing on 18 January 2027 (tendringdc.gov.uk).
- Ask Jack: Midlands says the guide is working with the festival, and also says it isn't affiliated with it.

## Recipe for one show (about an hour the first time, much less after)
1. Copy the live page: `git show origin/main:camping-layout/<show>.html > live-<show>.html`. List its panels, ids (sgWind, calGrid, phShows, photoMap, wwMap, stayGroups, luShows, dayplan), data-topics, quick answers and headings, and read the text of each panel.
2. Facts: one airshow-researcher agent per show, official sites only, report under 1,100 words. Run the next show's researcher while building this one. Check anything where two official pages disagree yourself.
3. Pick the nearest model: Little Gransden = show_cosford.py (one day, airfield). Midlands = show_headcorn.py (weekend, airfield). Blackpool, Clacton, Southport, Ayr, Wales = show_eastbourne.py (free seafront show), leaving out SEA_SPOTS and the 3D seafront, which is Eastbourne only.
4. PATH is the show's real Wix address. Look up the slug in links.js at the repo root and check it loads, then add it to the address map in tools/work/wix/t2.py.
5. 3D map: read_file the six pictures (img/plan/<show>-0.webp to -5.webp) from artifact 021931fa-c781-4d04-9ace-eef7ee96db89, copy to sun-map/, and make sun-map/<show>.json from airfield-cutouts.json plus the ts and photo points (pt) in tools/work/plan/<show>.js, as sun-map/headcorn.json does. Work out sun times with the formula in sun-map.js. <show>-3d.webp is a crop of one of them (towebp.py out width with a crop box).
6. Photos: Jack's own only, neutral alt text that never claims a place they weren't taken. No repeats on one page (the build stops if there are). Folders by Chris Murgatroyd and Morgan Fannin are not Jack's. Look closely at German fighters: no photo with a swastika showing.
7. `python3 build.py <show>`, then `WIX=1 python3 build.py <show>`.
8. Look at every page at 1366 wide and the main ones at 390. Common faults: an odd box left on its own row, a repeated photo, an empty box, a heading missing over the live page's own tool, a "Choose a show" with one show, text that disagrees with the sun dial.
9. Tests: `sh setup.sh <scratch folder>` once, then `python3 stage-any.py <show> <folder> "<Show name in month year>"`, `sh console.sh <folder>` (must print nothing), ifr.py with fl.js at 390 and im.js at 1200, wix/t2.py d and m. Run them side by side, each with a different width or folder.
10. Codex read only check with the confirmed facts in the brief. It reads the live page as the source, so ignore points that the official site settles.
11. Create the private preview with publish_files: the files list is written to <folder>-publish.json (up to 256 files). Then rebuild the finished shows and diff them, copy to the backup worktree, commit, push, and update this file, its copy in Jacks Drive/Uk Airshow Guide/_Site Projects, and the memory.

## Waiting for Jack (don't do without his yes)
He has been told about all of these. Don't ask again unless he brings one up.
- Live Eastbourne page: pier advice, Bandstand seats, fireworks and the Saturday lunchtime plan are wrong there. He has been asked once and did not answer.
- Live last way home board misses some last services, on every show page. Asked once.
- Taking "last checked" dates off the whole live site (undate.py, 119 files). Asked once.
- Putting either guide live. He should try the 3D seafront on his phone first.

- Live Cosford page: the photographer day plan says the sun is behind you at 14:30 (it is about 15:40), and the walking plan gives the 2026 Newport Road closure as if it were for 2027.
- Live Shuttleworth page: the Shuttle bus box on Getting there is blank (a script strips prices), sunsets are about 5 minutes early, the Proms child price should be from £22 (£22 to £25, ages 4 to 16), and it says the hangars are included at most shows, which Shuttleworth only confirms for the Proms.
- Live Headcorn and Duxford pages: photo p-258ffc8d6e9ce6 (Buchón taking off) shows a swastika on the tail, and Headcorn has it in Kids' Corner. The Duxford preview uses it too. The Headcorn preview has the head on photo in its place.
- Live credit script: the WZ-RR Spitfire (a0546b_3cbe994f) is credited to Chris Murgatroyd, but the original in Airshows/Old Gransden 2026 is from Jack's D500 with his name in the file. Ask Jack before changing previews/photo-credits-src/names.json.
- Live Headcorn page: the west end sun advice is wrong for the afternoon. Headcorn to confirm: price for children aged 6 and over, bringing your own food, chairs, payments, museum on show days.
- Shuttleworth to confirm: Festival of Flight price (event page says from £36, ticket shop says £49 a day), hangar access on show days, wheelchair hire.

## The design to follow (Jack, 30 December)
- Duxford is the master design for every guide. Seaside shows also follow Eastbourne for the Seafront page.
- Front page: nine large boxes, three across, on every guide. The builder adds Getting home as the ninth on airfield shows and stops if the boxes don't fill the rows.
- Every Tickets page starts with the yellow box (GLANCE 'tickets'), and every Your days page with "What you pay for" (GLANCE 'your-days').
- Seafront pages without a 3D model use body_seafront_map in build.py: spots, tides, map, other ways to see it. The words are sea_line, sea_ways and sea_boat in each show file. The spots and tides come from the live page. Eastbourne and Blackpool have the 3D seafront.
- Run the Wix tests (wix/t2.py) for different shows on different ports, or they answer for each other.

- Blackpool in 3D (30 December): seafront-3d-blackpool/ has the model, its own viewer, the Blender script and NOTES.md. It shares three-lite.js with Eastbourne. The settings are at the end of show_blackpool.py (SEA_3D and SEA_SPOTS). shut() clears the sand between the piers while it's closed for the flying. tools: wix/cdp.py based screenshots at every tide, served on a local port.
- Where to stay on a map (30 December): all 12 guides have it. stay-map/places.json holds the positions (from postcodes and official pages; 'on site' marks a place on the showground). Each show file has STAY_BASES, STAY_PICKS, STAY_LINE, STAY_MID or STAY_ON, and where it helps STAY_SHOWS with STAY_ASK, STAY_OFF (what is only in the list and why) and STAY_SHORT. After changing a town run `python3 stay-map/work/get_osm.py <temp folder>` if you have no road files, then `python3 stay-map/make_map.py <show> <temp folder>/<show>.json`; it says LOOK AT if names touch or a pin is in the sea (try another random.seed). The build stops if the towns and the map disagree. Links come from the live list, and the miles in the list are rewritten from the map. Only places on the live list go on it.
- Pictures (Jack's rule, 30 December): a real photo goes on a guide only if it comes from a folder of that same show, aircraft in the sky too. photo_library.json lists the picked photos with their source files, photo_sources.json the same for older ones, and photo_rules.py puts them in: PAGE (top of each page), TIP (beside a photo tip, only if it shows it), GALLERY (the photo page), FRONT (the big ones on the front page), TOPIC (his AI pictures by subject). No match means no picture. The build stops if anything else turns up. The only exception is the Kids' Corner spotting game, which needs a picture to tell the aircraft by.
- Photo page (30 December): Duxford, Eastbourne, Cosford, Shuttleworth, Little Gransden, Midlands and Blackpool have "Photos from ..." under Photography, and the big photos near the top of the front page. Headcorn, Clacton, Southport, Ayr and Wales have no photo folder, so they use his AI pictures and have no photo page until he has photos.
- Midlands and Blackpool photos are by Chris Murgatroyd, and some of Shuttleworth's are by him and Morgan Fannin. Ask Jack to check they are happy before any go live. They are left out of the public GitHub backup (tools/work/not-in-backup.txt); python3 tools/work/photo_library.py remakes them.
- Live page fixes: branch live-page-fixes, not pushed and not merged. The list is in previews/live-page-fixes.md. When it goes live, copy the live pages here again and check show_blackpool, show_clacton and show_wales REPLACEMENTS and the hotel names in stay-map/places.json.
- Live fault: Shuttleworth's hotel miles are measured from about 0.9 miles east of the airfield, so they are up to 0.9 miles out. Put right in the preview only.

## Gotchas
- Box hover (Jack, 30 December): information boxes on every guide turn faded navy (#CBD5DE) with a small lift, and heading boxes (.s6, .gh-s6) have no coloured side line. Both are in event.css, so every rebuild has them. A new kind of pale card needs adding to the last hover rule there. Dark cards such as .xf-hero stay out, or their white text can't be read.
- Jack also edits previews from inside the page. Read the live index.html and compare it before replacing it.
- The backup worktree was at /private/tmp/claude-501/s/200433823892/scratchpad/wtd. If it has gone, make a new one with `git worktree add <scratch>/wtd duxford-feature-pages` (never switch branch in the main checkout, other chats share it).
- An rm with a shell variable in its path gets blocked. Write the full path, or don't delete.
- Screenshot names ignore capitals, so eA.png and ea.png are the same file.
- Say "updated the preview", not "published". Don't ask Jack about git.
- REPLACEMENTS inside the live page's code: use a curly apostrophe, as a straight one can end a JavaScript string and stop the whole page. Always run the phone test after changing wording.
- Never show a "last checked" date. British spelling, no dashes in text, Jack's first person voice, no photo captions, square corners. Transport look only for transport information.
- Never write a claim about Jack that he hasn't made (for example that he isn't paid).
- Official sites first. If it isn't confirmed, say so on the page.
- AI pictures Jack has supplied are fine. Never AI aircraft.
- zip() colour lists, missing live page parts and a show with no `luShows` have each stopped a build or a page before: check the console, and open a page by its address, not only through the menu.
- 3D files are fetched, so test them through a local web server, not file://.
- git push: `git -c credential.helper= -c credential.helper='!gh auth git-credential' push`.

## Fact check corrections (31 December 2026)
- The list is `previews/guide-fact-check.md`. Every correction lives in `facts/<show>.py` as (words on the page, what they become, source). `build.py` applies them last, and stops if one no longer matches. Rows whose source starts with RAW are code, so their quotes stay as typed.
- Shared fixes are in `build.py`: tide words only talk about the show on show days (`_DAYS`), a Tube ride across London counts as a change (`changesOn`), the last way home board says which timetables it uses, and low cloud says they may not fly.
- `LIGHT_DAY` in a show file prints which way each spot looks, worked back from its sun times. The build stops if the times disagree.
- The WIX=1 copy leaves out the 3D box and its buttons, because they open a private page. Put them back when that page has a public address.
- Not changed, because newer official timetables back the guide: Blackpool last Sunday 61 at 19:34 and 68 at 20:20 (Stagecoach, from 18 December 2026).
- Eastbourne 99E: two official timetables give 23:33 and 23:36, so the arrival is left out.

## Links that stand out (31 December 2026)
- The rainy day plan on the Weather page is a full width panel (`.rain-go` in `build.py` and `event.css`). The other links that close a section (`.ac-l`) are navy buttons.
- The packing list and settings checklist are standard info boxes (`_tg` in `build.py` sets the icons, `.ticks` in `event.css` the look). Print my lists opens a clean A4 sheet in a new tab, because the site menu and footer covered it on Wix. If the tab is blocked, the page prints as before.

## Last fact check: Southport, Ayr and Wales (31 December 2026)
Rows are at the end of `facts/<show>.py`. Kept on purpose:
- Ayr Seafire left out. The council's schedule (article 83703) says the Bulldog flies "in a change to the line-up" alongside the Harvard and Wasp. The show's line-up page and Navy Wings still list the Seafire. The Harvard was missing from the list, so it is in now.
- Ayr last bus to Glasgow stays at 00:55: Stagecoach data valid from 22 October 2026. The PDF saying 00:53 is valid from 16 November 2025.
- The last way home board already has the winter timetable note above and below the list.
- "Everything you can and can't bring" opens our own list on Food and facilities, not the official page.
- Places with "not a campsite", "no tents or touring" or "expect caravans and lodges" in their note are labelled Holiday park (`event.js`).
