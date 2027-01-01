# UK Airshow Guide: cinematic YouTube advert

The finished advert: `out/ukag-cinematic/UK-Airshow-Guide-cinematic-advert-1080p60.mp4`
(30 s, 1920x1080, 60 fps, AAC 384k, -14 LUFS) and its thumbnail frame `out/ukag-cinematic/poster.png`.

Not part of the website: nothing here is linked from a page.

The film is code: `ukag-cinematic/film.js` draws every frame from the time (photos from the site,
the real "Departures" board and countdown screenshots, Barlow fonts), and `ukag-cinematic/audio/score.py`
synthesizes the music. The plan is in `ukag-cinematic/docs/shotlist.md`, the review notes in
`docs/critique.md`. It was built with the motion-reel skill; to rebuild, run from this folder:

    MOTION_REEL_SKILL=<skill> uv run ukag-cinematic/audio/score.py
    node <skill>/scripts/render.mjs --film ukag-cinematic --video-only
    node <skill>/scripts/sfx.mjs ukag-cinematic && node <skill>/scripts/mix.mjs ukag-cinematic
