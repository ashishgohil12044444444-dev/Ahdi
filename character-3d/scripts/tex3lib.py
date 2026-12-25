import numpy as np,numba
import sys,numpy as np,trimesh,cv2,time
from numba import njit,prange
from PIL import Image
from scipy.optimize import minimize
from scipy.spatial import cKDTree
import fast_simplification,xatlas
from collections import namedtuple
@njit
def rast(P,F,A,W,H):
    Z=np.full((H,W),-1e9,np.float32); O=np.zeros((H,W,A.shape[1]),np.float32); I=np.full((H,W),-1,np.int32)
    for i in range(len(F)):
        a,b,c=P[F[i,0]],P[F[i,1]],P[F[i,2]]; d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-12: continue
        x0=max(0,int(np.floor(min(a[0],b[0],c[0])))); x1=min(W-1,int(np.ceil(max(a[0],b[0],c[0])))); y0=max(0,int(np.floor(min(a[1],b[1],c[1])))); y1=min(H-1,int(np.ceil(max(a[1],b[1],c[1]))))
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                px=x+.5;py=y+.5
                w1=((px-a[0])*(c[1]-a[1])-(py-a[1])*(c[0]-a[0]))/d; w2=((b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]))/d; w0=1-w1-w2
                if w0<-1e-3 or w1<-1e-3 or w2<-1e-3: continue
                z=w0*a[2]+w1*b[2]+w2*c[2]
                if z>Z[y,x]:
                    Z[y,x]=z; I[y,x]=i
                    for k in range(A.shape[1]): O[y,x,k]=w0*A[F[i,0],k]+w1*A[F[i,1],k]+w2*A[F[i,2],k]
    return Z,O,I
