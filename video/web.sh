#!/bin/zsh
# 压一套网络版（画质几乎不变，体积约六成）：public/videos/*.mp4 → video/cache/web/
cd "$(dirname "$0")/.."; W=video/cache/web; mkdir -p $W
if [[ -n $1 ]]; then
  nice -n 10 ffmpeg -v error -y -i public/videos/$1 -c:v libx264 -preset slow -crf 25 -tune animation -pix_fmt yuv420p -c:a copy -movflags +faststart -f mp4 $W/$1.part && mv $W/$1.part $W/$1 && echo "$1 $(stat -f %z $W/$1)"
else
  print -l public/videos/*.mp4(N:t) | xargs -P 3 -n 1 zsh $0
  echo "完成 $(ls $W/*.mp4 | wc -l) 个，$(du -sm $W | cut -f1) MB"
fi
