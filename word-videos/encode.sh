#!/bin/bash
# render frames + mux with the voice track; output videos/<id>.mp4
id=$1; set -e
node render.js $id full
mkdir -p videos
ffmpeg -nostdin -v error -y -framerate 25 -i build/$id/frames/f%05d.jpg -i build/$id/voice.wav -filter_complex "[1:a]adelay=2600|2600,apad[a]" -map 0:v -map "[a]" -shortest -c:v libx264 -preset slow -tune animation -crf 19 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart videos/$id.mp4
rm -rf build/$id/frames
echo "$id $(du -h videos/$id.mp4 | cut -f1)"
