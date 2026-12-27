# single bad frames: some tile differs strongly from both neighbours while the neighbours agree
import glob,sys
import numpy as np
from multiprocessing import Pool
from PIL import Image
def go(s):
    F=sorted(glob.glob(f's{s}/frames/*.jpg')); A=[]
    for f in F: m=Image.open(f); m.draft('L',(240,135)); A.append(np.asarray(m.convert('L').resize((48,27)),dtype=np.int16)[:23])
    r=[]
    for i in range(1,len(A)-1):
        a=np.abs(A[i]-A[i-1]); b=np.abs(A[i]-A[i+1]); c=np.abs(A[i-1]-A[i+1]); k=((a>28)&(b>28)&(c<9)).sum()
        if k>40: r.append((i,int(k)))
    return s,len(F),r
if __name__=='__main__':
    for r in Pool(2).imap(go,map(int,sys.argv[1:])): print(*r,flush=True)
