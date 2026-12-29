S=@WORK@; o=$1; shift
printf '<body style="margin:0;display:flex;gap:10px;background:#999">' > $S/r1/_p$o.html; for f in "$@"; do printf '<div style="width:390px;height:2500px;overflow:hidden;background:#fff;flex:none"><img src="e%s.png" style="width:500px"></div>' $f >> $S/r1/_p$o.html; done
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir=$S/cpP --allow-file-access-from-files --hide-scrollbars --window-size=1200,2500 --screenshot=$S/r1/p$o.png "file://$S/r1/_p$o.html" >/dev/null 2>&1
