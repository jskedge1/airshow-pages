# ship.sh show folder "Words" "finished shows": rebuilds, stages, slims and tests the copy that goes in the private preview, and checks the finished guides
S=@WORK@; P=/Users/jackskedge/airshow-pages-repo/previews/duxford-event-pages-src; export PYTHONDONTWRITEBYTECODE=1
cd $P && python3 build.py $1 && WIX=1 python3 build.py $1 >/dev/null || exit 1
cd $S && mv $2 old-$2-$$ 2>/dev/null; python3 stage-any.py $1 $2 "$3" >/dev/null; python3 slim.py $2
(sh console.sh $2 & python3 ifr.py $2 1200 im.js > f2$2.txt & python3 ifr.py $2 390 fl.js > f1$2.txt & sh same.sh $4 > same$2.txt & wait)
echo "pictures broken: $(cat f2$2.txt)"; sed -n '/"bad"/,/\]/p' f1$2.txt | head -5; grep -c same same$2.txt; grep CHANGED same$2.txt
