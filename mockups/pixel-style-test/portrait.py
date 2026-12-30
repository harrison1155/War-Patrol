import numpy as np, sys
from PIL import Image
W,H,SS=112,136,3
def L(v): return np.sqrt((v*v).sum(-1))
def sm(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def ssub(a,b,k): return -sm(-a,b,k)
def ell(p,c,r):
    r=np.array(r,float); q=p-np.array(c,float); a=L(q/r); b=L(q/(r*r)); return np.where(b>1e-6,a*(a-1)/np.maximum(b,1e-6),-r.min())
def cap(p,a,b,r1,r2=None):
    r2=r1 if r2 is None else r2
    a=np.array(a,float);b=np.array(b,float);ab=b-a
    h=np.clip(((p-a)@ab)/(ab@ab),0,1); return L(p-a-h[...,None]*ab)-(r1+(r2-r1)*h)
def mir(p): q=p.copy(); q[...,0]=np.abs(q[...,0]); return q
def smooth(e0,e1,x): t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)

def head(p):
    m=mir(p)
    d=ell(p,(0,.42,-.18),(.74,.80,.92))
    d=sm(d,ell(p,(0,-.22,.12),(.565,.80,.66)),.16)
    d=sm(d,cap(m,(.52,-.50,.0),(.18,-.95,.46),.14,.14),.17)      # jaw line
    d=sm(d,ell(p,(0,-.93,.585),(.20,.14,.14)),.13)                 # chin
    d=sm(d,cap(m,(.37,-.15,.60),(.58,-.05,.20),.10,.09),.13)      # cheekbone
    d=sm(d,cap(m,(.12,.255,.76),(.47,.225,.56),.085,.075),.09)      # brow
    d=ssub(d,ell(m,(.285,.06,.93),(.19,.13,.24)),.10)             # socket
    d=sm(d,ell(p,(0,-.56,.60),(.32,.26,.20)),.14)                 # muzzle
    d=ssub(d,ell(m,(.50,-.45,.72),(.09,.20,.10)),.16)             # hollow cheek
    n=cap(p,(0,.18,.76),(0,-.20,.99),.062,.085)
    n=sm(n,ell(p,(0,-.235,1.0),(.105,.09,.10)),.05)
    n=sm(n,ell(m,(.115,-.265,.885),(.068,.065,.10)),.045)
    d=sm(d,n,.075)
    d=ssub(d,ell(m,(.06,-.33,.94),(.035,.03,.05)),.02)
    d=ssub(d,cap(m,(.17,-.33,.90),(.31,-.55,.77),.018),.06)       # nasolabial
    d=ssub(d,cap(p,(0,-.345,.87),(0,-.44,.85),.012),.04)
    ul=cap(m,(.0,-.500,.805),(.20,-.540,.715),.034,.016)
    ll=cap(m,(.0,-.605,.790),(.17,-.570,.725),.042,.018)
    d=sm(d,ul,.035); d=sm(d,ll,.045)
    d=ssub(d,cap(m,(0,-.553,.848),(.24,-.540,.735),.012),.018)
    d=ssub(d,cap(p,(-.09,-.735,.85),(.09,-.735,.85),.02),.06)
    # ears
    q=rot(m-np.array((.70,.0,-.10)),-.22,0.); e=ell(q,(0,0,0),(.075,.215,.135)); e=sm(e,ell(q,(-.02,-.17,.03),(.06,.08,.06)),.04); e=ssub(e,ell(q,(.085,.03,.025),(.035,.12,.065)),.03)
    d=sm(d,ell(m,(.60,-.10,-.08),(.12,.26,.17)),.10); d=sm(d,e,.06)
    return d
def lids(p):
    m=mir(p); c=np.array((.282,.058,.625)); q=m-c
    s=L(q)-.172
    x=(q[...,0])/.155
    up=.040*(1-x**2*.9)+.008*x; lo=-.038*(1-x**2)+.008*x
    op=np.maximum(q[...,1]-up, lo-q[...,1])       # <0 inside opening
    op=np.maximum(op,np.abs(x)-1)
    return np.maximum(s,-op*.8)
def eyes(p):
    m=mir(p); return L(m-np.array((.282,.058,.625)))-.150
