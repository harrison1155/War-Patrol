# Paints every man in CREW and SAME (see crew_paint.py) into crew-*.png in the current folder.
import numpy as np, sys
from crew_paint import *
from scipy import ndimage as nd
def finish(a,PW=156,ncol=60,red_=False,crop=(10.5,4,102.5,126.67),capped=True):
    x0,y0,x1,y1=[int(v*K) for v in crop]; PH=208
    # brush pass: painterly smoothing, then loose strokes of tone
    b=kuwahara(np.clip(a,0,1),4); b=.55*b+.45*np.clip(a,0,1)
    n=.5*rnd(7,.5,1.3)+.5*rnd(8,1.2,.45); b=b*(1+.022*n[...,None])
    im=Image.fromarray((np.clip(b,0,1)*255).astype('uint8')); im.save('big.png')
    s=im.crop((x0,y0,x1,y1)).resize((PW,PH),Image.BOX); x=np.asarray(s,float); g=nd.gaussian_filter(x,(.9,.9,0)); x=np.clip(x+.55*(x-g),0,255)
    x=x.astype('uint8'); sk=nd.median_filter((x[...,1]<.845*x[...,0].astype(float)).astype(int),3)>0
    if capped is True: sk[:70]=False
    elif capped: sk[:62]=False   # nothing above the visor is skin
    if red_: sk[:]=False
    out=x.copy()
    for m,n in ((sk,24),(~sk,ncol-24)):   # skin gets its own short palette, so khaki never leaks into the face
        if m.any(): px=Image.fromarray(x[m][None]); out[m]=np.asarray(px.quantize(n,Image.Quantize.MEDIANCUT,kmeans=8,dither=0).convert('RGB'))[0]
    return Image.fromarray(out)
def red(a):
    l=(a@np.array((.5,.38,.12)))**1.12; return np.clip(np.stack([l*1.02+.03,l**1.5*.30+.012,l**1.6*.22+.014],-1),0,1)
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
def one(n):
    o={**CREW,**SAME}[n]; k={} if o['cap'] else dict(crop=(12.5,8,99.5,124),capped=o['hat']); a=man(o); q=finish(a,ncol=52,**k); q.save(f'crew-{n}.png')
    if n in ('lieutenant','chief'): finish(red(a),ncol=50,red_=True,**k).save(f'crew-{n}-red.png')
    return n
if __name__=='__main__':
    names=list(CREW)+list(SAME)
    with ProcessPoolExecutor(4) as e: list(e.map(one,names))
    g=[Image.open(f'crew-{n}.png') for n in CREW]; s=Image.new('RGB',(4*328-16,2*430),(11,16,15))
    for i,m in enumerate(g): s.paste(m.resize((312,416),0),(i%4*328,i//4*430))
    s.save('crew-sheet.png')
    s=Image.new('RGB',(4*328-16,416),(11,16,15)); [s.paste(Image.open(f'crew-{n}.png').resize((312,416),0),(i*328,0)) for i,n in enumerate(SAME)]; s.save('same-sheet.png')
