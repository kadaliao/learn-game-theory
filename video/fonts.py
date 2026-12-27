# 按全站实际用字子集化字体：uv run --with fonttools --with brotli python video/fonts.py
import glob, os
from fontTools import subset
from fontTools.ttLib import TTFont
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
text = open(root + '/index.html').read()
for p in glob.glob(root + '/src/**/*.ts*', recursive=True) + glob.glob(root + '/src/**/*.json', recursive=True): text += open(p).read()
text += ''.join(chr(c) for c in range(32, 127)) + '，。、；：？！…—“”‘’（）《》〈〉【】·％＋−×÷＝≠≥≤／＞＜'
chars = {c for c in text if ord(c) > 31}
for src, out in [('WDXL.ttf', 'wdxl.woff2'), ('Zhuque.ttf', 'zhuque.woff2')]:
    path = f'{root}/video/fonts/{src}'; cm = TTFont(path).getBestCmap()
    miss = sorted(c for c in chars if ord(c) not in cm and '\u2000' <= c)
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'vert', 'vrt2', 'locl']; o.hinting = False
    f = subset.load_font(path, o); s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(f)
    os.makedirs(root + '/public/fonts', exist_ok=True); subset.save_font(f, f'{root}/public/fonts/{out}', o)
    print(out, len(chars), 'chars', os.path.getsize(f'{root}/public/fonts/{out}') // 1024, 'KB', 'missing:', ''.join(miss))
