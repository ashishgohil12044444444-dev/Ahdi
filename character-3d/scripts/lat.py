import sys,time,torch,numpy as np; sys.path.insert(0,'h3d')
from PIL import Image
from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline as P
torch.set_num_threads(4); t0=time.time()
I={}
for k in ['front','left','back','right']:
    a=np.array(Image.open(f'cut_{k}.png')); 
    if k=='back':
        a[1040:][a[1040:,:,:3].max(-1)>72]=0; a[a[...,3]<100]=0; import cv2; n,L,q,_=cv2.connectedComponentsWithStats((cv2.erode(a[...,3],np.ones((3,3)))>0).astype(np.uint8)); g=cv2.dilate((L==1+q[1:,4].argmax()).astype(np.uint8),np.ones((3,3))); a[g==0]=0
    a[a[...,3]<100]=0; a[...,3]=np.where(a[...,3]>0,255,0); I[k]=Image.fromarray(a); I[k].save(f'c_{k}.png')
d='m/hunyuan3d-dit-v2-mv-turbo/'
p=P.from_single_file(d+'model.fp16.safetensors',d+'config.yaml',device='cpu',dtype=torch.bfloat16,use_safetensors=True); print('load',time.time()-t0,flush=True)
for s in [int(x) for x in sys.argv[1:]]:
    l=p(image=dict(I),num_inference_steps=8,guidance_scale=5.,generator=torch.manual_seed(s),output_type='latent',enable_pbar=False); torch.save(l.float(),f'lat{s}.pt'); print(s,time.time()-t0,l.std(),flush=True)
