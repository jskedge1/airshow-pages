# crop-any.sh view width height scrollY|selector out folder. Makes r1/e<out>.png. Give each parallel run its own out name (names ignore capitals)
S=@WORK@
cat > $S/$6/_c$5.html <<H
<!DOCTYPE html><body style="margin:0;overflow:hidden"><iframe id=f src="index.html#$1" style="border:0;width:$2px;height:$3px"></iframe><script>setTimeout(function(){var w=f.contentWindow,d=f.contentDocument;d.querySelectorAll('img[loading=lazy]').forEach(function(i){i.loading='eager'});var s='$4';w.EV.scroll({top:isNaN(s)?d.querySelector(s).getBoundingClientRect().top+w.pageYOffset-140:+s,behavior:'instant'});setTimeout(function(){w.EV.scroll({top:isNaN(s)?d.querySelector(s).getBoundingClientRect().top+w.pageYOffset-140:+s,behavior:'instant'})},900)},6000)</script>
H
W=$2; [ $W -lt 500 ] && W=500
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-component-update --disable-background-networking --no-first-run --disk-cache-size=20000000 --user-data-dir=$S/cpE$5 --allow-file-access-from-files --hide-scrollbars --window-size=$W,$3 --virtual-time-budget=9000 --screenshot=$S/r1/e$5.png "file://$S/$6/_c$5.html" >/dev/null 2>&1; rm -f $S/$6/_c$5.html
