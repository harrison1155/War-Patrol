# Crew portraits as real pixel art, 112 x 136 pixels. Every man = one base face + swappable hair, beard, hat, uniform.
# Shapes become hard-edged pixel masks. Light is a number per pixel, snapped to a short color ramp. Nothing is blurred.
import numpy as np, sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd
W,H=112,136; CX=56
YY,XX=np.mgrid[0:H,0:W]+.5
def hx(*a): return [np.array([int(c[i:i+2],16) for i in (0,2,4)],float) for c in a]
INK=np.array((17,17,22.))
SKIN=dict(fair=hx('4b2b2c','7b4a43','a96f58','cd9372','e4b18d','f3cda9','fbe3c6'), tan=hx('43271f','6e4231','96603f','b98056','d49d70','e7ba8c','f3d3a9'),
          ruddy=hx('53282b','8a4641','b96957','d98a70','eda98a','f8c8a8','fee0c6'), brown=hx('1f1314','382120','53332b','704839','8b5f49','a5775c','bd9073'))
HAIR=dict(black=hx('141317','221f24','35303a','4b454f'),brown=hx('2a1a17','452b22','644030','85593f'),dark=hx('1d1516','31221e','49332a','644a3b'),blond=hx('5a3f26','8a6538','b88c4e','dcb574'),
          red=hx('4a1f18','7c3420','a94c28','d0703a'),grey=hx('35343a','57555a','7f7b7b','aaa59e'))
CLOTH=dict(khaki=hx('3d3528','62553c','877654','aa976d','c6b487','dccda3'),blue=hx('1d2836','2f4056','465d7b','62799a','8096b3','a3b5c8'),white=hx('55585f','81848a','aaaba9','cdccc4','e6e3d8','f6f3e8'),navy=hx('10131b','1a2030','28324a','3b4864','55637f','73819a'),black=hx('0e0e12','17171d','23232b','34343e','4b4c57','6d7079'))
def m(P,smooth=True):
    P=np.array(P,float)
    if smooth:
        n=len(P); o=[]; t=np.linspace(0,1,12,endpoint=False)[:,None]
        for i in range(n):
            a,b,c,d=P[i-1],P[i],P[(i+1)%n],P[(i+2)%n]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
        P=np.concatenate(o)
    im=Image.new('L',(W*8,H*8)); ImageDraw.Draw(im).polygon([tuple(p*8) for p in P],fill=255)
    return np.asarray(im,float).reshape(H,8,W,8).mean((1,3))>127
def sym(R): return [(CX+x,y) for x,y in R]+[(CX-x,y) for x,y in R[::-1]]
def blob(x,y,rx,ry): return np.exp(-(((XX-x)/rx)**2+((YY-y)/ry)**2))
def grow(a,n=1): return nd.binary_dilation(a,iterations=n)
def fall(k,edge): # darkens towards the edge of a mask
    d=nd.distance_transform_edt(k); return -np.clip(1-d/edge,0,1)
class Pic:
    def __init__(s,seed): s.a=np.zeros((H,W,3)); s.r=np.random.default_rng(seed)
    def noise(s,z=1.):
        n=nd.gaussian_filter(s.r.standard_normal((H,W)),(.55*z,.9*z)); return n/n.std()
    def fill(s,k,ramp,L,rough=.16):
        i=np.clip(np.floor(L+.5+rough*s.noise()),0,len(ramp)-1).astype(int); s.a[k]=np.array(ramp)[i][k]
    def set(s,k,c): s.a[k]=c
    def edge(s,k,c=INK,where=True): s.a[(grow(k)&~k)&where]=c
    def line(s,P,c,k=True,w=1):
        im=Image.new('L',(W,H)); ImageDraw.Draw(im).line([tuple(p) for p in P],fill=255,width=w); q=(np.asarray(im)>0)&k; s.a[q]=c; return q
    def dot(s,x,y,c): s.a[int(y),int(x)]=c

