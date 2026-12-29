# phone lying down, English, Shorts format, crash and come back
export DPR=1.5 LOC=en-US INIT="localStorage.setItem('stu_seen','1');localStorage.setItem('stu_level','2')"
timeout 58 node at.mjs site n_ 760x340 'click=English' wait=200 shot=100 'click=Make it yourself' calm wait=500 'eval=(APP.change(f=>{f.ratio="9:16"}),APP.resize(),1)' 'click=People' wait=500 shot=100 'click=Animals' wait=300 'eval=(APP.setPlace("candyland"),1)' wait=2500 calm 'eval=(APP.A.panel=null,APP.ui(),1)' wait=500 shot=200 'click=Video' wait=500 shot=100
