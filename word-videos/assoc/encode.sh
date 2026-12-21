#!/bin/bash
# render + encode one clip: ./encode.sh <name>  -> out/<name>.mp4 (1080p, sharp, small)
set -e; cd "$(dirname "$0")"; n=$1
node render.js $n full >/dev/null
mkdir -p out
ffmpeg -nostdin -v error -y -framerate 25 -i build/$n/frames/f%05d.jpg -i build/$n/voice.wav -map 0:v -map 1:a -shortest -c:v libx264 -preset slow -tune animation -crf 20 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart out/$n.mp4
rm -rf build/$n/frames; echo "$n $(du -h out/$n.mp4 | cut -f1)"
