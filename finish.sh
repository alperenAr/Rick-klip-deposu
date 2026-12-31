#!/usr/bin/env bash
set -e
TITLE="${1:-video}"
mkdir -p out

ffmpeg -y -framerate 30 -i frames/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 18 out/raw_video.mp4

if [ -f "bgm.mp3" ]; then
  ffmpeg -y -i out/raw_video.mp4 -i voice.mp3 -stream_loop -1 -i bgm.mp3 \
    -filter_complex "[1:a]volume=1.0[v];[2:a]volume=0.25[m];[v][m]amix=inputs=2:duration=first:dropout_transition=2[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "out/${TITLE}.mp4"
else
  ffmpeg -y -i out/raw_video.mp4 -i voice.mp3 \
    -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "out/${TITLE}.mp4"
fi

cp "out/${TITLE}.mp4" out/final.mp4
echo "Render tamamlandi: out/final.mp4"
