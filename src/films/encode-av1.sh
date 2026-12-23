#!/bin/bash
# The light twin of encode.sh, for devices with an AV1 decoder: encode-av1.sh <master folder> <film> <tall|wide> <project id> [quality]
set -e
in="$1/$2-$3"; out="$(dirname "$0")/../../assets/films/$4-$3.av1.mp4"; q="${5:-51}"
at=$(python3 -c "import json;print(','.join('%.3f'%c['t'] for c in json.load(open('$in.json'))['chapters']))")
nice -n 8 ffmpeg -v error -y -i "$in.mp4" ${SKIP:+-vf trim=start_frame=$SKIP,setpts=PTS-STARTPTS} -c:v libsvtav1 -preset 6 -crf "$q" -g 300 -force_key_frames "$at" -svtav1-params "scm=1:tune=0" -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart -an "${out%.mp4}.part.mp4" 2>/dev/null
mv "${out%.mp4}.part.mp4" "$out"
echo "$(basename "$out") $(($(stat -c%s "$out")/1024)) KB"