# base faces: widths are half widths in pixels
F0=dict(cw=23.2,chin=92,ny=71.1,my=78.9,jw=.83,chw=7.4,ey=55,nw=6.6,mw=9,eye='normal',ex=11,brow=3,ba=0,frown=0,ears=1.,hollow=0.)
FACES=dict(
 square=dict(F0,cw=23.8,chin=92.4,ny=71.3,my=79.1,eye='heavy',jw=.885,chw=9,brow=3.4,ba=.6),
 lean=dict(F0,cw=22.8,chin=91.4,ny=70.8,my=78.5,jw=.79,chw=6.4,nw=6,mw=8.6,ex=10.6,brow=2.6,hollow=.5),
 round=dict(F0,cw=24.8,chin=91.4,ny=70.8,my=78.5,jw=.88,chw=8.8,nw=7.4,eye='heavy',ex=11.4),
 young=dict(F0,cw=22.8,chin=90.4,ny=70.4,my=77.8,jw=.81,chw=6.8,nw=5.8,mw=8.4,eye='wide',brow=2.4,ba=-.3),
 long=dict(F0,cw=23,chin=93,ny=71.5,my=79.5,jw=.83,chw=7.4,nw=6.6,mw=9,eye='heavy',brow=2.6,ba=-.6,ears=1.1,hollow=.4),
 broad=dict(F0,cw=24.4,chin=92.4,ny=71.3,my=79.1,jw=.83,chw=7.8,nw=7.6,mw=10.2,ex=11.4,ba=.2),
 boxer=dict(F0,cw=24,chin=92.4,ny=71.3,my=79.1,jw=.90,chw=9.6,nw=7.8,mw=9.8,eye='narrow',brow=3.6,ba=1.))
EYES=dict(narrow=2,normal=3,heavy=2,wide=3)

