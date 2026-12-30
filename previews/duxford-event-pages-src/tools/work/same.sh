# same.sh : rebuilds the finished guides one per job and says if any changed
P=/Users/jackskedge/airshow-pages-repo/previews; S=@WORK@; mkdir -p $S/keep; cd $P/duxford-event-pages-src; export PYTHONDONTWRITEBYTECODE=1
one(){ n=$1; a=$n; [ $n = duxford ] && a=""; for x in "" -wix; do cp $P/$n-event-pages$x.html $S/keep/; done; python3 build.py $a >/dev/null && WIX=1 python3 build.py $a >/dev/null; for x in "" -wix; do cmp -s $P/$n-event-pages$x.html $S/keep/$n-event-pages$x.html && echo "$n$x same" || echo "$n$x CHANGED"; done; }
for n in "$@"; do one $n & done; wait
