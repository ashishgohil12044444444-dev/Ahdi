import json
L=[('h1','N',"In this world, the richest person in the country is... me.",.25),('h2','N',"Three hundred companies.",.3),('h2b','N',"Twelve private jets.",.2),('h2c','N',"Forty luxury cars.",.2),('h3','N',"So why do I ride this old bicycle to school?",.55),('c1','R',"Hey! Are you blind? Watch where you're going!",1.0),('c2','H',"Sorry, man.",.4),('c3','N',"Behind me, three black cars stopped.",.5),('c4','G',"Sir. Should we handle this?",.75),('c5','H',"Absolutely not! I'm here to study, not run a business!",.45),('c6','N',"Because at school, nobody knows who I really am.",.5)]
TAIL=1.9
if __name__=='__main__':
    t=0;LN=[];W=[]
    for k,(i,v,x,g) in enumerate(L):
        t+=g;w=x.split();s=t
        for q in w: d=.14+.045*len(q);W.append(dict(w=q,line=k,s=round(t,3),e=round(t+d,3)));t+=d+(.3 if q.endswith('...') else .13 if q[-1] in '.,?!' else 0)
        LN.append(dict(id=i,v=v,text=x,start=round(s,3),end=round(W[-1]['e'],3),pause=None));t=W[-1]['e']
    json.dump(dict(duration=round(t+TAIL,3),lines=LN),open('data/lines.json','w'),indent=0);json.dump(W,open('data/words.json','w'));print(round(t+TAIL,1),' '.join(f"{l['id']}={l['start']:.1f}-{l['end']:.1f}" for l in LN))
