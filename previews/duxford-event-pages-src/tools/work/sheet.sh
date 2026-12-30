# sheet.sh folder width height tag view... : each page full height as a picture, up to 6 at once
S=@WORK@; F=$1; W=$2; H=$3; T=$4; shift 4
printf '%s\n' "$@" | xargs -P 6 -I{} sh $S/crop-any.sh {} $W $H 0 $T-{} $F
