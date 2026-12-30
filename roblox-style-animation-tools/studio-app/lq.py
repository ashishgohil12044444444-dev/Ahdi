import json,sys; out=sys.argv[1]; J=[]
for q in sys.argv[2].split(','):
    p,m,*v=(q.split(':')+['day'])[:3] if ':' in q else (q,'day'); k=v[0] if v and v[0] in('full','near','back') else 'wide'
    J.append(dict(label=q,i=0,u=1.2,film=dict(v=1,ai=1,style='new',ratio='16:9',cap={'on':0},rooms={},designs={},cast={'leo':{'c':'leo'},'b':{'c':'b','look':{'who':'old man','skin':'tan','hair':'short white','top':'light blue shirt','bottom':'brown pants','wear':['white moustache']}}},scenes=[dict(id='s',place=p,mood=m,d=4,auto=0,it={'leo':{'k':[{'t':0,'x':-.7,'z':.9,'r':.4}],'a':[{'t':0,'n':'talk'}],'f':[],'h':[]},'b':{'k':[{'t':0,'x':.7,'z':.9,'r':-.4}],'a':[{'t':0,'n':'listen'}],'f':[],'h':[]}},says=[],shots=[dict(k=k,who='leo',on=['leo','b'] if k=='wide' else ['leo'],ang='front',m=['static'],side=1)])])))
json.dump(J,open(out,'w'))
