# q secs out : make a short video of quality q directly
export DPR=1 INIT="localStorage.setItem('stu_level','2')"
timeout 58 node at.mjs site v$1_ 360x737 "eval=(async()=>{window.O=await __i('/studio/out.js');const {film}=APP.tale(\"Leo पार्क में नाचता है।\");film.scenes[0].d=$2;const c=document.createElement('canvas');const m=new Map();window.__st={get:async k=>m.get(k),set:async(k,v)=>{m.set(k,v)},del:async k=>{m.delete(k)}};window.__f=film;await APP.open(film);const R=APP.R;window.LASTVIDEO=await O.video(film,{q:$1,fps:24,R,store:__st,on:q=>{window.__s=q}});return LASTVIDEO.size})()" time=made save=v$1.mp4 
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames,sample_rate -of csv=p=0 v$1.mp4
