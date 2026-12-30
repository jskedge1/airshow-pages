"""Remakes any missing show photo from photo_library.json, straight from the folder on Jacks Drive it came from.
Run it with a Python that has opencv: python3 tools/work/photo_library.py. To add a photo, add a line to the list (key, file, alt, lineup, by, src) and run it,
then put the key in GALLERY in photo_rules.py. The photo must come from a folder of that same show."""
import json, os, subprocess, tempfile, cv2
B = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
for show, rows in json.load(open(B + 'photo_library.json')).items():
    for p in rows:
        o = B + p['file']
        if os.path.exists(o): continue
        with tempfile.TemporaryDirectory() as d:
            subprocess.run(['sips', '-Z', '1500', '-s', 'format', 'jpeg', '-s', 'formatOptions', '92', '--matchTo', '/System/Library/ColorSync/Profiles/sRGB Profile.icc', '/Volumes/Jacks Drive/' + p['src'], '--out', d + '/a.jpg'], capture_output=True)
            im = cv2.imread(d + '/a.jpg')
        if im is None: print('not found', p['src']); continue
        if im.shape[1] > 1400: im = cv2.resize(im, (1400, round(im.shape[0] * 1400 / im.shape[1])), interpolation=cv2.INTER_AREA)
        os.makedirs(os.path.dirname(o), exist_ok=True); cv2.imwrite(o, im, [cv2.IMWRITE_WEBP_QUALITY, 76]); print('made', p['file'])
