export DPR=2 INIT="window.claude={use:async()=>null};localStorage.setItem('stu_seen','1');localStorage.setItem('stu_level','1')"
timeout 55 node at.mjs site p_ 360x720 'eval=CONFIG.host' shot=50 'click=कहानी लिखो' wait=300 'click=नमूना कहानी' wait=6000 shot=100 'eval=APP.closeSheet()' 'click=खुद बनाओ' calm wait=700 'click=जानवर' wait=500 shot=200