def man(o):
    p=Pic(o.get('seed',1)); f=FACES[o['face']]; S=SKIN[o.get('skin','fair')]; Hr=HAIR[o.get('hc','brown')]; Br=HAIR[o.get('bc',o.get('hc','brown'))]; age=o.get('age',.3); hat=o.get('hat')
    cx=CX; ey,ny,my,cy=f['ey'],f['ny'],f['my'],f['chin']; lx,rx=cx-f['ex'],cx+f['ex']
    # ---- bulkhead: plates, rivets, a pipe
    B=hx('14191c','1b2225','232c2f','2d383a','3a4746','4c5a57')
    p.fill(np.ones((H,W),bool),B,2.3+1.1*blob(40,40,46,60)-.6*(XX>84)-1.1*blob(112,136,30,50),.10)
    for y in (33,79): p.set((YY>y)&(YY<y+1),B[0]); p.set((YY>y+1)&(YY<y+2),B[3])
    for x in (9,): p.set((XX>x)&(XX<x+1),B[0]); p.set((XX>x+1)&(XX<x+2),B[3])
    for y in range(5,136,9): p.dot(5,y,B[4]); p.dot(5,y+1,B[0])
    pp=(XX>98)&(XX<105); p.fill(pp,B,1.2+3.2*np.exp(-((XX-100.6)/1.9)**2),.05); p.edge(pp)
    for y in (22,66,112): c=(XX>96)&(XX<107)&(YY>y)&(YY<y+6); p.fill(c,B,2+2.6*np.exp(-((XX-100.6)/2.4)**2),.05); p.edge(c)
    # ---- body
    C=CLOTH[o.get('cloth','khaki')]; tee=o.get('tee')
    body=m([(-8,146),(-6,124),(3,116.6),(18,111.6),(33,106),(40,101),(72,101),(79,106),(94,111.6),(109,116.6),(118,124),(120,146)])
    L=3.1+.9*blob(22,117,16,9)-1.1*np.clip((XX-50)/22,0,1)-.7*blob(8,140,12,14)-.8*blob(104,136,20,16)+fall(body,4)*.6
    for x,y,a in ((26,126,1),(84,128,-1),(40,134,.5)): L=L-1.0*np.exp(-((XX-x-(YY-y)*.25*a)/1.6)**2)*(YY>y-10)
    p.fill(body,C,L,.2); p.edge(body)
    cw,ch=f['cw'],f['chw']; jw=f['cw']*f['jw']
    fc=m(sym([(0,22),(12,23.2),(cw-3,29.4),(cw,39),(cw,50),(cw-.2,ey+7),((cw+jw)/2+1.2,ny-1.4),(jw,my),(jw-2.6,my+4.2),((jw+ch)/2-.2,cy-3.8),(ch-.6,cy-.9),(0,cy)]))
    # neck
    nk=m([(cx-18.4,80),(cx-18.4,99),(cx-15,107),(cx,117),(cx+15,107),(cx+18.4,99),(cx+18.4,80)],False)
    if tee: nk=m([(cx-18.4,80),(cx-18.6,101),(cx-15,108),(cx-7,112.6),(cx+7,112.6),(cx+15,108),(cx+18.6,101),(cx+18.4,80)],False)
    LN=3.1-.9*np.clip((XX-cx)/9,0,1)-2.3*np.clip(1.15-nd.distance_transform_edt(~np.roll(fc,3,0))/8,0,1)*np.clip((XX-cx+26)/22,.55,1)-.5*blob(cx,110,3,6)+.5*blob(cx-11,104,3,6)
    p.fill(nk,S,LN,.12); p.set(grow(nk)&~nk&(YY<104)&(YY>84),S[0])
    if tee:
        co=grow(nk,3)&~nk&(YY>99)&body; p.fill(co,C,3.6-1.*(XX>cx+4),.1); p.edge(co,C[1],body&~nk)
        p.edge(nk,C[0],co)
    else:
        us=m([(cx-7,111),(cx,115),(cx+7,111),(cx+3,120),(cx-3,120)],False)&nk|m([(cx-6,111),(cx+6,111),(cx+2,119),(cx-2,119)],False); p.fill(us,CLOTH['white'],3.4-1.4*(XX>cx),.05)
        for s in (-1,1):
            k=m([(cx+s*18.5,97),(cx+s*22.5,103),(cx+s*22,112),(cx+s*13,125.4),(cx+s*8,121),(cx+s*1,117.6),(cx+s*9,111),(cx+s*15,104)],False)
            p.fill(k,C,(4.1 if s<0 else 2.9)+fall(k,3)*.5+.5*blob(cx+s*19,106,4,6),.14); p.edge(k)
            sh=grow(k,2)&~grow(k)&body&(YY>112); p.set(sh,C[1])
        p.line([(cx,120),(cx,136)],INK); p.line([(cx-1,121),(cx-1,136)],C[4]);
        for y in (126,134): p.dot(cx-3,y,C[1]); p.dot(cx-3,y-1,C[5])
        if o.get('bars'):
            for s,c in ((-1,'d9dbd6'),(1,'9b9d9c')):
                x=int(cx+s*15-3); c=hx(c)[0]; k=np.zeros((H,W),bool); k[110:115,x:x+2]=1; k[110:115,x+4:x+6]=1; k[111,x:x+6]=1; k[113,x:x+6]=1; p.edge(k,C[0]); p.set(k,c)
        if o.get('pocket',1): p.line([(20,128),(38,128)],C[1],body); p.line([(20,129),(38,129)],C[4],body); p.line([(74,128),(93,128)],C[0],body)
    p.a[90:133]=p.a[93:136].copy(); p.a[133:]=p.a[127:130].copy()   # shoulders sit 3 px higher, so necks stay short
    # ---- ears
    e=f['ears']; bare=hat is None
    for s in (-1,1):
        k=m([(cx+s*(f['cw']-2),ey-6*e),(cx+s*(f['cw']+4*e),ey-7*e),(cx+s*(f['cw']+6.4*e),ey-2),(cx+s*(f['cw']+5*e),ey+6*e),(cx+s*(f['cw']+1.5),ey+11*e),(cx+s*(f['cw']-2),ey+8)])
        p.fill(k,S,(4.2 if s<0 else 3.1)+fall(k,2)*.5,.1); p.edge(k,INK if 0 else S[0]); q=m([(cx+s*(f['cw']+.6),ey-3),(cx+s*(f['cw']+3.4*e),ey-4),(cx+s*(f['cw']+3.6*e),ey+1),(cx+s*(f['cw']+1.6),ey+6)]); p.set(q,S[2] if s<0 else S[1])
    # ---- head
    cw,ch=f['cw'],f['chw']; jw=f['cw']*f['jw']
    # three calm planes: lit front, a side plane that follows the edge of the face, the underside of the jaw
    ax=np.abs(XX-cx); d=nd.distance_transform_edt(fc|(YY<ey)); R_=XX>cx
    L=4.15-.35*np.clip((XX-cx)/14,-.4,1)-(lambda t:t*1.5*np.clip(1.25-d/7,0,1)+(1-t)*.8*np.clip(1.1-d/3.2,0,1))(np.clip((XX-cx+5)/12,0,1))
    L-=.5*np.clip((YY-my-1)/6,0,1)*np.clip(1.2-d/4,0,1)*np.clip((XX-cx+14)/14,.3,1)
    L-=(f['hollow']+.55*max(0,age-.4))*(blob(cx-cw+6.5,ny+3,3.4,7)+blob(cx+cw-7,ny+3,3.4,7))
    L-= .95*blob(lx+1,ey-1.6,7,3.2)+1.0*blob(rx-1,ey-1.6,7,3.2)                       # eye sockets
    L-= (.55+.6*age)*(blob(lx+1,ey+4.6,5.4,1.7)+blob(rx-1,ey+4.6,5.4,1.7))
    if hat in ('cap','white','watch'): L-=1.4*np.clip(((50 if hat=='cap' else 50.5 if hat=='white' else 52.)-YY)/2.4,0,1)
    p.fill(fc,S,L,.045); p.set(grow(fc)&~fc&(YY>58),S[1])
    w_=(.022*(blob(lx-2,ey+13,6,5)+blob(rx+2,ey+13,6,5))*(fc))[...,None]; p.a*=1-w_*np.array((-.15,1,.9))   # warm cheeks
    # stubble zone
    bz=fc&(YY>np.interp(np.abs(XX-cx),[0,nw_:=f['nw'],nw_+5,cw-7,cw-3,cw],[ny+2.6,ny+2.6,my-2.4,my-4.6,ny-6,ey+6]))
    if o.get('beard')=='stubble' or (o.get('beard') in (None,'moustache') and age>.25):
        q=.24 if o.get('beard')=='stubble' else .10; ck_=(XX.astype(int)+YY.astype(int))%2==0; core=nd.binary_erosion(bz,iterations=2)
        for k,z in ((core,q),(bz&~core&ck_,q)): p.a[k]=p.a[k]*(1-z)+np.array((62,58,66.))*z
    # nose
    nw=f['nw']; n=lambda P,c,w=1:p.line([(cx+x,y) for x,y in P],c,fc,w)
    ball=m([(cx-2.2,ey-1),(cx+2.2,ey-1),(cx+2.8,ny-8),(cx+nw-1.6,ny-4.6),(cx+nw-.6,ny-1.6),(cx+nw-2.6,ny),(cx-nw+2.6,ny),(cx-nw+.6,ny-1.6),(cx-nw+1.6,ny-4.6),(cx-2.8,ny-8)])&fc
    p.fill(ball,S,4.75-1.0*np.clip((XX-cx-.6)/1.6,0,1)+.8*blob(cx-1.6,ny-4,2.2,2)-.9*np.clip((YY-ny+1.6)/1.4,0,1)-.35*(np.abs(XX-cx)>nw-2.6),.04)
    n([(2.6,ey+1),(3,ny-8)],S[3]); n([(3,ny-8),(nw-1.6,ny-5)],S[2]); n([(-nw+1,ny-4.6),(-nw,ny-3),(-nw+.4,ny-1)],S[2]); n([(nw-1,ny-4.6),(nw-.2,ny-3),(nw-.8,ny-1)],S[1])
    n([(-nw+2,ny),(-2,ny+.6),(1.4,ny+.6),(nw-2.6,ny)],S[2]); n([(-nw+2.6,ny-.4),(-nw+4,ny-.4)],S[0]); n([(nw-4.6,ny-.4),(nw-3.2,ny-.4)],S[0])
    n([(-1.4,ny+3),(-1.4,ny+5)],S[3]); n([(.8,ny+3),(.8,ny+5)],S[4])
    # folds of the face
    if age>.38: n([(-nw-1,ny-1),(-nw-3.4,ny+3),(-nw-4,ny+6)],S[3]); n([(nw,ny-1),(nw+2.6,ny+3),(nw+3,ny+6)],S[2])
    if age>.5 and bare:
        for y,w in ((36,10),(40,12)): n([(-w,y),(-w/2,y-1),(w/3,y),(w,y-1)],S[3])
    if age>.4: n([(-1,ey-6),(-1,ey-4)],S[2])
    # mouth
    mw=f['mw']; fr=o.get('mouth',f['frown'])
    lp=[c*np.array((.98,.88,.87)) for c in S]
    ul=m([(cx-mw+1,my),(cx-2.6,my-1.7),(cx,my-1.1),(cx+2.6,my-1.7),(cx+mw-1,my)],False); p.fill(ul,lp,2.9-.5*(XX>cx+2),0)
    ll=m([(cx-mw+3,my+1),(cx+mw-3,my+1),(cx+3.4,my+3.1),(cx-3.4,my+3.1)],False); p.fill(ll,lp,3.55+.5*blob(cx-1.5,my+2,3.4,1.2)-.6*(XX>cx+4),0)
    n([(-mw,my+fr*.8),(-mw+2,my),(-1,my),(0,my+.4),(1,my),(mw-2,my),(mw-.6,my+fr*.8)],S[1]); n([(-4,my),(4,my)],S[0]); n([(-3,my+4),(3.4,my+4)],S[3]); n([(-1,my+5),(3,my+5)],S[3])
    # eyes and brows
    ic=hx(o.get('iris','5b6b6e'))[0]; ws=np.array((222,212,198.)) if o.get('skin')!='brown' else np.array((214,202,188.)); op=EYES[f['eye']]
    ew=f['eye']; b=HAIR[o.get('brow',o.get('hc','brown'))]; t=f['brow']; ba=f['ba']
    for s,x in ((-1,lx),(1,rx)):
        x=int(round(x)); y=int(ey)-1; dim=1. if s<0 else .87; q=lambda dx,dy,c:p.dot(x+s*dx,y+dy,c)      # dx grows outwards
        for dx in range(-4,6): q(dx,-1 if -3<=dx<4 else 0,S[0])                                   # upper lid
        for dx in range(-3,6): q(dx,-2 if ew in('heavy','narrow') else -3,S[2])                    # crease
        if ew=='heavy': [q(dx,-2,S[3]) for dx in range(-2,5)]; [q(dx,-3,S[2]) for dx in range(-3,5)]
        lo={0:(-3,5),1:(-4,5),2:(-2,4)}
        for r_ in range(op):
            a_,b_=lo[r_]
            for dx in range(a_,b_): q(dx,r_,ws*dim*(.78 if r_==0 else 1))
            for X_ in range(x-2,x+2): p.dot(X_,y+r_,ic*dim*((.62,1.,1.18)[r_]))
        p.dot(x-1,y,INK); p.dot(x,y,INK); p.dot(x-1,y+1,INK); p.dot(x,y+1,INK); p.dot(x-2,y,np.array((240,238,230.)))
        q(-5,1,lp[3]); [q(dx,op,S[2] if dx not in(-3,4) else S[3]) for dx in range(-3,5)]
        if age>.45: [q(dx,op+3,S[2]) for dx in range(-3,3)]; q(6,1,S[3]); q(7,2,S[3])
        for i in range(-5,9):                                                                      # brow: thick inside, thin outside
            yb=-6+int(round(-ba*(i-1)/3.6))+(1 if i>5 else 0)+(1 if i==8 else 0); th=int(round(np.interp(i,[-5,-3,3,8],[t-1.2,t,t-.2,1.2])))
            for z in range(th): q(i,yb-z+1,b[(0 if s>0 else 1) if (i*2+z)%4 else (1 if s>0 else 2)])
    # ---- hair
    hs=o.get('hair','crew'); top={'crew':20.4,'part':18.2,'recede':20.8,'bald':0,'curly':16.4}[hs]
    if hs!='bald':
        ou=[(0,top),(13,top+1.6),(cw-1.6,top+8),(cw+1.6,top+19),(cw+1.4,ey-6),(cw+.6,ey+4),(cw-2,ey+5)]
        line_={'crew':[(cw-3,ey-4),(cw-4,40),(cw-7,33),(8,31),(0,31)],'recede':[(cw-3,ey-3),(cw-4,40),(cw-6,31),(12,25),(7,30),(0,30.6)],'curly':[(cw-3,ey-3),(cw-4.6,41),(cw-9,35),(8,33),(0,34)]}.get(hs)
        if line_: hm=m([(cx+x,y) for x,y in ou+line_]+[(cx-x,y) for x,y in (ou+line_)[::-1]][1:],False)
        else: hm=m([(cx+x,y) for x,y in ou]+[(cx+x,y) for x,y in [(cw-3,ey-4),(cw-4,41),(cw-6,35),(6,34),(-6,31),(-12,29),(-cw+5,35),(-cw+3,42),(-cw+3,ey-4)]]+[(cx-x,y) for x,y in ou[::-1]],False)
        g=np.arctan2(46-YY,XX-cx); R=np.hypot(XX-cx,YY-46)
        st=np.sin(g*46+p.noise(.8)*.9) if hs in('crew','recede') else np.sin((YY*1.5+np.abs(XX-cx+9)*-.55)*1.5+p.noise()*.8) if hs=='part' else p.noise(1.5)*1.1
        L=1.7+.55*st+1.0*blob(cx-9,top+7,10,5)-.8*np.clip((XX-cx-8)/12,0,1)-.4*(YY>ey-12)
        p.fill(hm,Hr,L,.15); p.edge(hm,INK,~fc); p.edge(hm,S[2],fc&(YY<ey-4))
        if hs=='part': p.line([(cx-10,29),(cx-12,24),(cx-12,20)],Hr[0],hm)
    else:
        hm=m([(cx-cw-1.4,40),(cx-cw+2,38),(cx-cw+3,ey-6),(cx-cw+1,ey+4),(cx-cw-1.6,ey+2)],False)|m([(cx+cw+1.4,40),(cx+cw-2,38),(cx+cw-3,ey-6),(cx+cw-1,ey+4),(cx+cw+1.6,ey+2)],False)
        p.fill(hm,Hr,1.6+.6*np.sin(XX*2.1+YY*.7)-.6*(XX>cx),.2); p.edge(fc|hm,S[0],(YY<44)); L=5.6*blob(cx-9,27,6,3); k=fc&(L>4); p.set(k,S[6])
    # ---- beards
    b=o.get('beard')
    if b in('full','short','goatee'):
        ex=5 if b=='full' else 1.2
        ck={'full':[(cw+.6,ey+2),(cw-3,ey+3),(cw-4.6,ny-4),(cw-10,ny+3),(nw+2,ny+3.4),(0,ny+2.6)],'short':[(cw+.4,ey+3),(cw-2,ey+4),(cw-3,ny-1),(cw-7,my-3),(nw+3,ny+4),(0,ny+3)],'goatee':[(mw+3.4,cy-2),(mw+3.4,my-2),(nw+1,ny+3.4),(0,ny+3)]}[b]
        lo=[(cw+.4,my-4),(jw+1,my+3),((jw+ch)/2+2.4,cy-4+ex*.6),(ch+.6,cy-1+ex),(0,cy+ex+.6)] if b!='goatee' else [(mw+1.6,cy),(0,cy+1.6)]
        k=m([(cx+x,y) for x,y in ck[::-1]+lo]+[(cx-x,y) for x,y in (ck[::-1]+lo)[::-1]],False)
        sp=ul|ll|((np.abs(XX-cx)<mw-1)&(YY>my)&(YY<my+1)); rag=grow(k)&~k&(p.r.random((H,W))<.35)&fc; k=(k|rag)&~sp
        L=1.55+.6*np.sin(XX*1.9+(XX-cx)*np.sign(XX-cx)*.0+np.abs(XX-cx)*(YY-ny)*.02+YY*.5+p.noise()*.9)+.6*blob(cx-12,my+4,6,8)-.9*np.clip((XX-cx-6)/12,0,1)-.7*blob(cx,my+4.5,6,1.4)+fall(k,2)*.3
        p.fill(k,Br,L,.2); p.edge(k,INK if b=='full' else Br[0],~fc)
        if b!='full':
            e_=k&fc&(p.r.random((H,W))<.16)&~((np.abs(XX-cx)<mw+1)&(YY<my+2)); p.a[e_]=p.a[e_]*.55+S[3]*.45
    if b in('moustache','pencil'):
        k=m([(cx-mw-1.6,my+1),(cx-mw+1,my-4),(cx-2,ny+2.4),(cx,ny+3.4),(cx+2,ny+2.4),(cx+mw-1,my-4),(cx+mw+1.6,my+1),(cx+mw-2,my-.4),(cx-mw+2,my-.4)],False) if b=='moustache' else (np.abs(np.abs(XX-cx)-mw/2-.2)<mw/2)&(np.abs(YY-(my-4.4+np.abs(XX-cx)*.16))<.8)
        p.fill(k,Br,1.7+.7*np.sin(XX*2.2+np.sign(XX-cx)*YY)+.4*(XX<cx)-.5*(XX>cx+3),.2)
    # ---- hats
    if hat=='cap':
        keep=p.a; p.a=np.roll(p.a,3,0)
        K=CLOTH['khaki']; kb=CLOTH['black']
        cr=m([(cx-31,38),(cx-37,31),(cx-37,23),(cx-29,15.6),(cx-14,10.6),(cx,9),(cx+14,10.6),(cx+29,15.6),(cx+37,23),(cx+37,31),(cx+31,38),(cx,30)])
        L=3.6+1.1*blob(cx-14,16,16,5)-1.*np.clip((XX-cx-4)/18,0,1)-1.1*np.clip((YY-25)/6,0,1)+fall(cr,3)*.5; p.fill(cr,K,L,.16); p.edge(cr);
        p.line([(cx-34,27),(cx-20,22.6),(cx,21),(cx+20,22.6),(cx+34,27)],K[1],cr)
        for a,b_ in (((cx-22,21),(cx-26,16)),((cx+16,20),(cx+21,14)),((cx-8,20),(cx-10,14))): p.line([a,b_],K[2],cr)
        bd=m([(cx-26,42),(cx-27,33),(cx-14,27.6),(cx,26),(cx+14,27.6),(cx+27,33),(cx+26,42),(cx,37)]); p.fill(bd,kb,1.7+1.*blob(cx-15,32,6,4),.12); p.edge(bd)
        vs=m([(cx-25.6,41.6),(cx-13,37),(cx,35.6),(cx+13,37),(cx+25.6,41.6),(cx+23,46.6),(cx+12,49.4),(cx,50.2),(cx-12,49.4),(cx-23,46.6)]); p.fill(vs,kb,.9+3.4*blob(cx-12,42,8,2.2)+1.6*blob(cx+10,41,6,1.4),.12); p.edge(vs)
        st=m([(cx-26,42.4),(cx-13,37.4),(cx,36),(cx+13,37.4),(cx+26,42.4),(cx+26,40),(cx+13,34.8),(cx,33.4),(cx-13,34.8),(cx-26,40)],False); G=hx('5c4320','94702f','cda24a','f0d68a'); p.fill(st,G,2.1+1.1*blob(cx-10,36,9,3)-.9*(XX>cx+8),.1); p.edge(st)
        for y in (0,):
            sh=m([(cx-3.4,24),(cx+3.4,24),(cx+3,29),(cx,32),(cx-3,29)],False); wg=m([(cx-8,18.6),(cx-3,21),(cx,18.6),(cx+3,21),(cx+8,18.6),(cx+4,24),(cx-4,24)],False)
            an=np.zeros((H,W),bool)
            for a,b_ in (((cx-7,30),(cx+6,22)),((cx+6,30),(cx-7,22))):
                im=Image.new('L',(W,H)); ImageDraw.Draw(im).line([a,b_],fill=255,width=1); an|=np.asarray(im)>0
            p.edge(an|sh|wg); p.set(an,G[2]); p.fill(wg,CLOTH['white'],4.2-1.*(XX>cx),.1); p.fill(sh,CLOTH['white'],3.8-1.2*(XX>cx),.05); p.set(sh&(YY<26),hx('4a5a86')[0])
    if hat=='cap': p.a=np.roll(p.a,-3,0); p.a[-3:]=keep[-3:]
    if hat=='white':
        K=CLOTH['white']; d=m([(cx-20,34),(cx-19,22),(cx-11,15),(cx,13.6),(cx+11,15),(cx+19,22),(cx+20,34)]); p.fill(d,K,3.7+.8*blob(cx-9,20,8,5)-1.4*np.clip((XX-cx-2)/14,0,1)-.9*np.clip((YY-24)/5,0,1),.12); p.edge(d)
        k=m([(cx-26,43),(cx-27.4,29),(cx-14,25.4),(cx,24.4),(cx+14,25.4),(cx+27.4,29),(cx+26,43),(cx+13,46),(cx,46.8),(cx-13,46)]); L=4.2+.6*blob(cx-13,33,8,5)-1.7*np.clip((XX-cx-4)/18,0,1)-.7*np.clip((YY-42)/3,0,1); p.fill(k,K,L,.1); p.edge(k)
        for y in (30,34,38,42): p.line([(cx-26,y+2.6),(cx-13,y),(cx,y-1),(cx+13,y),(cx+26,y+2.6)],K[3],k&(XX<cx+6)); p.line([(cx+6,y-.6),(cx+13,y),(cx+26,y+2.6)],K[2],k&(XX>cx+6))
    if hat=='watch':
        K=CLOTH['navy']; d=m([(cx-25.4,38),(cx-25,26),(cx-19,16),(cx-9,11.4),(cx,10.6),(cx+9,11.4),(cx+19,16),(cx+25,26),(cx+25.4,38)]); rib=np.sin((XX-cx)/(np.sqrt(np.clip(1-((YY-40)/36)**2,.15,1)))*1.55); p.fill(d,K,2.3+.55*rib+1.*blob(cx-10,20,8,7)-1.1*np.clip((XX-cx-2)/16,0,1),.12); p.edge(d)
        k=m([(cx-26,46),(cx-27,36),(cx-14,33),(cx,32),(cx+14,33),(cx+27,36),(cx+26,46),(cx+13,48.4),(cx,49),(cx-13,48.4)]); p.fill(k,K,2.8+.7*np.sin((XX-cx)*1.57)+.8*blob(cx-14,38,8,5)-1.3*np.clip((XX-cx-2)/18,0,1),.08); p.edge(k)
    if hat=='phones':
        t0=top-1.6 if top else 17; arc=lambda g_:m(sym([(0,t0-g_),(14,t0+1.6-g_),(cw,t0+10-g_*.7),(cw+3.6+g_*.6,34),(cw+4.4+g_*.6,50)]))
        k=arc(3)&~arc(0)&(YY<50); p.fill(k,CLOTH['black'],2.2+1.8*blob(cx-14,18,9,6),.08); p.edge(k)
        for s in (-1,1):
            c=m([(cx+s*(cw+1),ey-9),(cx+s*(cw+6),ey-9.6),(cx+s*(cw+9),ey-5),(cx+s*(cw+9),ey+7),(cx+s*(cw+6),ey+11.6),(cx+s*(cw+1),ey+11)]); p.fill(c,CLOTH['black'],(1.6 if s>0 else 2.)+(2.6 if s<0 else 1.2)*blob(cx+s*(cw+5.4),ey-3,1.8,4),.08); p.edge(c); p.line([(cx+s*(cw+2),ey-8),(cx+s*(cw+2),ey+10)],CLOTH['black'][0],c)
    # one grade over the whole picture: a little less color, darker corners in steps
    g=p.a.mean(-1,keepdims=True); a=g+(p.a-g)*.88; v=np.round(np.clip(((XX-50)/74)**2+((YY-58)/96)**2-.34,0,1)*7+.35*((XX.astype(int)+YY.astype(int))%2))/7; a=a*(1-.50*v[...,None])
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))
def red(im):
    a=np.asarray(im,float)/255; l=(a@np.array((.5,.38,.12)))**1.05; n=np.round(l*13)/13
    return Image.fromarray((np.clip(np.stack([n*1.08+.05,n**1.5*.36+.015,n**1.5*.28+.02],-1),0,1)*255).astype('uint8'))
