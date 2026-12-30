# imp.sh outdir name file : jack's photo to a 1600 wide webp, the right way up
W=@WORK@; D=/Users/jackskedge/airshow-pages-repo/previews/duxford-event-pages-src
sips -s format jpeg -s formatOptions 92 -Z 1600 "$3" --out $W/src/$2.jpg >/dev/null 2>&1
w=$(sips -g pixelWidth $W/src/$2.jpg | awk '/pixelWidth/{print $2}')
python3 $W/towebp.py $w 0.8 $W/src/$2.jpg $D/$1/$2.webp $4
