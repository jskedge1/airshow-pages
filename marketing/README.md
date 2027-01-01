# Pip in LOOK UP! (2027 campaign)

Made 2 December 2026. A movie-poster style campaign: Pip is the star, the swoosh from the UK Airshow Guide logo
is her smoke trail, and every airshow is "coming soon". The line is **Look up. We've got the rest.**

None of these pages are linked from the site or added to the site search. They are for making artwork.

## The finished pieces (marketing/out/)

| File | What it is | Where it goes |
|---|---|---|
| `poster-a3.pdf`, `poster-a3.jpg` | A3 poster, 297 x 420 mm, about 290 dpi | Print: shops, campsites, traders, club noticeboards |
| `flyer-a5-2-sided.pdf` | A5 flyer, page 1 the poster front, page 2 the running-order back | Print double sided: hand out at shows and spotter spots |
| `flyer-front.jpg`, `flyer-back.jpg` | The two flyer sides as pictures | Printers who want separate files, or for posting |
| `poster-insta.png` | 1080 x 1350 | Instagram and Facebook feed posts |
| `poster-story.png` | 1080 x 1920 | Instagram and Facebook Stories, Reels and TikTok cover |
| `pip-look-up-tall.mp4` | 23 second film with music, 1080 x 1920 | Reels, TikTok, YouTube Shorts, Stories |
| `pip-look-up-wide.mp4` | The same film, 1920 x 1080 | YouTube, Facebook, the website |
| `score.wav` | The film's music on its own, -14 LUFS | Re-edits |
| `*-preview.jpg` | Small previews | Used by the brand board |

The QR codes go to the home page (posters) and How My Airshow Hub Works (flyer), tagged with
`utm_campaign=pip-look-up` and `utm_source` set to the piece (`a3-poster`, `insta-poster`, `flyer` and so on), so visits
from each piece show up separately in the site stats. No bleed is added to the print PDFs: if the printer needs 3 mm
bleed, say so and the artwork can be extended.

## The brand look

`brand-look.html` is the brand board: the idea, logo use, the three trails, colours, fonts, Pip's poses for each part of
the site, the finishing touches (sun flare, crowd, film grain, movie credits, the running order, the LOUD badge),
the words to use, and all the pieces. Open it in a browser.

## How it is built

Everything is drawn in code, so it can be changed and made again in any size.

| File | Job |
|---|---|
| `campaign.css` | Colours and fonts |
| `scene.js` | The golden hour sky, sun and lens flare, clouds, the crowd in silhouette, film grain |
| `trails.js` | The three tapered smoke trails (red, black, teal), and Pip without her own small trails |
| `../pip/mascot.js` | Pip herself, every pose |
| `poster.html?size=a3`, `insta`, `story`, `a5` | The poster (the A5 is the flyer front) |
| `flyer-back.html` | The back of the flyer |
| `video.html` | The film. `video.html?t=12` shows one moment, `video.html?play` plays it in the browser |
| `score.py` | The music, made in numpy, so there are no rights issues |
| `render-posters.js` | Saves the posters and flyer (`node marketing/render-posters.js` or with one name, e.g. `a3`) |
| `print-files.py` | Turns the full-size renders into JPGs and print PDFs (run by render-posters.js) |
| `render-video.js` | Saves the film: `python3 marketing/score.py` first, then `node marketing/render-video.js tall` and `wide`. `node marketing/render-video.js sheet tall 1,6,12` saves single frames to check |
| `img/logo-on-dark.png` | The swoosh logo with white lettering, for dark backgrounds |

To change the words, edit the HTML and run the render scripts again. Dates, show names and the web address are
written in the HTML, so check them each season.

## Ready-to-post captions

**Instagram / Facebook (poster or film)**
> One little plane. Every big show. ✈️
> Pip's here to help you plan your 2027 airshow summer: parking, trains, camping, live flying times on the day and a
> friendly forum full of people who've been there. Look up. We've got the rest.
> Join free at ukairshowguide.co.uk (link in bio)
> #airshow #ukairshows #airshow2027 #RIAT #aviation #familydayout #avgeek

**TikTok / Reels / Shorts (tall film)**
> POV: you're at an airshow and you never miss the big one 👀✈️ Pip has your whole day sorted. Free at ukairshowguide.co.uk
> #airshow #avgeek #ukairshows #daysout

**YouTube / Facebook (wide film)**
> Pip in LOOK UP! Free guides for every UK airshow: plan the trip, follow the flying times live on the day, ask the
> forum and get home easy. Join free at https://www.ukairshowguide.co.uk/?utm_source=youtube&utm_campaign=pip-look-up
