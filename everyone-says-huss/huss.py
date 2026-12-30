# when who says how many huss, from the times of the voice -> huss.json (film.js and sound.py read it)
import json
L={l['id']:l for l in json.load(open('data/lines.json'))['lines']}; E=lambda i:L[i]['end']; g=.19
V=[('m1','cop',E('a1')+.10,3,g,'How are you?'),('m2','gran',E('a1')+.92,3,g,'My knee hurts.'),('m3','all',E('a1')+1.74,3,g,'Nice weather!'),
('b','doc',E('b3')+.30,1,g,"Can't he talk?"),('c','mom',E('c1')+.25,6,g,'Eat your cabbage!'),('d','class',E('d2')+.45,1,g,"Can't he talk?"),('dog','dog',E('d3')+.30,1,g,"Can't he talk?"),
('e','leo',E('e1')+.25,2,.24,'Your face looks like a potato!'),('f','mom',E('f1')+.35,4,.46,'? ? ?'),
('h1','mom',E('h5')+.55,4,.44,'We love you so much.'),('h2','leo',E('h5')+2.95,4,.40,'I love you too.'),('i','leo',E('i1')+.25,1,g,'Uh-oh.'),
('j1','leo',E('j1')+.30,3,.22,'One burger, please!'),('j2','all',E('j1')+2.0,3,.22,'Me too!'),('z1','leo',E('j2')+.30,3,g,''),('z2','all',E('j2')+1.15,3,g,'')]
ST=sorted(l['start'] for l in L.values()); end=lambda t,n,d:min([t+n*d+.95]+[a-.14 for a in ST if a>t]+[v[2]-.10 for v in V if v[2]>t])
json.dump({k:dict(who=w,t=round(t,3),n=n,gap=d,tr=tr,end=round(end(t,n,d),3)) for k,w,t,n,d,tr in V},open('huss.json','w'),indent=0); J=json.load(open('huss.json')); J['h1']['end']=round(J['h2']['t']-.24,3); json.dump(J,open('huss.json','w'),indent=0); print(len(V))
