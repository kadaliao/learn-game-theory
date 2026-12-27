# 网络版对照原片：帧数一致、SSIM、首帧不黑
import subprocess, os, re
from concurrent.futures import ThreadPoolExecutor
D='video/cache/web/'; L=sorted(f for f in os.listdir(D) if f.endswith('.mp4'))
def one(f):
    a,b='public/videos/'+f,D+f
    n=lambda p: subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',p],capture_output=True,text=True).stdout.strip()
    r=subprocess.run(['ffmpeg','-threads','2','-ss','30','-t','2','-i',b,'-ss','30','-t','2','-i',a,'-lavfi','ssim','-f','null','-'],capture_output=True,text=True).stderr
    l=subprocess.run(['ffmpeg','-v','error','-i',b,'-frames:v','1','-vf','scale=64:36','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    s=float(re.findall(r'All:([\d.]+)',r)[-1]); k=sum(l)//max(1,len(l))
    return ('OK ' if n(a)==n(b) and s>.96 and k>110 else 'BAD'), f, f'{os.path.getsize(b)/2**20:.1f}MiB', s, k
with ThreadPoolExecutor(4) as e: R=list(e.map(one,L))
for r in R: print(*r)
print(len(R),'个，合计',round(sum(os.path.getsize(D+f) for f in L)/2**20),'MiB')
