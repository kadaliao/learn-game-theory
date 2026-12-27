#!/bin/zsh
# 压网络版 → 核对 → 传到 Releases（标签 films）→ 更新校验表。用法：zsh video/upload.sh [pd nash …]，不写名字就传 public/videos 里的全部
set -e
cd "$(dirname "$0")/.."; W=video/cache/web; T=video/films.sha256
if (( $# )); then N=($@); for n in $N; do zsh video/web.sh $n.mp4; done; else N=(public/videos/*.mp4(:t:r)); zsh video/web.sh; fi
R=$(python3 video/webcheck.py); print -r -- $R
if [[ $R == *BAD* ]]; then echo '网络版没过核对，没有上传'; exit 1; fi
print -l $W/${^N}.mp4 | xargs -P 4 -I{} gh release upload films {} --clobber
for n in $N; do { grep -v "  $n.mp4\$" $T || true; (cd $W && shasum -a 256 $n.mp4) } | sort -k2 > $T.new; mv $T.new $T; done
echo "传完 ${#N} 个，校验表共 $(wc -l < $T | tr -d ' ') 行，记得提交 $T"
