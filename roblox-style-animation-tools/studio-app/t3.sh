# weak phone: simple mode, slow processor
export DPR=1 SLOW=3 INIT="localStorage.setItem('stu_seen','1');localStorage.setItem('stu_lite','1')"
timeout 58 node at.mjs site j_ 320x640 shot=50 'click=खुद बनाओ' calm time=open wait=600 shot=50 'eval=JSON.stringify([window.LITE,APP.Q.level,APP.Q.pr,APP.R.info.memory,performance.memory&&Math.round(performance.memory.usedJSHeapSize/1e6)])' 'click=किरदार' wait=500 shot=50
