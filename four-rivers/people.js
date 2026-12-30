// Who lives in the Town of Four Rivers
import {T, V} from '/base.js'; import {leo as makeLeo, person} from '/kit/pro/people.js';
export const leo = await makeLeo();
export const jake = await person({kind: 'boy', wear: 'hoodie', main: 0x1f7f8c, low: 0x5a4a3a, num: 4, hair: ['mop', '#2a1a12'], skin: '#a86c44', brow: '#1a100a', size: 1.34, id: 'jake'});
export const lily = await person({kind: 'kid', girl: 1, wear: 'knit', main: 0xf0b428, low: 0x4a6a9a, hair: ['pigtails', '#2a1a12'], skin: '#b47a50', brow: '#1a100a', size: 1.02, id: 'lily'});
export const crowd = []; for (const o of [
  {kind: 'old', wear: 'knit', main: 0x6a7a5a, low: 0x4a4038, hair: ['short', '#e4e4e0'], beard: 'full', glasses: 1, skin: '#e0ac84'},
  {kind: 'woman', wear: 'knit', main: 0xb84a5a, low: 0x3a4a6a, hair: ['bun', '#5a3420'], skin: '#e8b890'},
  {kind: 'man', wear: 'shirt', main: 0x8a6a4a, low: 0x3a3a44, hair: ['crop', '#1e1610'], beard: 'stubble', skin: '#8a5a3a'},
  {kind: 'woman', wear: 'knit', main: 0x3a8a7a, low: 0x5a4438, hair: ['wavy', '#c8843a'], skin: '#f0c4a0'},
  {kind: 'bigman', wear: 'uniform', main: 0x5a6a8a, low: 0x2e3240, hair: ['short', '#6a3a1e'], beard: 'moustache', name: 'SAM', skin: '#e4b088'},
  {kind: 'teen', wear: 'hoodie', main: 0x7a4a9a, low: 0x2e3a52, num: 3, hair: ['long', '#1a1a20'], skin: '#c88a60'},
  {kind: 'kid', wear: 'hoodie', main: 0x4a9a4a, low: 0x4a4a5a, num: 5, hair: ['swept', '#d8a850'], skin: '#f0c4a0', size: 1.1},
  {kind: 'kid', girl: 1, wear: 'knit', main: 0xe87aa0, low: 0x5a4a7a, hair: ['bob', '#7a4424'], skin: '#e8b890', size: 1.06}]) crowd.push(await person(o));
