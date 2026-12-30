import numpy as np, sys
from portrait_paint import *
from scipy import ndimage as nd
def finish(a,PW=156,ncol=60,red_=False,crop=(10.5,4,102.5,126.67),capped=True):
    x0,y0,x1,y1=[int(v*K) for v in crop]; PH=208
    # brush pass: painterly smoothing, then loose strokes of tone
    b=kuwahara(np.clip(a,0,1),4); b=.55*b+.45*np.clip(a,0,1)
    n=.5*rnd(7,.5,1.3)+.5*rnd(8,1.2,.45); b=b*(1+.022*n[...,None])
    im=Image.fromarray((np.clip(b,0,1)*255).astype('uint8')); im.save('big.png')
    s=im.crop((x0,y0,x1,y1)).resize((PW,PH),Image.BOX); x=np.asarray(s,float); g=nd.gaussian_filter(x,(.9,.9,0)); x=np.clip(x+.55*(x-g),0,255)
    x=x.astype('uint8'); sk=nd.median_filter((x[...,1]<.825*x[...,0].astype(float)).astype(int),3)>0
    if capped: sk[:70]=False   # nothing above the visor is skin
    if red_: sk[:]=False
    out=x.copy()
    for m,n in ((sk,24),(~sk,ncol-24)):   # skin gets its own short palette, so khaki never leaks into the face
        if m.any(): px=Image.fromarray(x[m][None]); out[m]=np.asarray(px.quantize(n,Image.Quantize.MEDIANCUT,kmeans=8,dither=0).convert('RGB'))[0]
    return Image.fromarray(out)
def red(a):
    l=(a@np.array((.5,.38,.12)))**1.12; return np.clip(np.stack([l*1.02+.03,l**1.5*.30+.012,l**1.6*.22+.014],-1),0,1)
if __name__=='__main__':
    import os; from concurrent.futures import ProcessPoolExecutor
    who=sys.argv[1]; a=dict(officer=officer,chief=chief)[who](); k={} if who=='officer' else dict(crop=(14.5,11,99.25,124),capped=False)
    qs=[finish(a,**k),finish(red(a),ncol=50,red_=True,**k)]; [q.save(f'{who}-{n}.png') for q,n in zip(qs,('white','red'))]
    v=Image.new('RGB',(156*5*2+20,208*5)); [v.paste(q.resize((780,1040),0),(i*800,0)) for i,q in enumerate(qs)]; v.save(f'v-{who}.png')
