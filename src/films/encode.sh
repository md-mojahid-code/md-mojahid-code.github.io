#!/bin/bash
# From a master (render.py) to the files the site plays: encode.sh <master folder> <film> <tall|wide> <project id> [quality]
# Small H.264 at 60 frames a second with a key frame at the start of every part, and the first picture as avif and webp.
set -e
in="$1/$2-$3"; out="$(dirname "$0")/../../assets/films/$4-$3"; q="${5:-27}"; mkdir -p "$(dirname "$out")"
at=$(python3 -c "import json;print(','.join('%.3f'%c['t'] for c in json.load(open('$in.json'))['chapters']))")
nice -n 5 ffmpeg -v error -y -i "$in.mp4" ${SKIP:+-vf trim=start_frame=$SKIP,setpts=PTS-STARTPTS} -c:v libx264 -preset veryslow -tune animation -crf "$q" -profile:v high -level:v 4.2 -bf 6 -g 300 -keyint_min 30 -force_key_frames "$at" -maxrate 5M -bufsize 8M \
  -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart -an "$out.part.mp4"
mv "$out.part.mp4" "$out.mp4"
ffmpeg -v error -y -i "$out.mp4" -frames:v 1 "$out.png"
python3 - "$out" <<'PY'
import sys; from PIL import Image
p=sys.argv[1]; i=Image.open(p+'.png').convert('RGB'); i.save(p+'.avif',quality=58,speed=2); i.save(p+'.webp',quality=80,method=6)
PY
rm "$out.png"; cp "$in.json" "$out.json"
echo "$(basename "$out") $(($(stat -c%s "$out.mp4")/1024)) KB, first picture $(($(stat -c%s "$out.avif")/1024)) KB"
