from rbsound import *
m = Mix()
m.air(wind(m.D), 0, .10)
m.bed('horror', 0, m.at('b2'))
for i in range(3): m.fx(thud(), m.end('a2', .15 + .22 * i), 1.1)
m.eerie('b1')
t = m.end('b2', .75)                       # the cut to the grin
m.music(rise(2.4), t - 2.4, .5); m.music(sting(), t, 1.0)
m.fx(boom(), m.D - 1.5, .6)
m.done()
