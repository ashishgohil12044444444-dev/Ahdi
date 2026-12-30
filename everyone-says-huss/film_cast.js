import {add, film, push, show, V, fx, PI, lamp} from '/kit/pro/direct.js'; import {act} from '/kit/pro/acts.js'; import {scene} from '/kit/pro/scenes.js'; import * as C from '/cast.js'; const s = await scene('street'); const all = [C.leo, C.mom, C.dad, C.chef, C.girl, C.doc, C.teach, C.cop, C.gran, C.lumber, C.lady, C.kidA, C.kidB, C.kidC, C.tiny];
const row = (L, t, A = []) => L.forEach((p, i) => { p.at((i - (L.length - 1) / 2) * 1.12, 0, 0); act(p, A[i] ?? 'idle', t + i) });
const R = [[C.leo, C.mom, C.dad], [C.girl, C.chef, C.doc], [C.teach, C.cop, C.gran], [C.lumber, C.lady, C.tiny], [C.kidA, C.kidB, C.kidC]];
R.forEach((L, i) => add(i, t => { s.on(t, 'day'); row(L, t); fx.handheld = 0; push([0, 1.15, 4.6], [0, 1.15, 4.6], [0, .98, 0], 0, 56) }));
add(5, t => { s.on(t, 'day'); row([C.leo, C.mom, C.chef], t, ['wave', 'cheer', 'point']); C.leo.face('joy'); C.mom.face('shock'); C.chef.face('angry'); fx.handheld = 0; push([.6, 1.15, 4.2], [.6, 1.15, 4.2], [0, 1.0, 0], 0, 56) });
add(6, t => { s.on(t, 'day'); C.leo.at(0, 0, .25); act(C.leo, 'idle', t); C.leo.face('happy'); fx.handheld = 0; push([.0, 1.15, 1.75], [.0, 1.15, 1.75], [0, .98, 0], 0, 50) });
add(7, t => { s.on(t, 'day'); C.mom.at(0, 0, -.25); act(C.mom, 'talk', t); C.mom.face('worried', 0, 'huss'); fx.handheld = 0; push([.0, 1.45, 2.2], [.0, 1.45, 2.2], [0, 1.15, 0], 0, 50) });
export default film({size: [1080, 1920], captionSize: .01, captionY: 2});
