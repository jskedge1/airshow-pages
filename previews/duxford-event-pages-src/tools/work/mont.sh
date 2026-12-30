# mont.sh out tag cellw cellh view... : lays page pictures side by side
S=@WORK@; O=$1; T=$2; CW=$3; CH=$4; shift 4; n=$#; h='<body style="margin:0;display:flex;gap:6px;background:#888">'
for v in "$@"; do h="$h<img src='r1/e$T-$v.png' style='width:${CW}px;height:${CH}px;object-fit:cover;object-position:top'>"; done
echo "$h" > $S/_m$O.html
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-first-run --user-data-dir=$S/cpm$O --allow-file-access-from-files --hide-scrollbars --window-size=$((n*(CW+6))),$CH --screenshot=$S/r1/m$O.png file://$S/_m$O.html >/dev/null 2>&1