def neck(p):
    d=cap(p,(0,-.5,-.18),(0,-1.9,-.42),.45,.40)
    m=mir(p); d=sm(d,cap(m,(.55,-.35,-.25),(.12,-1.55,.12),.09,.08),.12)
    return sm(d,ell(p,(0,-1.17,.10),(.08,.10,.08)),.08)
def torso(p):
    m=mir(p)
    d=ell(p,(0,-2.75,-.45),(1.25,1.25,.72))
    d=sm(d,cap(m,(.35,-1.55,-.5),(1.45,-2.02,-.5),.28,.42),.25)
    d=ssub(d,cap(p,(0,-1.0,-.05),(0,-1.85,.33),.40,.10),.05)
    # placket + pocket fold
    d=d-.014*np.exp(-(np.abs(p[...,0])-.10)**2/.0008)*(p[...,2]>0)
    f=.006*np.sin(p[...,0]*9+p[...,1]*6)*np.sin(p[...,1]*5-p[...,0]*3)
    return d+f
def collar(p):
    m=mir(p); 
    # stand + folded wings: slab following the neck
    q=m.copy(); r=np.sqrt(q[...,0]**2+(q[...,2]+.35)**2)
    y=q[...,1]+1.20+ .42*smooth(-.4,.55,q[...,2])
    shell=np.abs(r-(.60-.20*y))-.03
    band=np.maximum(shell,np.abs(y)-.17)
    band=np.maximum(band,-(q[...,0]-.10-.25*np.maximum(-y,0)) )
    w=cap(m,(.26,-1.52,.33),(.50,-1.75,.38),.05,.05)
    a=np.array((.13,-1.72,.34)); 
    tri=np.maximum.reduce([np.abs(m[...,2]-.30+.30*(m[...,0]-.3)+.12*(m[...,1]+1.6))-.03, -(m[...,0]-.11+.10*(m[...,1]+1.5)), m[...,0]-.58, (-m[...,1]-1.93)+.85*(m[...,0]-.12), m[...,1]+1.42-.25*(m[...,0]-.2)])
    return sm(band,tri*.85,.05)
def cinv(p):  # cap space, tilted
    a=.07; y=p[...,1]-.62; z=p[...,2]+.1
    q=p.copy(); q[...,1]=y*np.cos(a)-z*np.sin(a)*-1*-1; q[...,2]=z*np.cos(a)+y*np.sin(a); return q
def band(p):
    q=cinv(p); r=np.sqrt((q[...,0]/.80)**2+(q[...,2]/.95)**2)
    return np.maximum((r-1)*.78,np.abs(q[...,1]-.02)-.15)-.012
def crown(p):
    q=cinv(p); y=q[...,1]
    y=y-.12*smooth(-.2,1.1,q[...,2])
    r=np.sqrt((q[...,0]/1.10)**2+(q[...,2]/1.20)**2)
    d=ell(np.stack([q[...,0],y,q[...,2]],-1),(0,.33,.0),(.98,.13,1.12))
    rl=np.sqrt((q[...,0]/.80)**2+(q[...,2]/.95)**2); low=np.maximum((rl-1-.45*np.clip(y,0,.5))*.7,np.abs(y-.14)-.17)
    d=sm(d,low,.12)
    d=d+.010*np.sin(q[...,0]*7+q[...,2]*4)*smooth(.2,.5,y)
    return d*.8
def visor(p):
    q=cinv(p); x,y,z=q[...,0],q[...,1],q[...,2]
    r=np.sqrt((x/.79)**2+((z-.32)/1.06)**2)
    top=-.10-.50*np.maximum(z-.80,0)-.20*x*x
    d=np.maximum(np.abs(y-top)-.016,(r-1)*.72); d=np.maximum(d,-(z-.45))
    return d*.8
def emblem(p):
    q=cinv(p); a=ell(q,(0,.13,.985),(.055,.10,.04)); b=ell(mir(q),(.09,.17,.97),(.075,.035,.03)); return np.minimum(a,b)
def strap(p):
    q=cinv(p); r=np.sqrt((q[...,0]/.825)**2+(q[...,2]/.975)**2)
    return np.maximum(np.abs(r-1)*.8-.02,np.abs(q[...,1]+.085)-.028)
def insignia(p):
    m=mir(p); c=np.array((.315,-1.60,.345)); q=m-c
    return np.minimum(ell(q,(-.04,0,0),(.020,.06,.04)),ell(q,(.04,0,0),(.020,.06,.04)))
