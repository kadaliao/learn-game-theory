#!/bin/zsh
# 压一套网络版（画质几乎不变，体积小三成）：public/videos/*.mp4 → video/cache/web/
# 每句唱词、每个章节的开头都放一个关键帧：网上点哪句就从哪句开始取，不用先下前面十秒
cd "$(dirname "$0")/.."; W=video/cache/web; mkdir -p $W
if [[ -n $1 ]]; then
  K=$(python3 -c 'import json,sys,math
t=json.load(open("src/lessons/timeline.json"))[sys.argv[1]]
print(",".join(f"{max(0,math.floor(s*24)/24-.01):.3f}" for s in sorted({x[0] for x in t["lines"]+t["chapters"]})))' ${1:r}) || exit 1
  nice -n 10 ffmpeg -v error -y -i public/videos/$1 -c:v libx264 -preset slow -crf 25 -tune animation -g 120 -force_key_frames $K -pix_fmt yuv420p -c:a copy -movflags +faststart -f mp4 $W/$1.part && mv $W/$1.part $W/$1 && echo "$1 $(stat -f %z $W/$1)"
else
  print -l public/videos/*.mp4(N:t) | xargs -P 3 -n 1 zsh $0
  echo "完成 $(ls $W/*.mp4 | wc -l) 个，$(du -sm $W | cut -f1) MB"
fi
