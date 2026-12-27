# 成片检查：时长、第一帧亮度、音量峰值、末段可解码
import json, subprocess, re, sys
from concurrent.futures import ThreadPoolExecutor
TL = json.load(open('src/lessons/timeline.json'))
def one(i):
    f = f'public/videos/{i}.mp4'
    d = json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_type,nb_frames,duration,width,height','-of','json',f],capture_output=True,text=True).stdout)['streams']
    v = next(s for s in d if s['codec_type']=='video'); a = next(s for s in d if s['codec_type']=='audio')
    def luma(ss): 
        r = subprocess.run(['ffmpeg','-v','error',*ss,'-i',f,'-frames:v','1','-vf','scale=64:36','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
        return sum(r)/len(r) if r else -1
    vol = subprocess.run(['ffmpeg','-threads','1','-i',f,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    lu = re.findall(r'I:\s+(-?[\d.]+) LUFS', vol)[-1]; pk = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', vol)[-1]
    diff = float(v['duration'])-TL[i]['total']
    ok = luma([])>110 and luma(['-sseof','-0.5'])>20 and abs(diff)<.3 and abs(float(v['duration'])-float(a['duration']))<.4 and -19<float(lu)<-12 and v['width']==1920
    return f"{'OK ' if ok else 'BAD'} {i:8} {v['duration'][:6]}s 差{diff:+.2f} 首帧{luma([]):.0f} {lu}LUFS 峰{pk}"
with ThreadPoolExecutor(4) as e: print('\n'.join(e.map(one, TL)))
