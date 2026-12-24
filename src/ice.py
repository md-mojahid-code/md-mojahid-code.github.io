# the ice under the penguins, drawn sharp: blocks of the drawing itself, cut out along their edges and laid one in front of the other, larger towards the front
import cv2, numpy as np
from PIL import Image
import os
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','scene','')
BIG=os.environ.get('ICE4','ice-4x.png')      # ice-blue.webp, four times larger (Real-ESRGAN, the model for drawings). Not in here because of its size
Q=1.6; W,H=1500,1430; X0=40
SR=cv2.cvtColor(cv2.imread(BIG),cv2.COLOR_BGR2RGB).astype(np.float32); A=np.asarray(Image.open(S+'ice-blue.webp').convert('RGBA'))[...,3].astype(np.float32)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def curve(P,n=700):
    P=np.float32(P); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; t=np.linspace(0,d[-1],n); o=[]
    for k in (0,1):            # a soft way through all points
        m=np.gradient(P[:,k],d); i=np.clip(np.searchsorted(d,t,'right')-1,0,len(d)-2); h=d[i+1]-d[i]; u=(t-d[i])/h; o.append((2*u**3-3*u**2+1)*P[i,k]+(u**3-2*u**2+u)*h*m[i]*.8+(-2*u**3+3*u**2)*P[i+1,k]+(u**3-u**2)*h*m[i+1]*.8)
    return np.stack(o,1)
