export DPR=1.5 INIT="localStorage.setItem('stu_seen','1')"
timeout 57 node at.mjs site c_ 360x737 'click=English' wait=300 shot=100 'click=Write a story' wait=300 'fill=#sheet textarea|In this town, everyone laughs all day. But Leo sits alone and cries.' wait=5000 shot=100 'eval=APP.closeSheet()' 'click=Ready films' wait=400 shot=100 'eval=APP.closeSheet()' 'click=Help' wait=200 shot=50 
