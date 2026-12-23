#!/bin/bash
# From a master (render.py) and its sound (sound.py) to the files the site plays: encode.sh <master folder> <film> <project id>
# H.264 at 60 frames a second with a key frame at every part: 1440 x 900 for laptops, 960 x 600 for phones, and the first picture.
set -e
in="$1/$2"; out="${OUT:-$(dirname "$0")/../../assets/films}/$3"; mkdir -p "$(dirname "$out")"
at=$(python3 -c "import json;print(','.join('%.3f'%c['t'] for c in json.load(open('$in.json'))['chapters']))")
one() { nice -n 5 ffmpeg -v error -y -i "$in.mp4" -i "$in.wav" -map 0:v -map 1:a -vf "$3" -c:v libx264 -preset slower -tune animation -crf "$2" -profile:v high -level:v "$4" -bf 5 -g 300 -keyint_min 30 -force_key_frames "$at" -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a "$5" -movflags +faststart "$1.part.mp4" && mv "$1.part.mp4" "$1.mp4"; }
one "$out" 24 null 4.2 128k; one "$out-s" 24 "scale=960:600:flags=lanczos" 3.2 112k
ffmpeg -v error -y -i "$out.mp4" -frames:v 1 "$out.png"
python3 - "$out" <<'PY'
import sys; from PIL import Image
p=sys.argv[1]; i=Image.open(p+'.png').convert('RGB').resize((960,600),Image.LANCZOS); i.save(p+'.webp',quality=84,method=6)
# this format takes two steps of blue out of the cream, which would show when the film takes over from its picture
i.point([min(255,v+(2 if k==2 else 0)) for k in range(3) for v in range(256)]).save(p+'.avif',quality=62,speed=4)
PY
rm "$out.png"; python3 -c "import json;j=json.load(open('$in.json'));json.dump({'dur':j['dur'],'chapters':j['chapters']},open('$out.json','w'),ensure_ascii=False)"
echo "$3: laptop $(($(stat -c%s "$out.mp4")/1024)) KB, phone $(($(stat -c%s "$out-s.mp4")/1024)) KB, first picture $(($(stat -c%s "$out.avif")/1024)) KB"