M1=[(343,650),(343,505),(350,488),(378,478),(430,475),(480,479),(560,485),(620,489),(680,501),(740,528),(800,533),(850,546),(900,566),(950,592),(982,620),(992,650)]
M2=[(-6,650),(-6,506),(50,503),(100,506),(160,512),(215,524),(280,546),(340,574),(380,591),(420,610),(468,630),(488,650)]
M3=[(838,600),(846,556),(860,512),(876,478),(908,458),(950,461),(1010,454),(1060,443),(1110,439),(1156,440),(1184,456),(1204,487),(1208,505),(1197,534),(1196,600)]
M5=[(1290,650),(1292,572),(1318,560),(1340,552),(1370,549),(1402,547),(1446,552),(1470,565),(1481,594),(1500,599),(1560,599),(1634,597),(1658,606),(1670,630),(1690,650)]
rng=np.random.default_rng(5)
def noise(shape,cell,seed):
    r=np.random.default_rng(seed); g=r.random((shape[0]//cell+3,shape[1]//cell+3)).astype(np.float32); return cv2.resize(g,(shape[1]+2*cell,shape[0]+2*cell),interpolation=cv2.INTER_CUBIC)[cell:cell+shape[0],cell:cell+shape[1]]
hh,ww=round(H*Q),round(W*Q); Y,X=np.mgrid[0:hh,0:ww].astype(np.float32); out=np.zeros((hh,ww,3),np.float32)
top=cv2.resize(SR[:, X0*4:(X0+W)*4],(ww,round(644*Q)),interpolation=cv2.INTER_AREA); out[:top.shape[0]]=top; out[top.shape[0]:]=(252,228,192)
al=np.full((hh,ww),255,np.float32); al[:top.shape[0]]=cv2.resize(A[:,X0:X0+W],(ww,top.shape[0]),interpolation=cv2.INTER_AREA)
def wob(n,amp,seed,step=60):
    g=np.random.default_rng(seed); k=g.uniform(-1,1,n//step+4); return np.interp(np.arange(n),np.arange(len(k))*step,k)*amp
def bed(a,b,c,d,s,fl,t,soft,seed):
    global out
    f=s*Q/4; p=cv2.resize(SR[c*4:d*4,a*4:b*4],None,fx=f,fy=f,interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC); p=p[:,::-1] if fl else p; p=p[:,:ww] if p.shape[1]>=ww else np.concatenate([p,p[:,::-1]],1)[:,:ww]; y=round(t*Q); h=min(p.shape[0],hh-y); q=np.zeros_like(out); q[y:y+h]=p[:h]
    ln=(t+soft+wob(ww,soft*.8,seed,int(70*Q))+wob(ww,soft*.35,seed+9,int(19*Q)))*Q; m=smooth(-3*Q,3*Q,Y-ln[None,:])*(Y<y+h); out=out*(1-m[...,None])+q*m[...,None]; cov[:]=np.maximum(cov,m)
cov=np.zeros((hh,ww),np.float32)      # where the picture is new
INK=np.float32([24,62,158]); SHADE=np.float32([112,146,214])
def stroke(o,tone,seed,ink=np.float32([52,92,186]),gap=5.8,turn=-.62):
    # tone as an engraver sets it: parallel lines, thin in the light and thick in the dark
    wx=(noise((hh,ww),int(60*Q),seed+3)-.5)*26*Q; u=(X*np.cos(turn)-Y*np.sin(turn)+wx)/Q; l=np.abs((u/gap)%1-.5)*2; half=np.clip(tone,0,.92)*.8; e=np.clip((half-l)*gap*Q*.5+.5,0,1)*(tone>.10)*(noise((hh,ww),int(14*Q),seed+31)>.13); return o*(1-e[...,None]*.62)+ink*e[...,None]*.62
def lay(P,s,x,y,flip,shade=46,line=2.1,seed=1,k=1.0):
    """P: the outline of a block in the drawing, s: how much larger, x and y: where the left end and the highest point of it lie in the new picture"""
    global out
    C=curve(P); x0,x1=C[:,0].min(),C[:,0].max(); y0=C[:,1].min(); y1=min(643.5,C[:,1].max()); f=s*Q/4
    a,b,c,d=[int(round(v*4)) for v in (max(0,x0),min(2574,x1),y0-8,y1)]; p=cv2.resize(SR[c:d,a:b],None,fx=f,fy=f,interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC); C=(C-np.float32([max(0,x0),y0-8]))*s*Q
    if flip: p=p[:,::-1]; C[:,0]=p.shape[1]-C[:,0]
    ox,oy=round(x*Q),round((y-8*s)*Q); m=np.zeros((hh,ww),np.uint8); cv2.fillPoly(m,[np.round((C+np.float32([ox,oy]))*16).astype(np.int32)],255,cv2.LINE_AA,4); m=m.astype(np.float32)/255
    pic=np.zeros_like(out); sx,sy=max(0,-ox),max(0,-oy); ph,pw=min(p.shape[0]-sy,hh-max(0,oy)),min(p.shape[1]-sx,ww-max(0,ox)); pic[max(0,oy):max(0,oy)+ph,max(0,ox):max(0,ox)+pw]=p[sy:sy+ph,sx:sx+pw]; have=np.zeros((hh,ww),np.float32); have[max(0,oy):max(0,oy)+ph,max(0,ox):max(0,ox)+pw]=1; m*=have
    # behind its edge the snow lies in shade: a tint, and strokes that get thicker towards the edge
    dist=cv2.distanceTransform((m<.5).astype(np.uint8),cv2.DIST_L2,5)/Q; n=noise((hh,ww),int(34*Q),seed)*.7+noise((hh,ww),int(9*Q),seed+50)*.3; g=(np.exp(-dist/(shade*(.35+1.2*n)))*k*(m<.99))[...,None]
    out=out*(1-g*.62)+out*np.float32([.50,.63,.90])*g*.62; out=stroke(out,g[...,0]*.82,seed)
    # and the edge is a line of ink, now thick, now thin
    e=np.abs(cv2.distanceTransform((m<.5).astype(np.uint8),cv2.DIST_L2,5)-cv2.distanceTransform((m>=.5).astype(np.uint8),cv2.DIST_L2,5))/Q; w=line*(.35+1.1*noise((hh,ww),int(40*Q),seed+9)); ln=np.clip((w-e)*1.4+.5,0,1)*have*(noise((hh,ww),int(22*Q),seed+70)>.16)
    cov[:]=np.maximum(cov,np.maximum(m,ln)); out=out*(1-m[...,None])+pic*m[...,None]; out=out*(1-ln[...,None]*.85)+INK*ln[...,None]*.85
def tones(seed):
    # what is grey in the blocks in front gets strokes as well, the nearer the clearer
    global out
    L=cv2.GaussianBlur(out.mean(2),(0,0),1.2*Q); t=smooth(212,96,L)*.58*smooth(470,820,Y/Q); out=stroke(out,t,seed,np.float32([44,84,178]),5.6,.5)
def grain(seed):
    # what the wind leaves on the snow: dots, short strokes in its direction, and here and there a crack
    global out
    r=np.random.default_rng(seed); lay=np.zeros((hh,ww),np.uint8); L=cv2.GaussianBlur(out.mean(2),(0,0),2*Q); F=4
    P=lambda x,y:(int(round(x*Q*16)),int(round(y*Q*16)))
    for _ in range(5200):
        x,y=r.uniform(0,W),r.uniform(500,H); z=smooth(470,1300,y)
        if L[min(hh-1,int(y*Q)),min(ww-1,int(x*Q))]<196 or r.random()>.30+.7*z: continue
        if r.random()<.62: cv2.ellipse(lay,P(x,y),(int((.55+1.5*z*r.random())*Q*16),int((.42+.9*z*r.random())*Q*16)),r.uniform(-40,10),0,360,int(r.uniform(120,235)),-1,cv2.LINE_AA,4)
        else:
            l=(4+15*z*r.random()); a=np.deg2rad(r.uniform(-24,4)); cv2.line(lay,P(x,y),P(x+l*np.cos(a),y-l*np.sin(a)),int(r.uniform(90,210)),max(1,int(round((.5+.8*z*r.random())*Q))),cv2.LINE_AA,4)
    for c in range(30):
        x,y=r.uniform(-40,W),r.uniform(560,H-20); z=smooth(470,1300,y); a=r.uniform(-.35,.25); q=[]
        for i in range(int(14+26*r.random())): q.append((x,y)); a+=r.normal(0,.20); a*=.93; x+=(5+7*z)*np.cos(a); y+=(5+7*z)*np.sin(a)*.8
        for i in range(len(q)-1):
            u=i/(len(q)-1); w=max(1,int(round((.5+2.0*z*np.sin(np.pi*u)**.8*(.5+.5*r.random()))*Q))); cv2.line(lay,P(*q[i]),P(*q[i+1]),int(150+90*np.sin(np.pi*u)),w,cv2.LINE_AA,4)
            if r.random()<.22*z: b=r.uniform(8,26)*z; cv2.line(lay,P(*q[i]),P(q[i][0]+b*.5,q[i][1]+b),170,max(1,int(.7*Q)),cv2.LINE_AA,4)
    k=(lay.astype(np.float32)/255)[...,None]*smooth(150,215,L)[...,None]*.86; out=out*(1-k)+np.float32([44,84,176])*k
if __name__=='__main__':
    bed(330,1200,532,644,2.2,True,560,34,7); bed(0,1000,528,644,2.7,False,676,44,8); bed(330,1100,524,644,3.3,True,860,52,9); bed(0,960,520,644,3.4,False,1080,52,10)
    lay(M3,1.6,925,660,False,30,1.7,11,.85); lay(M2,2.15,-60,664,False,36,1.9,13,.85); lay(M1,2.15,500,800,True,42,2.0,12,.85); lay(M5,2.35,-150,832,False,38,2.0,14,.8); lay(M1,2.75,-260,968,False,50,2.4,15,.85); lay(M2,3.3,300,1112,True,54,2.6,16,.85)
    tones(21); grain(22)
    v=out.clip(0,255).round().astype(np.uint8); full=np.dstack([v,al.clip(0,255).round().astype(np.uint8)]); im=Image.fromarray(full).resize((1180,round(1180*H/W)),Image.LANCZOS); im.save(S+'blue-far.webp',quality=74,method=6,alpha_quality=80); im.save(S+'blue-far.avif',quality=55,speed=3)
    a=np.asarray(Image.open(S+'ice-blue.webp').convert('RGBA')).astype(np.float32); b=np.asarray(Image.open(S+'ice-night.webp').convert('RGBA')).astype(np.float32); ok=(a[...,3]>250)&(b[...,3]>250); la=cv2.GaussianBlur(a[...,:3].mean(2),(0,0),.8); T=np.zeros((256,3),np.float32); c=np.zeros(256)
    idx=la[ok].round().astype(int); [np.add.at(T[:,q],idx,b[...,q][ok]) for q in range(3)]; np.add.at(c,idx,1); g=np.nonzero(c>200)[0]; T=np.stack([np.interp(np.arange(256),g,(T[g,q]/c[g])) for q in range(3)],1); T=cv2.GaussianBlur(T.astype(np.float32),(1,0),0,sigmaX=.1,sigmaY=5,borderType=cv2.BORDER_REPLICATE) if False else np.stack([np.convolve(np.pad(T[:,q],8,'edge'),np.ones(17)/17,'valid') for q in range(3)],1)
    n=T[v.mean(2).round().astype(int)]; o=np.zeros_like(n); o[:top.shape[0]]=cv2.resize(b[:,X0:X0+W,:3],(ww,top.shape[0]),interpolation=cv2.INTER_CUBIC); o=o+(o-cv2.GaussianBlur(o,(0,0),1.5*Q))*.7; q=cv2.GaussianBlur(cov,(0,0),1.2*Q)[...,None]; q[top.shape[0]:]=1; n=o*(1-q)+n*q; n*=1-.46*smooth(600,1430,Y/Q)[...,None]; im2=Image.fromarray(np.dstack([n.clip(0,255).round().astype(np.uint8),full[...,3]])).resize((1180,round(1180*H/W)),Image.LANCZOS); im2.save(S+'night-far.webp',quality=74,method=6,alpha_quality=80); im2.save(S+'night-far.avif',quality=55,speed=3)
