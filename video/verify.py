# 听验配音：每折拼成一条 16k 单声道，转写后和原稿逐字比对
import json, subprocess, sys, os, difflib, re, concurrent.futures as cf
root=os.path.dirname(os.path.abspath(__file__)); L=os.path.expanduser('~/.config/magpie/library/skills/tts/scripts/listen.py')
ids=sys.argv[1:] or 'pd nash stag mixed back commit bargain repeat evo public bluff signal cascade auction match shapley design vote'.split()
han=lambda s: re.sub(r'[^\u4e00-\u9fff]','',s)
def one(i):
    rows=[l.split('\t') for l in subprocess.run(['node',root+'/check.ts',i],capture_output=True,text=True).stdout.strip().split('\n')]
    os.makedirs(root+'/cache/v',exist_ok=True); out=f'{root}/cache/v/{i}.wav'; lst=f'{root}/cache/v/{i}.txt'
    open(lst,'w').write(''.join(f"file '{r[1]}'\n" for r in rows))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',lst,'-ar','16000','-ac','1',out],check=True)
    ref=han(''.join(r[2] for r in rows)); best=None
    for _ in range(3):
        p=subprocess.run(['python3',L,out,'--ask','请逐字转写这段中文音频，只输出文字，不要加任何说明。'],capture_output=True,text=True)
        t=han(p.stdout)
        if len(t)>len(ref)*.6: best=t; break
    if not best: return f'{i}: no transcript {p.stderr[-120:]}'
    m=difflib.SequenceMatcher(None,ref,best,autojunk=False)
    d=[f'{ref[a:b]}→{best[c:e]}' for op,a,b,c,e in m.get_opcodes() if op!='equal' and (b-a>1 or e-c>1)]
    return f'{i}: {m.ratio():.3f} '+' | '.join(d)
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(one,ids): print(r,flush=True)