def shirt_t(p): # white undershirt
    q=p; r=np.sqrt(q[...,0]**2+(q[...,2]+.32)**2); y=q[...,1]+1.42+.22*smooth(-.3,.4,q[...,2])
    return np.maximum(np.abs(r-.53)-.04,np.abs(y)-.10)
PARTS=[head,lids,eyes,neck,torso,collar,band,crown,visor,emblem,strap,insignia,shirt_t]
def mapd(p):
    ds=np.stack([f(p) for f in PARTS],-1)
    hn=sm(ds[...,0],ds[...,3],.10); hn=np.where(ds[...,3]<ds[...,0],hn,hn)
    ds[...,0]=np.where(ds[...,0]<=ds[...,3],hn,ds[...,0]); ds[...,3]=np.where(ds[...,3]<ds[...,0],hn,ds[...,3])
    hl=sm(ds[...,0],ds[...,1],.035); ds[...,0]=np.where(ds[...,0]<=ds[...,1],hl,ds[...,0]); ds[...,1]=np.where(ds[...,1]<ds[...,0],hl,ds[...,1])
    return ds.min(-1),ds.argmin(-1)
def rot(v,ay,ax):
    x,y,z=v[...,0],v[...,1],v[...,2]
    y,z=y*np.cos(ax)-z*np.sin(ax), y*np.sin(ax)+z*np.cos(ax)
    return np.stack([x*np.cos(ay)+z*np.sin(ay),y,-x*np.sin(ay)+z*np.cos(ay)],-1)
def noise(p,s):
    q=np.floor(p*s).astype(np.int64); n=(q[...,0]*374761393+q[...,1]*668265263+q[...,2]*2147483647)
    n=(n^(n>>13))*1274126177; return ((n^(n>>16))&1023)/1023.
