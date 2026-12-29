export DPR=1 INIT="localStorage.setItem('stu_level','2')"
timeout 55 node at.mjs site b_ 360x737 'click=कहानी लिखो' wait=200 'fill=#sheet textarea|रात को पार्क में Leo डरकर भागता है। माँ: बेटा, रुको! माँ रोती है।' wait=300 'click=फ़िल्म बनाओ' 'until=window.APP.A.playing==2' wait=1700 'shot=50' 'tap=180,360' wait=400 shot=100
