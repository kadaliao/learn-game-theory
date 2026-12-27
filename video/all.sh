#!/bin/zsh
# 批量渲染：低优先级、少并发，不跟别的活儿抢机器。  zsh video/all.sh [并发] [id...]
cd ${0:a:h}/..
n=${1:-2}; [[ $# -gt 0 ]] && shift
ids=($@); [[ ${#ids} -eq 0 ]] && ids=(pd nash stag mixed back commit bargain repeat evo public bluff signal cascade auction match shapley design vote)
print -l $ids | xargs -P $n -I{} nice -n 12 node video/render.ts {}
