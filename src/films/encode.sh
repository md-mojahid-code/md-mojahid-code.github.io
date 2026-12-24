#!/bin/bash
# encode.sh film:projectid ...: the sound, and the files for the site: the film (1280 wide) and its first picture
# The film is a loop. On the site it starts 0.7 s later than the master, because its first picture, the title, has been read by then.
cd "$(dirname "$0")"; O=../../assets/films/v5; mkdir -p "$O"
C="-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709"; S=0.7
for j in "$@"; do IFS=: read f id <<< "$j"; M=out/$f.mp4; W=out/$f.wav
  python3 sound.py out/$f.json $f $W | tail -1
  ffmpeg -v error -y -i $W -filter_complex "[0:a]asplit[a][b];[a]atrim=start=$S,asetpts=PTS-STARTPTS[x];[b]atrim=end=$S,asetpts=PTS-STARTPTS[y];[x][y]concat=n=2:v=0:a=1[o]" -map "[o]" out/r_$f.wav
  # a key picture where every part begins, so that a tap on a mark is there at once
  K=$(python3 -c "import json; print(','.join(str(x['t']) for x in json.load(open('$O/$id.json'))['say'] if x['t']>0))")
  nice -n 3 ffmpeg -v error -y -i $M -i out/r_$f.wav -filter_complex "[0:v]scale=${SW:-1280}:-2:flags=lanczos,split[a][b];[a]trim=start=$S,setpts=PTS-STARTPTS[x];[b]trim=end=$S,setpts=PTS-STARTPTS[y];[x][y]concat=n=2:v=1[o]" -map "[o]" -map 1:a -r 60 -c:v libx264 -preset slower -profile:v high -crf ${Q:-27} -maxrate 1300k -bufsize 3900k -g 240 -force_key_frames $K $C -c:a aac -b:a 96k -shortest -movflags +faststart "$O/$id.mp4"
  ffmpeg -v error -y -i "$O/$id.mp4" -frames:v 1 out/first.png; python3 -c "from PIL import Image; Image.open('out/first.png').convert('RGB').save('$O/$id.webp',quality=84,method=6)"
  ls -la "$O/$id.mp4" "$O/$id.webp" | awk '{print $5,$9}'; ffprobe -v error -show_entries format=duration -of csv=p=0 "$O/$id.mp4"
done