def render(mode,YAW=-.36,PITCH=.02):
    w,h=W*SS,H*SS
    X,Y=np.meshgrid((np.arange(w)+.5)/w-.5,.5-(np.arange(h)+.5)/h)
    span=3.5; o=np.stack([X*span*W/H,Y*span-.24,np.full_like(X,9.)],-1)
    tgt=np.stack([X*span*W/H*.0+X*span*W/H*1.0,Y*span-.24,np.zeros_like(X)],-1)
    eye=np.array((0,-.3,14.)); rd=tgt-eye; rd/=L(rd)[...,None]; ro=np.broadcast_to(eye,rd.shape).copy()
    ro=rot(ro,YAW,PITCH); rd=rot(rd,YAW,PITCH)
    N=w*h; ro=ro.reshape(-1,3); rd=rd.reshape(-1,3); t=np.full(N,11.); alive=np.ones(N,bool); hit=np.zeros(N,bool); mat=np.full(N,-1)
    for i in range(90):
        ix=np.where(alive)[0]
        if len(ix)==0: break
        d,m=mapd(ro[ix]+rd[ix]*t[ix,None]); h1=d<.0015
        hit[ix[h1]]=True; mat[ix[h1]]=m[h1]; t[ix]+=np.where(h1,0,d*.8); alive[ix[h1]]=False; alive[ix[t[ix]>18]]=False
    ix=np.where(hit)[0]; p=ro[ix]+rd[ix]*t[ix,None]; mt=mat[ix]
    e=.004; n=np.zeros_like(p)
    for s in ((1,-1,-1),(-1,-1,1),(-1,1,-1),(1,1,1)):
        s=np.array(s,float); n+=s*mapd(p+s*e)[0][:,None]
    n/=L(n)[:,None]
    def shadow(ld,k):
        r=np.ones(len(p)); tt=np.full(len(p),.03)
        for i in range(34):
            d=mapd(p+n*.012+ld*tt[:,None])[0]; r=np.minimum(r,np.clip(k*d/tt,0,1)); tt+=np.clip(d,.02,.14)
        return r
    ao=np.zeros(len(p)); sca=1.
    for i in range(1,6):
        hh=.05*i; ao+=(hh-mapd(p+n*hh)[0])*sca; sca*=.72
    ao=np.clip(1-1.7*ao,0,1)
    mt=np.where((mt==3)&(p[:,1]<-1.36)&(np.abs(p[:,0])>.24),5,mt); mat[ix]=mt
    # base colour
    C=dict(skin=(.72,.455,.335),khaki=(.55,.475,.335),black=(.055,.055,.065),gold=(.74,.57,.25),white=(.74,.72,.66),silver=(.62,.64,.66))
    col=np.zeros_like(p); m2=mir(p); sk=(mt==0)|(mt==1)|(mt==3); col[sk]=C['skin']
    g=lambda c,s: np.exp(-(((m2-np.array(c))/np.array(s))**2).sum(-1))
    red=g((.42,-.18,.62),(.22,.18,.4))*.55+g((0,-.24,1.02),(.13,.12,.2))*.6+g((.8,0,-.1),(.15,.25,.2))*.5
    col[sk]*= (1-red[:,None]*np.array((.0,.17,.20)))[sk]
    beard=smooth(-.30,-.5,p[:,1]+.25*np.abs(p[:,0])*0)*smooth(-1.5,-1.05,p[:,1])*smooth(-.15,.15,p[:,2])
    beard*=1-g((.0,-.55,.85),(.19,.055,.3))*.9
    col[sk]*= (1-beard[:,None]*np.array((.36,.27,.19)))[sk]
    lip=np.clip(g((.0,-.555,.80),(.18,.050,.16))*1.4,0,1); col[sk]=(col*(1-lip[:,None]*np.array((.14,.36,.30))))[sk]
    bag=g((.27,-.055,.74),(.13,.035,.12)); col[sk]=(col*(1-bag[:,None]*np.array((.22,.24,.16))))[sk]
    nz=noise(p,26); col[sk]=(col*(1-.05*nz[:,None]))[sk]
    for (ax,ay,bx_,by_,ww,a) in ((.36,-.30,.33,-.62,.022,.20),(.46,.03,.56,-.02,.016,.28),(.46,.0,.55,-.07,.014,.2)):
        A=np.array((ax,ay));B_=np.array((bx_,by_)); ab=B_-A; hh=np.clip(((m2[:,:2]-A)@ab)/(ab@ab),0,1); dd=L(m2[:,:2]-A-hh[:,None]*ab); col[sk]=(col*(1-a*np.exp(-(dd/ww)**2)[:,None]*np.array((.7,1,1))))[sk]
    # brows
    bx=m2[:,0]; by=p[:,1]-(.232+.028*np.sin(np.clip((bx-.10)/.42,0,1)*np.pi*.8)); bw=.040*(1-.55*np.clip((bx-.2)/.32,0,1))
    br=(np.abs(by)<bw)&(bx>.095)&(bx<.50)&(p[:,2]>.35)&sk; col[br]=(.17,.115,.075)
    # hair on the sides
    ear=ell(m2,(.74,.0,-.10),(.10,.235,.16))
    hair=sk&(mt!=3)&(p[:,1]>(-.05+.12*smooth(.0,.35,p[:,2])-.45*smooth(-.35,-.6,p[:,2])))&(p[:,2]<.33-.10*smooth(.1,.4,-p[:,1]+.3))&(ear>.01)&(np.abs(p[:,0])>.4)
    sb=sk&(mt!=3)&(p[:,1]>-.20)&(p[:,2]<.17)&(p[:,2]>.0)&(np.abs(p[:,0])>.4)
    hair|=sb&(ear>.03); st=noise(p*np.array((1,.35,1)),34)
    col[hair]=np.array((.115,.078,.052))*(0.72+.6*st[hair,None])
    for i,c in ((4,'khaki'),(5,'khaki'),(6,'black'),(7,'khaki'),(8,'black'),(9,'gold'),(10,'gold'),(11,'silver'),(12,'white')): col[mt==i]=C[c]
    ey=mt==2; q=m2-np.array((.282,.058,.625)); col[ey]=(.50,.46,.41)
    gx=np.sign(p[:,0])*.0+p[:,0]-np.sign(p[:,0])*.282 - (GAZE); gy=q[:,1]-.004; rr=np.sqrt(gx**2+gy**2)
    col[ey&(rr<.074)]=(.20,.25,.27); col[ey&(rr<.034)]=(.02,.02,.02)
    # lighting (world -> model)
    def W2(v): v=np.array(v,float); v/=np.linalg.norm(v); return rot(v[None],YAW,PITCH)[0]
    v=-rd[ix]
    if mode=='white':
        LS=[((-.80,.55,.52),(2.15,1.80,1.36),1,9),((.95,.10,-.38),(.38,.55,.66),1,8),((.5,-.1,1),(.07,.085,.105),0,0)]; amb=np.array((.060,.075,.092)); 
    else:
        LS=[((-.80,.55,.52),(1.25,.13,.075),1,9),((.95,.10,-.38),(.40,.05,.03),1,8),((.5,-.1,1),(.14,.03,.03),0,0)]; amb=np.array((.13,.032,.035)); 
    out=col*amb*ao[:,None]*(.7+.3*n[:,1:2])
    for d,c,sh,k in LS:
        ld=W2(d); nl=n@ld; s=shadow(ld,k) if sh else np.ones(len(p)); c=np.array(c)
        wr=np.where(sk[:,None],np.stack([np.clip((nl+.22)/1.22,0,1),np.clip((nl+.07)/1.07,0,1),np.clip(nl,0,1)],-1),np.clip(nl,0,1)[:,None])
        s3=np.where(sk[:,None],np.stack([s**.75,s,s**1.15],-1),s[:,None])
        out+=col*c*wr*s3*(.45+.55*ao[:,None])
        hv=ld+v; hv/=L(hv)[:,None]; nh=np.clip((n*hv).sum(-1),0,1)
        sp=np.where(sk&~hair,.10*nh**18,0)+np.where((mt==8),.35*nh**30,0)+np.where((mt==9)|(mt==10)|(mt==11),.9*nh**14,0)+np.where(ey,1.2*nh**90,0)
        out+=c*(sp*s*(nl>0))[:,None]
    img=np.zeros((N,3)); bg=np.stack([X,Y],-1).reshape(-1,2)
    gl=np.clip(.55+.5*bg[:,1]-.5*bg[:,0],0,1); gl=np.round(gl*4)/4*.6
    pipe=lambda c,w:np.clip(1-((bg[:,0]-c)/w)**2,0,1)**.5
    gl=gl+.45*pipe(.33,.035)+.30*pipe(.43,.05)-.45*(np.abs(bg[:,0]-.375)<.010)+.35*pipe(-.42,.045)-.4*(np.abs(bg[:,0]+.365)<.010); gl=np.maximum(gl,-.15); b0=np.array((.030,.045,.050)) if mode=='white' else np.array((.05,.008,.010))
    img[:]=b0*(.35+1.5*gl[:,None]); img[ix]=out
    img=img/(1+img*.28); img=np.clip(img,0,1)**(1/2.2)
    return img.reshape(h,w,3).reshape(H,SS,W,SS,3), np.where(mat.reshape(h,w)<0,99,mat.reshape(h,w))
