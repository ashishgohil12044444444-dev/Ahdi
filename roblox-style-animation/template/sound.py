from rbsound import *
m = Mix()
m.bed('funny', 0, m.at('b1', -.2))           # moods: horror warm sad funny hope chase
m.bed('sad', m.at('b1', -.2), m.at('c1', -.2))
m.bed('warm', m.at('c1', -.2), m.D)
m.air(wind(m.D), 0, .05)
m.steps(m.at('b1'), m.at('b1', 1.4), .42, .3)
m.fx(ding(), m.at('c2', 1.3), .5)
m.done()
