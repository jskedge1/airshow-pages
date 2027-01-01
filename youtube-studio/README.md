# YouTube Studio

A private planning and production studio for The Big Guide to UK Airshows YouTube channel. It isn't linked from
the website, and every page carries `noindex`. Open it at
https://jskedge1.github.io/airshow-pages/youtube-studio/ and add it to the iPad and iPhone Home Screen from Safari's
Share menu. Once it has been opened, it works offline on the airfield.

## Pages

| Page | What it does |
|---|---|
| `index.html` | Studio home. A visual concept of how it all works: the six steps, how the Apple devices link up, each camera's job and the solo rig on the crowd line. Also has the next upload, plus backup and restore. |
| `ideas.html` | Idea Lab. Idea bank with filters; each episode has a hook, script, B-roll notes, shot list by camera, title and thumbnail ideas, and a status. Send to Teleprompter puts the script into the Teleprompter app (`../teleprompter/`, same site so it shares storage) as script id `ys-<idea id>` with part names as `[CUE]` labels and opens it; there is also a quick read mode, the brainstorm spinner, prompt cards, your own ideas, the pipeline board and the optional AI writer. Link to an episode with `ideas.html#<id>`. |
| `season.html` | 2027 season plan. Five phases with jobs to tick, the shows by month (must film / good to film / if time allows) with what to film at each, and a week-by-week upload calendar. Shows and upload days can go to the iPhone calendar. |
| `showday.html` | Show Day. Pick a show (`showday.html#show=<key>`) and the episodes you're filming there. You get one run sheet, which goes to the iPhone calendar so the Apple Watch buzzes before each moment. Also has one shot list across every camera, a kit check, and a clapper (flash plus beep) with a take log you can download as CSV. |
| `school.html` | Film School. A course in 15 modules and 59 lessons, with diagrams, "with your kit" notes, practice tasks and checklists. Link with `school.html#m6l2`. |

## Data (edit these to add content)

| File | Holds |
|---|---|
| `data/ideas-explainers.js` | 17 ideas: the "how an airshow runs" series and show-day tips |
| `data/ideas-more.js` | 15 ideas: photo and film, planning, aircraft and 8 Shorts |
| `data/ideas-shows.js` | 13 show guide episodes, with facts taken from `camping-layout/<show>.html` |
| `data/season.js` | The 2027 plan: phases, shows (dates from `uk-airshow-calendar.html`) and uploads |
| `data/course-1.js`, `data/course-2.js` | Film School modules 1 to 8 and 9 to 15 |
| `diagrams.js` | Film School diagrams (keys listed at the top of the file) |

To add an idea, copy any idea object in a `data/ideas-*.js` file and give it a new `id`. The fields are:
`id, title, series, show, topic, format (long|short), minutes, where, filmWhen, difficulty, hook, why, page{label,url},
titleIdeas[], thumbnail, script[{part, cam, say, cutaways, onScreen?}], shots[{cam, what, how, must}], notes`.
Camera letters: A Pocket 4P (you on camera), B Z6 (flying and static), C D850 (locked-off wide), D D500 (second angle),
P iPhone 16 Pro Max on the iSteady 7 (roaming and Shorts), G graphics made later.

You can also add ideas inside the Studio itself (Idea Lab, Brainstorm). Those are saved on that device only.

To fill in a date that's still to come (Blackpool, Southport), set `start` and `end` on that show in `data/season.js`
and move its guide in `uploads` so it goes out 3 to 6 weeks before the show.

## Saving and devices

Ticks, statuses, script edits, notes and your own ideas are saved in the browser (localStorage, keys start with `ys:`),
so each device keeps its own copy. To move them, use Backup on the Studio home page, AirDrop the file across and
Restore it on the other device. The AI key is never put in a backup.

## AI writer (optional)

The Idea Lab can write a full script and shot list, or brainstorm a batch of ideas, using Claude (`claude-opus-5-5`)
through the Anthropic SDK, loaded from esm.sh in the browser. It runs only with the user's own API key, which is
saved on that device and nowhere else. Server-side refusal fallbacks are turned on (`fallbacks: "default"`). The voice,
kit and accuracy rules it follows are in `VOICE` in `studio.js`.

## Offline

`sw.js` caches every page and data file. After changing the file list, or to force devices to fetch new files sooner,
change `VERSION` in `sw.js`.