GAZE=-.018
def down(im): return im.mean((1,3))
def pal(im,n,dither,seed=1,mask=None):
    # k-means in a luma-weighted space, then light ordered dither
    wts=np.array((.9,1.3,.8)); px=(im*wts).reshape(-1,3); r=np.random.default_rng(seed)
    o=np.argsort(px.sum(1)); c=px[o[np.linspace(0,len(o)-1,n).astype(int)]].copy()
    for _ in range(40):
        a=((px[:,None]-c[None])**2).sum(-1).argmin(1)
        for k in range(n):
            if (a==k).any(): c[k]=px[a==k].mean(0)
    B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
    y,x=np.indices(im.shape[:2]); q=(im*wts)+(B[y%4,x%4]*dither*(mask if mask is not None else 1))[...,None]
    a=((q.reshape(-1,1,3)-c[None])**2).sum(-1).argmin(1); return (c[a]/wts).reshape(im.shape)
if __name__=='__main__':
    outs=[]
    for m in sys.argv[1].split(','):
        im,mt=render(m); mk=(mt[1::SS,1::SS]!=99)*1.; lo=down(im); np.save(f'face_{m}.npy',lo)
        ms=mt[1::SS,1::SS]; sk=np.isin(ms,(0,1,2,3)); n=(15,18) if m=='white' else (11,12); q=lo.copy()
        for g,k in ((sk,n[0]),(~sk,n[1])):
            f=lo.copy(); f[~g]=lo[g].mean(0); q[g]=pal(f,k,.018,mask=mk)[g]; Image.fromarray((np.clip(q,0,1)*255+.5).astype('uint8')).save(f'face_{m}.png'); outs.append(Image.open(f'face_{m}.png').resize((W*6,H*6),0))
    s=Image.new('RGB',(W*6*len(outs),H*6)); [s.paste(o,(W*6*i,0)) for i,o in enumerate(outs)]; s.save('face_sheet.png')
