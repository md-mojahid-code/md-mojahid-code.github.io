# the bay on phones, seen from further away: more of the drawing, and more ground in the foreground than the drawing has. The ice is drawn by ice.py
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
def put(a,name,w,q): 
    im=Image.fromarray(np.clip(a,0,255).round().astype(np.uint8)); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); im.save(name,quality=q,method=6,alpha_quality=80); return im
if __name__=='__main__':
    bay=load(S+'bay-clean.webp')
    # the beach: the bushes end in sand, and larger ones stand in front of them
    W,H=1420,1540; sand=np.array([248,229,205],np.float32); c=np.zeros((H,W,4),np.float32); c[...,3]=255; c[...,:3]=sand; c[:936]=bay[:,40:40+W]
    Y=np.arange(H)[:,None].astype(np.float32); m=smooth(-9,9,Y-(886+wob(W,30,3)+wob(W,17,4,15)+wob(W,9,5,6))[None,:])[...,None]; c[...,:3]=c[...,:3]*(1-m)+sand*m
    p=big(bay[540:936,0:470],2.0); p=np.concatenate([p,p[:,::-1]],1)[:,:W]; top=H-p.shape[0]; q=p[...,:3]; fade=smooth(0,70,np.arange(p.shape[0]))[:,None,None]; q=q*fade+255*(1-fade); q=q*(1-smooth(620,1150,np.arange(W))[None,:,None])+np.maximum(q,sand)*smooth(620,1150,np.arange(W))[None,:,None]
    under=c[top:,:,:3]; ink=smooth(12,70,(sand-q).max(2))[...,None]; c[top:,:,:3]=np.minimum(under,np.maximum(q,0))*ink+under*(1-ink)
    put(c,S+'bay-far.webp',1180,72)
    im=Image.open(S+'bay-far.webp').convert('RGBA'); im.save(S+'bay-far.avif',quality=50,speed=3)
