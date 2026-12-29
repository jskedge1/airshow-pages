#!/bin/sh
# setup.sh <work folder>: copies the test tools there with their paths filled in. Use your own scratch folder.
W=$1; H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$W/wix" "$W/r1" "$W/cat" "$W/share" "$W/share-eb"
for f in "$H"/*.* "$H"/wix/*.*; do r=${f#"$H"/}; [ "$r" = setup.sh ] || sed "s#@WORK@#$W#g" "$f" > "$W/$r"; done; echo "Tools ready in $W"
