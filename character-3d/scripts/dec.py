import sys,time,torch,numpy as np; sys.path.insert(0,'h3d')
from hy3dgen.shapegen.models import ShapeVAE
from hy3dgen.shapegen.pipelines import export_to_trimesh
torch.set_num_threads(int(sys.argv[3]) if len(sys.argv)>3 else 4)
d='m/hunyuan3d-vae-v2-0-turbo/'; v=ShapeVAE.from_single_file(d+'model.fp16.safetensors',d+'config.yaml',device='cpu',dtype=torch.float32,use_safetensors=True).eval()
v.enable_flashvdm_decoder(enabled=True,adaptive_kv_selection=True,topk_mode='mean',mc_algo='mc')
s=sys.argv[1]; r=int(sys.argv[2]); t=time.time()
with torch.inference_mode():
    l=v(torch.load(f'lat{s}.pt')/v.scale_factor); m=export_to_trimesh(v.latents2mesh(l,bounds=1.01,mc_level=0.,num_chunks=20000,octree_resolution=r,mc_algo='mc',enable_pbar=False))[0]
m.export(f'raw{s}_{r}.ply'); print(s,r,len(m.vertices),len(m.faces),m.bounds.round(3).tolist(),'comps',len(m.split(only_watertight=False)),time.time()-t)
