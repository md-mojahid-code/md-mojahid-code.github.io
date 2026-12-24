# the first screen on phones, seen from further away: more of the drawing, and more ground in the foreground than the drawing has
import cv2, numpy as np
from PIL import Image
rng=np.random.default_rng(3); import os
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','scene','')
def load(f): return np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def wob(n,amp,seed,step=60):
    r=np.random.default_rng(seed); k=r.uniform(-1,1,n//step+4); return np.interp(np.arange(n),np.arange(len(k))*step,k)*amp
def big(p,s,flip=False):
    if flip: p=p[:,::-1]
    q=cv2.resize(p,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC); b=cv2.GaussianBlur(q,(0,0),1.6*s); q[...,:3]=np.clip(q[...,:3]+(q[...,:3]-b[...,:3])*.8,0,255); q[...,3]=np.clip(q[...,3],0,255); return q
def grow(src,x0,W,H,layers):
    """layers: (patch x0,x1,y0,y1, scale, flip, where its upper edge lies in the new picture, how soft)"""
    h=src.shape[0]; out=np.zeros((H,W,4),np.float32); out[:h]=src[:,x0:x0+W]; Y=np.arange(H)[:,None].astype(np.float32)
    for i,(a,b,c,d,s,fl,top,soft) in enumerate(layers):
        p=big(src[c:d,a:b],s,fl); p=p[:,:W] if p.shape[1]>=W else np.concatenate([p,p[:,::-1]],1)[:,:W]; ph=min(p.shape[0],H-top); lay=np.zeros_like(out); lay[top:top+ph]=p[:ph]; line=top+soft+wob(W,soft*.75,7+i)+wob(W,soft*.3,31+i,17); m=smooth(-soft*.55,soft*.55,Y-line[None,:])[...,None]*(np.arange(H)[:,None,None]<top+ph)
        ho=out[...,3:]/255; out=out*(1-m)+lay*m; out[...,3:]=np.maximum(ho*255*(1-m),lay[...,3:]*m) if False else out[...,3:]
    return out
def put(a,name,w,q): 
    im=Image.fromarray(np.clip(a,0,255).round().astype(np.uint8)); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); im.save(name,quality=q,method=6,alpha_quality=80); return im
if __name__=='__main__':
    ice=load(S+'ice-blue.webp'); nig=load(S+'ice-night.webp'); bay=load(S+'bay-clean.webp')
    L=[(330,1200,532,644,2.2,True,560,40),(0,1000,528,644,2.9,False,664,50),(330,1100,526,644,4.9,True,862,60)]
    a=grow(ice,40,1500,1430,L); b=grow(nig,40,1500,1430,L)
    y=np.arange(1430)[:,None,None]; b[...,:3]*=1-.46*smooth(600,1430,y)
    # the beach: the bushes end in sand, and larger ones stand in front of them
    W,H=1420,1540; sand=np.array([248,229,205],np.float32); c=np.zeros((H,W,4),np.float32); c[...,3]=255; c[...,:3]=sand; c[:936]=bay[:,40:40+W]
    Y=np.arange(H)[:,None].astype(np.float32); m=smooth(-9,9,Y-(886+wob(W,30,3)+wob(W,17,4,15)+wob(W,9,5,6))[None,:])[...,None]; c[...,:3]=c[...,:3]*(1-m)+sand*m
    p=big(bay[540:936,0:470],2.0); p=np.concatenate([p,p[:,::-1]],1)[:,:W]; top=H-p.shape[0]; q=p[...,:3]; fade=smooth(0,70,np.arange(p.shape[0]))[:,None,None]; q=q*fade+255*(1-fade); q=q*(1-smooth(620,1150,np.arange(W))[None,:,None])+np.maximum(q,sand)*smooth(620,1150,np.arange(W))[None,:,None]
    under=c[top:,:,:3]; ink=smooth(12,70,(sand-q).max(2))[...,None]; c[top:,:,:3]=np.minimum(under,np.maximum(q,0))*ink+under*(1-ink)
    put(c,S+'bay-far.webp',1180,72); put(b,S+'night-far.webp',1180,74); put(a,S+'blue-far.webp',1180,70)
    im=Image.open(S+'bay-far.webp').convert('RGBA'); im.save(S+'bay-far.avif',quality=50,speed=3)