# Officers are all white, and Black sailors serve as stewards, because that is how the wartime submarine force was.
CREW=dict(
 lieutenant=dict(face='square',mouth=0,hat='cap',hc='dark',bars=1,age=.35,seed=1),
 chief=dict(face='round',mouth=1,hair='recede',hc='dark',beard='moustache',age=.5,skin='tan',seed=2,iris='6b5a45'),
 seaman=dict(face='young',mouth=-1,hat='white',hc='blond',cloth='blue',age=0,seed=3,iris='5d7f9a'),
 sonarman=dict(face='lean',hat='phones',hair='part',hc='brown',cloth='blue',age=.15,seed=4,iris='64705a'),
 motormac=dict(face='boxer',hat='watch',hc='black',beard='full',cloth='white',tee=1,age=.5,skin='tan',seed=5,iris='5a4030'),
 torpedoman=dict(face='broad',hair='curly',hc='red',beard='short',cloth='blue',skin='ruddy',age=.25,seed=6,iris='5f8478'),
 steward=dict(face='lean',hair='crew',hc='black',beard='pencil',cloth='blue',skin='brown',age=.15,seed=7,iris='3a2820'),
 engineer=dict(face='long',mouth=1,hair='bald',hc='brown',bars=1,age=.65,seed=8,iris='5f7070'),
 ensign=dict(face='young',hat='cap',hc='brown',bars=0,age=.05,seed=9,iris='5a5040'),
 radioman=dict(face='long',hat='phones',hair='part',hc='blond',cloth='blue',beard='stubble',age=.2,seed=10,iris='5d7f9a'),
 cook=dict(face='round',hat='white',hc='brown',cloth='white',tee=1,beard='moustache',age=.4,skin='ruddy',seed=11),
 electrician=dict(face='boxer',hair='crew',hc='dark',cloth='blue',beard='stubble',age=.4,seed=12,iris='5a4030'),
 quartermaster=dict(face='broad',hat='watch',hc='brown',cloth='blue',age=.3,mouth=1,seed=13,iris='5f8478'),
 gunner=dict(face='square',hair='part',hc='black',beard='full',cloth='white',tee=1,skin='tan',age=.3,seed=14,iris='3f3026'),
 oldhand=dict(face='long',hat='watch',hc='grey',brow='grey',beard='short',cloth='navy',age=.7,skin='ruddy',seed=15,iris='5d7f9a'),
 fireman=dict(face='young',hair='curly',hc='dark',cloth='white',tee=1,age=.05,skin='tan',mouth=0,seed=16,iris='5a4030'),
 torpedo2=dict(face='lean',hair='recede',hc='blond',beard='goatee',cloth='blue',age=.35,seed=17,iris='64705a'),
 helmsman=dict(face='broad',hat='white',hc='black',cloth='blue',age=.15,skin='tan',seed=18,iris='3f3026'),
 commofficer=dict(face='lean',hair='part',hc='black',bars=1,beard='pencil',age=.3,skin='fair',seed=19,iris='5b6b6e'),
 machinist2=dict(face='round',hair='bald',hc='red',beard='full',cloth='blue',age=.5,skin='ruddy',seed=20,iris='5f8478'))
def sheet(names,cols,k,out,gap=4):
    r=-(-len(names)//cols); s=Image.new('RGB',((W*k+gap*k)*cols-gap*k,(H*k+gap*k)*r-gap*k),(11,16,15))
    for i,n in enumerate(names): s.paste(man(CREW[n]).resize((W*k,H*k),0),(i%cols*(W+gap)*k,i//cols*(H+gap)*k))
    s.save(out)
if __name__=='__main__':
    L=list(CREW); sheet(L,5,1,'crew-white.png')
    im=Image.open('crew-white.png'); out=Image.new('RGB',im.size,(11,16,15))
    for i,n in enumerate(L): out.paste(red(man(CREW[n])),(i%5*(W+4),i//5*(H+4)))
    out.save('crew-red.png')
