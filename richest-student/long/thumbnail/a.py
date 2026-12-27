from mk import *
rr=random.Random(4)
A=grade(F(0),(.5,.64,1.0),.4,.7,7); d=ImageDraw.Draw(A)
for i in range(170): x,y,l=rr.randrange(-50,1150),rr.randrange(-60,H),rr.randrange(40,110); d.line((x,y,x-l*.22,y+l),fill=(150,178,222),width=rr.choice((2,3)))
put(A,pop(keyb(2)),900,440,1110,glow=(60,130,255)); text(A,'POOR',275,150,260,(255,255,255),24,4,fill2=(165,198,255))
B=Image.new('RGB',(W,H)); m=F(1); m=m.crop((240,0,1680,810)).resize((W,H),Image.LANCZOS); m=grade(m,(1.1,1.0,.82),1.35,1.05,3); B.paste(m.crop((330,0,W,H)),(660,0)); B=light(B,1440,560,760,(255,205,80),.5); B=rays(B,1440,560,(255,226,120),.16)
money(B,[(1120,330,150,.5,2),(1840,420,170,-.7,0),(1040,820,190,-.4,0),(1330,90,140,.6,1),(1130,120,130,.3,3)])
put(B,pop(key(3),1.15,1.12),900,1400,1110,line=(255,236,150),glow=(255,190,40),gr=60); money(B,[(1830,1010,210,.5,0)]); text(B,'RICH',1640,150,260,(255,240,90),24,-4,fill2=(255,172,16))
Z=[(1010,-20),(1045,190),(930,300),(990,560),(870,690),(915,900),(850,1100)]
M=Image.new('L',(W,H)); ImageDraw.Draw(M).polygon(Z+[(W+9,1100),(W+9,-20)],fill=255); C=A.copy(); C.paste(B,(0,0),M); d=ImageDraw.Draw(C)
for w_,c in ((50,(12,10,16)),(26,(255,255,255))): d.line(Z,fill=c,width=w_,joint='curve')
save(C,'thumb1')
