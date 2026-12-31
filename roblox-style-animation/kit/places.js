// every ready place by name: const s = await go('klass'); in a shot: use(s); lit('klass')
// Only what is asked for gets loaded. kit/places.jpg shows them. In all of them the middle (0, 0, 0) is free and the camera stands towards +z unless `cam` says otherwise.
import {light, time} from '/engine/core.js';
let FAN = 0;                     // 1 = the Masked Cat posters hang in the flat and the ward: fanPosters(1)
export const fanPosters = v => FAN = v;
const w = '/kit/world.js', r = '/kit/rooms.js', s = '/kit/stadium.js', t = '/kit/track.js', o = '/kit/sets.js';
const inday = (k = 6) => () => { time('insideday'); light(0, 0, 2.7, 2.6, k, 0xfff0dc) }, day = n => () => { time(n); light(0, 0, 3, 5, 3, 0xffffff) }, MOD = {}, SET = {}, race = () => MOD.stadium.raceNight(), gar = () => MOD.pitgarage.garLight('night'), flat = () => { MOD.flat.night(); SET.flat.fan(FAN) }, ward = () => { MOD.ward.wardLight(); if (SET.ward.fanp) for (const p of [SET.ward.fanp].flat()) p.visible = !!FAN }, eve = () => { time('night'); light(0, -1.4, 2.2, 3, 5, 0xffd8a8) };
// name: [file, function, light, camera position, camera target]
export const PLACES = {
  highschool: [w, 'school', day('high'), [0, 1.8, 9], [0, 1.6, 0]], estate: [w, 'estate', day('high'), [4.6, 1.9, 4.2], [-.4, 1.9, -4]], skyline: [w, 'city', day('high'), [0, 1.2, 9], [0, 4.2, -6]], clouds: [w, 'sky', day('high'), [0, 2, 9], [0, 1.4, 0]], cargarage: [w, 'garage', day('high'), [0, 3, 9], [0, .8, -4]],
  office: [r, 'office', inday(), [0, 1.7, 4.6], [0, 1.1, 0]], hall: [r, 'hall', inday(), [0, 1.8, 6], [0, 1.6, 0]], klass: [r, 'klass', inday(), [0, 1.7, 4.4], [0, 1.1, 0]], corridor: [r, 'corridor', inday(), [0, 1.6, 5], [0, 1.2, 0]], cafe: [r, 'cafe', inday(), [0, 1.8, 5], [0, 1, 0]], lab: [r, 'lab', inday(), [0, 1.7, 4.6], [0, 1.1, 0]], expo: [r, 'expo', inday(), [0, 1.9, 6], [0, 1.4, 0]],
  stadium: [s, 'stadium', race, [0, 1.8, 8], [0, 1.8, 0]], flat: [s, 'flat2', flat, [0, 1.6, 4.2], [0, 1.1, 0]], ward: [s, 'ward', ward, [0, 1.6, 4], [0, 1, 0]], pitgarage: [t, 'garage', gar, [0, 1.6, 4.6], [0, 1.1, 0]], waiting: [t, 'waiting', inday(4), [0, 1.6, 4.6], [0, 1.1, 0]],
  street: [o, 'street', day('day'), [0, 1.5, 5.4], [0, 1.1, 0]], town: [o, 'city', day('day'), [0, 1.6, 7], [0, 1.6, 0]], downtown: [o, 'downtown', day('day'), [0, 1.6, 7], [0, 1.8, 0]], suburb: [o, 'suburbMap', day('day'), [0, 2, 8], [0, 1.4, 0]], classroom: [o, 'school', inday(), [0, 1.6, 4.4], [0, 1.1, 0]], winter: [o, 'winter', day('day'), [0, 1.6, 6], [0, 1.4, 0]], medieval: [o, 'medieval', day('day'), [0, 1.6, 6], [0, 1.4, 0]], arena: [o, 'arena', day('day'), [0, 1.8, 7], [0, 1.4, 0]], camp: [o, 'camp', eve, [0, 1.5, 5.4], [0, 1, 0]], islands: [o, 'sky', day('day'), [0, 1.8, 7], [0, 1.2, 0]],
};
export const go = async (n, ...a) => { const p = PLACES[n]; if (!p) throw Error(`no place "${n}". There are: ${Object.keys(PLACES).join(' ')}`); MOD[n] = await import(p[0]); return SET[n] = await MOD[n][p[1]](...a) };
export const lit = n => PLACES[n][2]();
// flat: s.day(true) + (await import('/kit/stadium.js')).morning() by day, .night() at night; posters: fanPosters(1). highschool: s.sg is the name sign. skyline: go('skyline', {names: ['ACME', 'NOVA']})
