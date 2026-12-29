
import numpy as np
from PIL import Image
rng = np.random.default_rng(7)
S=512
def noise(scale=4):
    n=S//scale+2
    small=rng.random((n,n)).astype(np.float32)
    im=Image.fromarray((small*255).astype(np.uint8)).resize((S,S),Image.BICUBIC)
    return np.asarray(im).astype(np.float32)/255.0
def save(prefix,h):
    h=np.clip(h,0,1)
    gx=np.gradient(h,axis=1); gy=np.gradient(h,axis=0)
    strength=2.4
    n=np.stack([-gx*strength,-gy*strength,np.ones_like(h)],-1)
    n/= (np.linalg.norm(n,axis=2,keepdims=True)+1e-6)
    normal=((n*0.5+0.5)*255).astype(np.uint8)
    grain=np.clip(208+h*62+(noise(2)-0.5)*36+(noise(16)-0.5)*28,0,255).astype(np.uint8)
    rough=np.clip(238-h*66+(noise(8)-0.5)*28,0,255).astype(np.uint8)
    for suf,arr in [("grain",grain),("normal",normal),("roughness",rough)]:
        Image.fromarray(arr).save(f"public/textures/{prefix}-{suf}.webp",quality=88)
    print(prefix,"done")
yy,xx=np.mgrid[0:S,0:S].astype(np.float32)
h=np.zeros((S,S),np.float32); cw,ch=34,30
for r in range(-1,S//ch+2):
    for c in range(-1,S//cw+2):
        cx=c*cw+cw/2+(17 if r%2 else 0); cy=r*ch+ch/2
        d=np.sqrt(((xx-cx)/(cw*0.42))**2+((yy-cy)/(ch*0.44))**2)
        ring=np.exp(-((d-1)**2)/0.08)
        h=np.maximum(h,ring*(0.8+0.2*np.sin(c*1.7+r)))
h=h*0.85+noise(2)*0.18
save("crochet",h)
h=np.zeros((S,S),np.float32); cw,ch=26,30
for r in range(-1,S//ch+2):
    for c in range(-1,S//cw+2):
        cx=c*cw+cw/2+(13 if r%2 else 0); cy=r*ch
        midx=(xx-cx)/(cw/2); midy=(yy-cy)/ch
        d1=np.abs(midy-np.abs(midx))
        ridge=np.exp(-(d1**2)/0.02)*(midy>=0)*(midy<=1)*(np.abs(midx)<=1)
        h=np.maximum(h,ridge)
h=h*0.9+noise(2)*0.15
save("knit",h)
cell=9
over=((xx//cell)+(yy//cell))%2
h=np.where(over>0.5,0.72,0.38).astype(np.float32)
h+=(noise(2)-0.5)*0.12+(noise(32)-0.5)*0.18+(noise(64)-0.5)*0.1
save("canvas",h)
