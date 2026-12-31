import {NEWFX} from '/studio/vfxnames.js';
// Everything the app can put into a film, with names in Hindi and English and the words a story uses for it.
// id: [type, what, hindi, english, other names (regular expression, whole words)]
const P = (kind, wear, main, hair, o = {}) => ({kind, wear, main, hair, ...o});
export const PEOPLE = {
  leo: ['leo', {}, 'लियो', 'Leo', 'leo|लियो|लिओ|hero|हीरो|मेन कैरेक्टर'],
  mia2: ['person', P('teen', 'knit', 0xe8a03a, ['pigtails', '#3a2216'], {girl: 1, low: 0x3a4a7c}), 'मिया', 'Mia', 'mia|मिया|miya|गर्लफ्रेंड|girlfriend'],
  maa: ['person', P('woman', 'knit', 0xb04a6a, ['bun', '#2a1812'], {low: 0x39404e, skin: '#d9a074'}), 'माँ', 'Mom', 'माँ|मां|मम्मी|मम्मा|अम्मी|अम्मा|maa|mummy|mommy|mumma|mom|mother|ammi'],
  papa2: ['person', P('man', 'shirt', 0x4a7a8a, ['short', '#1c1410'], {low: 0x4a4438, beard: 'moustache', skin: '#d9a074'}), 'पापा', 'Dad', 'पापा|पिता|पिताजी|अब्बू|बाप|बाबूजी|papa|dad|daddy|father|abbu|pita'],
  dada: ['person', P('old', 'knit', 0x8a7a5a, ['short', '#e6e4ea'], {glasses: 1, beard: 'moustache', brow: '#c8c4cc'}), 'दादाजी', 'Grandpa', 'बूढ़ा आदमी|बूढ़े आदमी|बूढ़ा बाबा|बूढ़े बाबा|budha aadmi|boodha aadmi|budhe aadmi|old man|दादा|दादाजी|नाना|नानाजी|बूढ़ा|बुढ़ा|बूढ़े|बुज़ुर्ग|बुजुर्ग|dada|dadaji|nana|grandpa|grandfather|old man|budha|buddha|बूढ़े आदमी|बुजुर्ग आदमी'],
  dadi: ['person', P('woman', 'knit', 0x8a5aa8, ['bun', '#e4e2e8'], {glasses: 1, size: 1.56, brow: '#a8a4ae'}), 'दादी', 'Grandma', 'दादी|नानी|बुढ़िया|बूढ़ी|dadi|nani|grandma|grandmother|old woman|budhiya|बूढ़ी औरत|बूढ़ी महिला|old lady|old woman'],
  chotu: ['person', P('kid', 'hoodie', 0x2f8f5a, ['short', '#2a1c14'], {num: 1}), 'छोटू', 'Chotu', 'छोटू|बच्चा|बच्चे|child|बेटा|छोटा भाई|chotu|bachcha|baccha|bacha|kid|child|son|beta|little boy|छोटे भाई|छोटे लड़के|बच्चे ने'],
  gudiya: ['person', P('kid', 'hoodie', 0xe070a0, ['pigtails', '#2a1812'], {girl: 1, num: 3}), 'गुड़िया', 'Gudiya', 'गुड़िया|बच्ची|बेटी|छोटी बहन|gudiya|bachchi|bachi|daughter|beti|little girl'],
  ladka: ['person', P('boy', 'hoodie', 0x2f6fd0, ['mop', '#2a1c14'], {num: 10}), 'लड़का', 'Boy', 'लड़का|लड़के|भाई|ladka|ladke|boy|brother|bhai|लड़कों|भैया|bhaiya|student|छात्र'],
  ladki: ['person', P('teen', 'knit', 0x38a0a8, ['straight', '#1c1410'], {girl: 1, low: 0x3a4a7c}), 'लड़की', 'Girl', 'लड़की|बहन|दीदी|ladki|girl|sister|behen|didi'],
  dost: ['person', P('teen', 'shirt', 0xe0902a, ['crop', '#1c1410'], {low: 0x38425e, skin: '#a87450'}), 'दोस्त', 'Friend', 'दोस्त|यार|मित्र|dost|friend|yaar|mitra|दोस्तों|मित्रों|सहेली|saheli'],
  aadmi: ['person', P('man', 'shirt', 0x7a8a6a, ['swept', '#2a1c14']), 'आदमी', 'Man', 'आदमी|इंसान|aadmi|man|insaan|uncle|अंकल|चाचा|chacha|आदमियों|पड़ोसी|padosi|neighbour|neighbor|नौकर|naukar|servant|पति|husband|मास्टर'],
  aurat: ['person', P('woman', 'shirt', 0xc86a4a, ['wavy', '#2a1812']), 'औरत', 'Woman', 'औरत|महिला|आंटी|aurat|woman|lady|aunty|auntie|चाची|औरतों|पत्नी|बीवी|wife|biwi|मालकिन'],
  villain: ['person', P('bigman', 'suit', 0x17181f, ['slick', '#0c0c10'], {beard: 'stubble', tie: 0xa01020, skin: '#d8b090'}), 'विलेन', 'Villain', 'विलेन|खलनायक|गुंडा|गुंडे|दुश्मन|villain|gunda|goon|enemy|dushman|bad guy|माफ़िया|माफिया|kidnapper|किडनैपर|बुरा आदमी|हत्यारा|killer'],
  bully: ['person', P('teen', 'hoodie', 0x22242c, ['slick', '#17110e'], {num: 13, size: 1.74, skin: '#d8b090'}), 'बदमाश लड़का', 'Bully', 'बदमाश|badmash|bully|bullies'],
  boss2: ['person', P('man', 'suit', 0x2a3350, ['quiff', '#1c1410'], {tie: 0xd8a828}), 'अमीर आदमी', 'Rich man', 'अमीर|सेठ|मालिक|बॉस|ameer|rich|seth|boss|malik|सेठजी|जमींदार|व्यापारी|businessman|मालिक ने'],
  policewala: ['cast', 'police', 'पुलिसवाला', 'Policeman', 'पुलिस|पुलिसवाला|सिपाही|इंस्पेक्टर|police|policeman|inspector|cop|पुलिसवाले|पुलिस वाले|थानेदार|officer|ऑफिसर'],
  teacher2: ['person', P('woman', 'suit', 0x5a3a6a, ['bun', '#1c1410'], {glasses: 1}), 'टीचर', 'Teacher', 'टीचर|मैडम|शिक्षक|अध्यापक|teacher|madam|miss|sir|सर|टीचर ने|मास्टर जी|principal|प्रिंसिपल|teachers'],
  khiladi: ['person', P('man', 'kit', 0xffffff, ['quiff', '#1c1410'], {team: 'white', num: 7, name: 'STAR'}), 'खिलाड़ी', 'Footballer', 'खिलाड़ी|फुटबॉलर|फ़ुटबॉलर|khiladi|player|footballer|striker'],
  khiladi2: ['person', P('teen', 'kit', 0xffffff, ['mop', '#5a3a1c'], {team: 'por', num: 10, name: 'TEN'}), 'लाल खिलाड़ी', 'Red player', 'दूसरा खिलाड़ी|लाल खिलाड़ी|red player|opponent'],
  goalie: ['person', P('man', 'kit', 0xffffff, ['short', '#1c1410'], {team: 'keepY', num: 1, name: 'KEEPER'}), 'गोलकीपर', 'Goalkeeper', 'गोलकीपर|कीपर|goalkeeper|keeper|goalie'],
  gareeb: ['person', P('boy', 'shirt', 0x7a6a50, ['mop', '#1c1410'], {low: 0x4a4438, skin: '#a87450'}), 'ग़रीब लड़का', 'Poor boy', 'ग़रीब|गरीब|भिखारी|gareeb|garib|poor|beggar|भिखारी|मज़दूर लड़का|orphan|अनाथ'],
  raju: ['person', P('boy', 'shirt', 0xd84a3a, ['short', '#1c1410'], {low: 0x38425e, skin: '#c08a60'}), 'राजू', 'Raju', 'raju|राजू'],
  golu: ['person', P('kid', 'shirt', 0xf0a020, ['mop', '#1c1410'], {low: 0x4a4438, skin: '#d9a074'}), 'गोलू', 'Golu', 'golu|गोलू'],
  munni: ['person', P('kid', 'knit', 0xf0c83a, ['tail', '#1c1410'], {girl: 1, skin: '#c08a60', low: 0xc8486a, hat: 'bow'}), 'मुन्नी', 'Munni', 'munni|मुन्नी|pinky|पिंकी'],
  guddu: ['person', P('boy', 'hoodie', 0xf0782a, ['quiff', '#2a1c14'], {num: 5, skin: '#d9a074'}), 'गुड्डू', 'Guddu', 'guddu|गुड्डू'],
  sonu: ['person', P('kid', 'hoodie', 0x7a4ac0, ['crop', '#1c1410'], {num: 2, skin: '#a87450'}), 'सोनू', 'Sonu', 'sonu|सोनू'],
  raja: ['person', P('bigman', 'suit', 0x8a1a2a, ['long', '#4a3a30'], {tie: 0xffd23a, beard: 'full', hat: 'crown'}), 'राजा', 'King', 'raja|king|राजा|महाराज|बादशाह|राजा ने|राजाजी|सम्राट|emperor|नवाब'],
  rani: ['person', P('woman', 'suit', 0x6a2a8a, ['wavy', '#2a1812'], {tie: 0xffd23a, hat: 'crown'}), 'रानी', 'Queen', 'rani|queen|रानी|महारानी'],
  rajkumar: ['person', P('teen', 'suit', 0x2a5ab0, ['swept', '#3a2618'], {tie: 0xffd23a, hat: 'crown'}), 'राजकुमार', 'Prince', 'rajkumar|prince|राजकुमार'],
  rajkumari: ['person', P('teen', 'knit', 0xff8ac0, ['straight', '#6b4226'], {girl: 1, low: 0xf0d0e0, hat: 'crown'}), 'राजकुमारी', 'Princess', 'rajkumari|princess|राजकुमारी'],
  kisan: ['person', P('man', 'shirt', 0xe8e0c8, ['short', '#2a1c14'], {low: 0x8a7a5a, beard: 'moustache', skin: '#a87450', hat: 'turban', hatColor: 0xd84a2a}), 'किसान', 'Farmer', 'kisan|farmer|किसान'],
  sardar: ['person', P('bigman', 'shirt', 0x2f5a8a, ['short', '#1c1410'], {beard: 'full', skin: '#cc9971', hat: 'turban', hatColor: 0xf0902a}), 'सरदारजी', 'Sardar ji', 'sardar|sardarji|सरदार|सरदारजी|पाजी'],
  daaku: ['person', P('bigman', 'shirt', 0x2a2620, ['long', '#17110e'], {low: 0x3a3428, beard: 'full', skin: '#a87450', hat: 'turban', hatColor: 0x22222a}), 'डाकू', 'Bandit', 'daku|daaku|dacoit|डाकू|लुटेरा|robber'],
  chor: ['person', P('teen', 'knit', 0x2a2a32, ['short', '#17110e'], {low: 0x22242c, beard: 'stubble', hat: 'beanie'}), 'चोर', 'Thief', 'chor|thief|चोर|चोरों'],
  rasoiya: ['person', P('man', 'shirt', 0xffffff, ['short', '#2a1c14'], {low: 0x3a3f4a, beard: 'moustache', hat: 'chef'}), 'रसोइया', 'Chef', 'chef|cook|rasoiya|शेफ|शेफ़|रसोइया|बावर्ची|हलवाई'],
  chefgirl: ['person', P('teen', 'shirt', 0xffffff, ['bob', '#6b4226'], {girl: 1, low: 0xc8486a, hat: 'chef'}), 'शेफ़ लड़की', 'Girl chef', 'girl chef|शेफ़ लड़की'],
  santab: ['person', P('bigman', 'knit', 0xc81e28, ['long', '#f4f4f8'], {low: 0xa8182a, beard: 'full', brow: '#f0f0f4', hat: 'santa'}), 'सांता', 'Santa', 'santa|santa claus|सांता|सैंटा'],
  cowboyb: ['person', P('man', 'shirt', 0xa8643a, ['long', '#6b4226'], {low: 0x3a4a6a, beard: 'stubble', hat: 'cowboy'}), 'काऊबॉय', 'Cowboy', 'cowboy|काऊबॉय'],
  captain: ['person', P('bigman', 'suit', 0x7a1a20, ['long', '#17110e'], {tie: 0xffd23a, beard: 'full', hat: 'pirate'}), 'समुद्री डाकू', 'Pirate captain', 'pirate|captain|कप्तान|समुद्री डाकू|पाइरेट'],
  piratekid: ['person', P('kid', 'knit', 0xe8e4da, ['mop', '#8a4a20'], {low: 0x3a3428, hat: 'band'}), 'छोटा पाइरेट', 'Pirate kid', 'pirate kid|छोटा पाइरेट'],
  topper: ['person', P('teen', 'suit', 0x1e2436, ['short', '#17110e'], {glasses: 1, hat: 'grad'}), 'टॉपर', 'Topper', 'topper|graduate|टॉपर|टॉपर लड़का'],
  toppergirl: ['person', P('teen', 'suit', 0x2a2050, ['straight', '#2a1812'], {girl: 1, hat: 'grad'}), 'टॉपर लड़की', 'Graduate girl', 'graduate girl|टॉपर लड़की'],
  djb: ['person', P('teen', 'hoodie', 0x17171d, ['quiff', '#4a86d8'], {num: 9, hat: 'phones'}), 'डीजे', 'DJ', 'dj|डीजे'],
  gamerb: ['person', P('teen', 'hoodie', 0x5a2ab8, ['mop', '#2a1c14'], {num: 99, glasses: 1, hat: 'phones'}), 'गेमर', 'Gamer', 'gamer|गेमर'],
  gamergirl: ['person', P('teen', 'hoodie', 0xff5aa8, ['pigtails', '#e070a0'], {girl: 1, num: 4, hat: 'phones'}), 'गेमर लड़की', 'Gamer girl', 'gamer girl|गेमर लड़की'],
  youtuber: ['person', P('teen', 'hoodie', 0xe01f2c, ['swept', '#a8803e'], {num: 1, hat: 'baseball', hatColor: 0x2a2a34}), 'यूट्यूबर', 'YouTuber', 'youtuber|यूट्यूबर|vlogger'],
  rapper: ['person', P('man', 'hoodie', 0xf4f4f0, ['short', '#17110e'], {num: 23, skin: '#8a5a3c', glasses: 1, beard: 'stubble', hat: 'baseball', hatColor: 0xa8202c}), 'रैपर', 'Rapper', 'rapper|रैपर'],
  singer: ['person', P('woman', 'knit', 0xffd23a, ['wavy', '#c04a20'], {low: 0x22242c}), 'सिंगर', 'Singer', 'singer|सिंगर|गायिका'],
  scientist: ['person', P('old', 'suit', 0xf4f6f8, ['mop', '#e8e8ee'], {tie: 0x2f8f5a, low: 0x38425e, glasses: 1, brow: '#d8d8e0'}), 'वैज्ञानिक', 'Scientist', 'scientist|vaigyanik|वैज्ञानिक|साइंटिस्ट|professor|प्रोफ़ेसर'],
  engineer: ['person', P('man', 'shirt', 0xf0902a, ['short', '#1c1410'], {low: 0x3a4a6a, skin: '#cc9971', hat: 'helmet', hatColor: 0xffd23a}), 'इंजीनियर', 'Engineer', 'engineer|इंजीनियर|मज़दूर|मजदूर|worker'],
  fireman: ['person', P('bigman', 'shirt', 0xb82a1a, ['short', '#1c1410'], {low: 0x2a2620, hat: 'helmet'}), 'फ़ायरमैन', 'Fireman', 'fireman|firefighter|फ़ायरमैन|दमकल'],
  detective: ['person', P('man', 'suit', 0x7a5a3a, ['swept', '#2a1c14'], {tie: 0x3a2414, beard: 'moustache', hat: 'cowboy', hatColor: 0x6a4a2a}), 'जासूस', 'Detective', 'detective|jasoos|जासूस|spy'],
  magicman: ['person', P('man', 'suit', 0x17171d, ['slick', '#17110e'], {tie: 0xa8202c, beard: 'moustache', hat: 'tophat'}), 'जादू दिखाने वाला', 'Stage magician', 'stage magician|जादू दिखाने वाला'],
  witch: ['person', P('woman', 'knit', 0x3a2a5a, ['long', '#2a8a4a'], {low: 0x22222e, skin: '#b8d89a', hat: 'wizard', hatColor: 0x1a1a24}), 'चुड़ैल', 'Witch', 'witch|chudail|चुड़ैल|डायन'],
  wizardkid: ['person', P('kid', 'knit', 0x3a2a8a, ['mop', '#6b4226'], {low: 0x2a2050, glasses: 1, hat: 'wizard'}), 'छोटा जादूगर', 'Little wizard', 'little wizard|छोटा जादूगर'],
  devilboy: ['person', P('boy', 'hoodie', 0xb81420, ['slick', '#17110e'], {num: 6, hat: 'horns'}), 'शैतान लड़का', 'Devil boy', 'devil boy|शैतान लड़का'],
  angelgirl: ['person', P('kid', 'knit', 0xffffff, ['wavy', '#e8c050'], {girl: 1, low: 0xf0f4fa, hat: 'halo'}), 'परी', 'Angel', 'pari|fairy|परी|फ़रिश्ता|farishta'],
  punkgirl: ['person', P('teen', 'hoodie', 0x22242c, ['bob', '#ff5aa8'], {girl: 1, num: 8}), 'गुलाबी बाल वाली', 'Pink hair girl', 'pink hair girl|गुलाबी बाल वाली'],
  bluehair: ['person', P('teen', 'hoodie', 0x2a7ad8, ['mop', '#3a8af0'], {num: 11}), 'नीले बाल वाला', 'Blue hair boy', 'blue hair boy|नीले बाल वाला|striker boy'],
  goldgirl: ['person', P('teen', 'knit', 0x38b0a8, ['straight', '#f0cc5a'], {girl: 1, low: 0x4a6a9a}), 'सुनहरे बाल वाली', 'Blonde girl', 'blonde girl|सुनहरे बाल वाली'],
  redhair: ['person', P('teen', 'shirt', 0x4a8a4a, ['tail', '#c04a20'], {girl: 1, low: 0x4a6a9a}), 'लाल बाल वाली', 'Red hair girl', 'red hair girl|लाल बाल वाली'],
  flowergirl: ['person', P('kid', 'knit', 0xa8e0b0, ['straight', '#6b4226'], {girl: 1, low: 0xf0f0e8, hat: 'flowers'}), 'फूलों वाली', 'Flower girl', 'flower girl|फूलों वाली'],
  bdayboy: ['person', P('kid', 'hoodie', 0x2f8ae8, ['short', '#3a2618'], {num: 1, hat: 'party'}), 'बर्थडे बॉय', 'Birthday boy', 'birthday boy|बर्थडे बॉय'],
  bdaygirl: ['person', P('kid', 'knit', 0xff7ab0, ['pigtails', '#2a1812'], {girl: 1, low: 0xffffff, hat: 'party', hatColor: 0x3ab0e8}), 'बर्थडे गर्ल', 'Birthday girl', 'birthday girl|बर्थडे गर्ल'],
  neta: ['person', P('old', 'shirt', 0xf8f8f4, ['short', '#e8e8ee'], {low: 0xf0f0ea, skin: '#cc9971', beard: 'moustache', hat: 'topi'}), 'नेता जी', 'Politician', 'neta|politician|नेता|नेताजी|मंत्री|minister|सरपंच|मुखिया'],
  drm: ['person', P('man', 'suit', 0xf6f8fa, ['short', '#2a1c14'], {tie: 0x3a8ac8, low: 0x3c6f9c, glasses: 1, skin: '#d9a074'}), 'डॉक्टर (आदमी)', 'Doctor (man)', 'male doctor|डॉक्टर साहब'],
  dukandar: ['person', P('man', 'shirt', 0x8ab84a, ['short', '#1c1410'], {low: 0x5a4a38, beard: 'moustache', glasses: 1, skin: '#cc9971'}), 'दुकानदार', 'Shopkeeper', 'dukandar|shopkeeper|दुकानदार|लाला'],
  driverb: ['person', P('man', 'shirt', 0xc8b070, ['short', '#1c1410'], {low: 0x5a5040, beard: 'stubble', skin: '#a87450', hat: 'cap', hatColor: 0x6a5a3a}), 'ड्राइवर', 'Driver', 'driver|ड्राइवर|रिक्शावाला'],
  postman: ['person', P('man', 'shirt', 0xc8a050, ['short', '#2a1c14'], {low: 0x8a6a3a, hat: 'cap', hatColor: 0x8a6a3a}), 'डाकिया', 'Postman', 'postman|डाकिया'],
  referee: ['person', P('man', 'kit', 0xffffff, ['crop', '#1c1410'], {team: 'ref', num: 0, name: 'REF'}), 'रेफ़री', 'Referee', 'referee|umpire|रेफ़री|रेफरी|अंपायर'],
  coachb: ['person', P('bigman', 'knit', 0x2a5a3a, ['crop', '#8a8a90'], {low: 0x22242c, beard: 'stubble', hat: 'baseball', hatColor: 0x2a5a3a}), 'कोच', 'Coach', 'coach|कोच|trainer'],
  playersky: ['person', P('teen', 'kit', 0xffffff, ['swept', '#a8803e'], {team: 'sky', num: 9, name: 'SKY'}), 'नीला खिलाड़ी', 'Sky player', 'blue player|नीला खिलाड़ी'],
  playergreen: ['person', P('man', 'kit', 0xffffff, ['short', '#17110e'], {team: 'hoops', num: 11, name: 'GREEN', skin: '#8a5a3c'}), 'हरा खिलाड़ी', 'Green player', 'green player|हरा खिलाड़ी'],
  playerfra: ['person', P('man', 'kit', 0xffffff, ['crop', '#17110e'], {team: 'fra', num: 14, name: 'BLUE', skin: '#a87450'}), 'गहरा नीला खिलाड़ी', 'Navy player', 'navy player|गहरा नीला खिलाड़ी'],
  playergirl: ['person', P('teen', 'kit', 0xffffff, ['tail', '#3a2618'], {girl: 1, team: 'por', num: 8, name: 'ANU'}), 'खिलाड़ी लड़की', 'Girl player', 'girl player|खिलाड़ी लड़की'],
  bhai2: ['person', P('man', 'shirt', 0x3a5a9a, ['swept', '#1c1410'], {low: 0x2a2e3a, beard: 'stubble', skin: '#cc9971'}), 'बड़ा भाई', 'Big brother', 'बड़ा भाई|बड़े भाई|bada bhai|bade bhai|big brother|elder brother|older brother'],
  genie: ['person', P('bigman', 'suit', 0x2a6ad0, ['slick', '#101a3a'], {tie: 0xffd23a, skin: '#6aa8e8', beard: 'moustache', hat: 'turban', hatColor: 0xffc62a}), 'जिन्न', 'Genie', 'जिन्न|जिन|जिन्नी|जिन्न ने|genie|jinn|jinni'],
  sadhu: ['person', P('old', 'shirt', 0xf08a2a, ['long', '#e8e4dc'], {low: 0xe07a1a, beard: 'full', brow: '#e8e4dc', skin: '#cc9971'}), 'साधु बाबा', 'Holy man', 'sadhu|baba|साधु|बाबा|गुरुजी|guru'],
  ninjakid: ['person', P('kid', 'knit', 0x1a1c26, ['short', '#17110e'], {low: 0x1a1c26, hat: 'band'}), 'निंजा', 'Ninja kid', 'ninja|निंजा'],
  noobb: ['game', {n: 'noob'}, 'नूब', 'Noob', 'noob|नूब'],
  bacon: ['game', {n: 'bacon'}, 'बेकन', 'Bacon', 'bacon|बेकन'],
  baller: ['game', {n: 'baller'}, 'बॉलर', 'Baller', 'baller|बॉलर'],
  cat: ['me', {s: 'cat'}, 'मास्क्ड कैट', 'Masked Cat', 'masked cat|मास्क्ड कैट|मास्क कैट|racer|रेसर'],
  kai: ['me', {s: null}, 'काई (पहला हीरो)', 'Kai (first hero)', 'kai|काई'],
  kaib: ['me', {s: 'boss'}, 'काई सूट में', 'Kai in a suit', 'kai boss|काई बॉस'],
  kaip: ['me', {s: 'poor'}, 'काई ग़रीब', 'Poor Kai', 'kai poor|काई गरीब'],
  kaic: ['me', {s: 'clean'}, 'काई सफ़ाईवाला', 'Kai the cleaner', 'cleaner|सफ़ाईवाला|सफाईवाला'],
  ...Object.fromEntries(`mia:मिया (छोटी):sis mia zoe:ज़ोई:zoe|ज़ोई lily:लिली:lily|लिली victor:विक्टर:victor|विक्टर doctor:डॉक्टर:doctor|डॉक्टर|डॉ|dr dad:डैड (पहलवान):strong dad chief:मैकेनिक:mechanic|मैकेनिक|chief blaze:ब्लेज़:blaze|ब्लेज़ viper:वाइपर:viper|वाइपर storm:स्टॉर्म:storm|स्टॉर्म felix:फ़ेलिक्स:felix|फेलिक्स ivy:आइवी:ivy|आइवी nora:नोरा:nora|नोरा sunny:सनी:sunny|सनी skye:स्काई:skye|स्काई rosie:रोज़ी:rosie|रोज़ी|रोजी violet:वायलेट:violet|वायलेट max:मैक्स:max|मैक्स finn:फ़िन:finn|फिन ruby:रूबी:ruby|रूबी amber:एम्बर:amber|एम्बर maya:माया:maya|माया jack:जैक:jack|जैक hana:हाना:hana|हाना angel:एंजल:angel|परी|फ़रिश्ता|एंजल toby:टोबी:toby|टोबी flynn:फ़्लिन (नीली आग):flynn|फ्लिन luna:लूना:luna|लूना raven:रेवन:raven|रेवन iris:आइरिस:iris|आइरिस poppy:पॉपी:poppy|पॉपी dan:डैन:dan|डैन coco:कोको:coco|कोको jay:जय:jay|जय tess:टेस:tess|टेस noah:नोआ:noah|नोआ mom:मॉम:mom2 papa:पापा (हरी शर्ट):papa green grandma:ग्रैंडमा:grandma2 grandpa:ग्रैंडपा:grandpa2 baby:नन्हा बच्चा:baby|शिशु|नन्हा teacher:टीचर 2:teacher two principal:प्रिंसिपल:principal|प्रिंसिपल|हेडमास्टर|headmaster boss:बॉस:big boss secretary:सेक्रेटरी:secretary|सेक्रेटरी nurse:नर्स:nurse|नर्स officer:लेडी पुलिस:lady police|लेडी पुलिस firefighter:फ़ायरमैन:firefighter|fireman|फायरमैन|फ़ायरमैन|दमकलकर्मी chef:शेफ़:chef|cook|शेफ़|शेफ|बावर्ची|रसोइया king:राजा:king|raja|राजा|महाराज|बादशाह queen:रानी:queen|rani|रानी|महारानी thief:चोर:thief|chor|चोर|डाकू|लुटेरा|robber guard_:गार्ड:guard|गार्ड|चौकीदार|watchman cowboy:काउबॉय:cowboy|काउबॉय scientist:वैज्ञानिक:scientist|वैज्ञानिक|साइंटिस्ट`.split(/ (?=[a-z_]+:)/).map(q => { const [id, hi, re] = q.split(':'); if (id == 'guard_') return ['guard', ['cast', ['guard', {hair: ['handle22', [0], '#17110e']}], hi, 'Guard', re]]; return [id, ['cast', id, hi, id[0].toUpperCase() + id.slice(1), re]] })),
  rahul: ['person', P('boy', 'hoodie', 0x2f6fd0, ['short', '#17110e'], {num: 10, skin: '#cc9971', low: 0x3a4a6a}), 'राहुल', 'Rahul', 'राहुल|rahul'],
  priya: ['person', P('teen', 'knit', 0xe070a0, ['straight', '#17110e'], {girl: 1, low: 0x1e2f5a, skin: '#cc9971'}), 'प्रिया', 'Priya', 'प्रिया|priya'],
  aman: ['person', P('teen', 'shirt', 0x2f8f5a, ['swept', '#17110e'], {low: 0x1e2028, skin: '#cc9971'}), 'अमन', 'Aman', 'अमन|aman'],
  neha: ['person', P('teen', 'hoodie', 0xf0c020, ['tail', '#2a1c14'], {girl: 1, num: 8, skin: '#cc9971', low: 0x3a4a6a}), 'नेहा', 'Neha', 'नेहा|neha'],
  rohan: ['person', P('teen', 'hoodie', 0x1e2028, ['quiff', '#17110e'], {num: 11, skin: '#e4b088', low: 0x2a2e3a}), 'रोहन', 'Rohan', 'रोहन|rohan'],
  simran: ['person', P('teen', 'shirt', 0xf0862a, ['wavy', '#2a1c14'], {girl: 1, skin: '#e4b088', low: 0x3a4a6a}), 'सिमरन', 'Simran', 'सिमरन|simran'],
  arjun: ['person', P('man', 'shirt', 0x7a1a2a, ['long', '#17110e'], {beard: 'stubble', skin: '#cc9971', low: 0x3a4a6a}), 'अर्जुन', 'Arjun', 'अर्जुन|arjun'],
  pooja: ['person', P('woman', 'shirt', 0x7a4ac0, ['bun', '#17110e'], {skin: '#cc9971', low: 0x3a4a6a}), 'पूजा', 'Pooja', 'पूजा|pooja'],
  karan: ['person', P('teen', 'knit', 0x2a8a90, ['mop', '#17110e'], {skin: '#e4b088', low: 0x3a4a6a}), 'करण', 'Karan', 'करण|karan'],
  anjali: ['person', P('teen', 'knit', 0xc21f2c, ['wavy', '#17110e'], {girl: 1, skin: '#cc9971', low: 0x3a4a6a}), 'अंजलि', 'Anjali', 'अंजलि|anjali'],
  vicky: ['person', P('teen', 'hoodie', 0xf0862a, ['slick', '#17110e'], {num: 77, skin: '#a87450', low: 0x3a4a6a}), 'विक्की', 'Vicky', 'विक्की|vicky'],
  kabir: ['person', P('boy', 'shirt', 0xf0ece2, ['mop', '#17110e'], {skin: '#cc9971', low: 0x3a4a6a}), 'कबीर', 'Kabir', 'कबीर|kabir'],
  zara: ['person', P('teen', 'suit', 0x8ad0b0, ['bob', '#17110e'], {girl: 1, skin: '#e4b088', tie: 0x2f6fd0, low: 0x3a4a6a}), 'ज़ारा', 'Zara', 'ज़ारा|zara'],
  ali: ['person', P('boy', 'shirt', 0x2f8f5a, ['short', '#17110e'], {hat: 'topi', skin: '#cc9971', low: 0x3a4a6a}), 'अली', 'Ali', 'अली|ali'],
  fatima: ['person', P('woman', 'knit', 0x2a8a90, ['straight', '#17110e'], {skin: '#e4b088', low: 0x3a4a6a}), 'फ़ातिमा', 'Fatima', 'फ़ातिमा|fatima'],
  bunty: ['person', P('kid', 'shirt', 0xc21f2c, ['short', '#17110e'], {skin: '#cc9971', low: 0x3a4a6a}), 'बंटी', 'Bunty', 'बंटी|bunty'],
  bablu: ['person', P('kid', 'hoodie', 0xf0c020, ['crop', '#17110e'], {num: 6, skin: '#a87450', low: 0x3a4a6a}), 'बबलू', 'Bablu', 'बबलू|bablu'],
  tinku: ['person', P('kid', 'knit', 0x2f6fd0, ['mop', '#2a1c14'], {skin: '#e4b088', low: 0x3a4a6a}), 'टिंकू', 'Tinku', 'टिंकू|tinku'],
  babli: ['person', P('kid', 'knit', 0x7a4ac0, ['pigtails', '#17110e'], {girl: 1, skin: '#cc9971', low: 0x3a4a6a}), 'बबली', 'Babli', 'बबली|babli'],
  pinky2: ['person', P('kid', 'hoodie', 0xe070a0, ['bob', '#17110e'], {girl: 1, num: 5, skin: '#e4b088', low: 0x3a4a6a}), 'पिंकी', 'Pinky', 'पिंकी|pinky'],
  motu: ['person', P('bigman', 'shirt', 0xf0862a, ['short', '#17110e'], {beard: 'moustache', skin: '#cc9971', low: 0x3a4a6a}), 'मोटा आदमी', 'Fat man', 'मोटा आदमी|fat man'],
  patlu: ['person', P('old', 'shirt', 0xf0c020, ['short', '#17110e'], {glasses: 1, skin: '#cc9971', low: 0x3a4a6a}), 'पतला आदमी', 'Thin man', 'पतला आदमी|thin man'],
  nani2: ['person', P('woman', 'shirt', 0xe8dcc0, ['bun', '#eceef6'], {glasses: 1, skin: '#cc9971', low: 0x3a4a6a}), 'नानी', 'Granny', 'नानी|granny'],
  chacha2: ['person', P('man', 'shirt', 0x7a5234, ['short', '#a8a8b0'], {beard: 'moustache', glasses: 1, skin: '#cc9971', low: 0x3a4a6a}), 'चाचाजी', 'Uncle ji', 'चाचाजी|chachaji'],
  bhabhi: ['person', P('woman', 'suit', 0xc21f2c, ['wavy', '#17110e'], {skin: '#cc9971', tie: 0x2f6fd0, low: 0x3a4a6a}), 'भाभी', 'Bhabhi', 'भाभी|bhabhi'],
  dulha: ['person', P('man', 'suit', 0xe0b030, ['short', '#17110e'], {tie: 0xc21f2c, hat: 'turban', hatColor: 0xc21f2c, skin: '#cc9971', low: 0x3a4a6a}), 'दूल्हा', 'Groom', 'दूल्हा|dulha|groom|दूल्हे'],
  dulhan: ['person', P('woman', 'suit', 0xc21f2c, ['wavy', '#17110e'], {tie: 0xe0b030, hat: 'flowers', skin: '#cc9971', low: 0x3a4a6a}), 'दुल्हन', 'Bride', 'दुल्हन|dulhan|bride'],
  judge2: ['person', P('old', 'suit', 0x1e2028, ['short', '#eceef6'], {glasses: 1, tie: 0xf0ece2, skin: '#e4b088', low: 0x2a2e3a}), 'जज', 'Judge', 'जज|judge|न्यायाधीश'],
  vakil: ['person', P('man', 'suit', 0x1e2028, ['swept', '#17110e'], {tie: 0xf0ece2, skin: '#cc9971', low: 0x2a2e3a}), 'वकील', 'Lawyer', 'वकील|lawyer|vakil'],
  pandit: ['person', P('old', 'shirt', 0xf0862a, ['short', '#17110e'], {low: 0xf0ece2, skin: '#cc9971'}), 'पंडितजी', 'Priest', 'पंडितजी|pandit|priest|पुजारी|पंडित'],
  maulana: ['person', P('old', 'shirt', 0xf0ece2, ['long', '#eceef6'], {beard: 'full', hat: 'topi', skin: '#e4b088', low: 0x3a4a6a}), 'मौलाना', 'Maulana', 'मौलाना|maulana'],
  guard2: ['person', P('man', 'shirt', 0x1e2f5a, ['short', '#17110e'], {hat: 'cap', skin: '#a87450', low: 0x2a3350}), 'चौकीदार', 'Watchman', 'चौकीदार|watchman|guard|chaukidar|गार्ड'],
  driver2: ['person', P('man', 'shirt', 0x7a808a, ['short', '#17110e'], {beard: 'stubble', skin: '#cc9971', low: 0x3a4a6a}), 'ड्राइवर', 'Driver', 'ड्राइवर|driver'],
  conductor: ['person', P('man', 'shirt', 0x7a5234, ['slick', '#17110e'], {skin: '#cc9971', low: 0x3a4a6a}), 'कंडक्टर', 'Conductor', 'कंडक्टर|conductor'],
  plumber: ['person', P('man', 'shirt', 0x2f6fd0, ['short', '#17110e'], {hat: 'baseball', hatColor: 0xc21f2c, skin: '#e4b088', low: 0x3a4a6a}), 'प्लंबर', 'Plumber', 'प्लंबर|plumber'],
  electrician: ['person', P('man', 'shirt', 0xf0c020, ['short', '#17110e'], {hat: 'helmet', hatColor: 0xf0862a, skin: '#cc9971', low: 0x3a4a6a}), 'इलेक्ट्रीशियन', 'Electrician', 'इलेक्ट्रीशियन|electrician'],
  tailor: ['person', P('old', 'knit', 0x7a808a, ['short', '#a8a8b0'], {glasses: 1, skin: '#cc9971', low: 0x3a4a6a}), 'दर्ज़ी', 'Tailor', 'दर्ज़ी|tailor|darzi'],
  barber: ['person', P('man', 'shirt', 0x5ab0e8, ['slick', '#17110e'], {skin: '#cc9971', low: 0x3a4a6a}), 'नाई', 'Barber', 'नाई|barber|naai'],
  chaiwala: ['person', P('man', 'shirt', 0xe8dcc0, ['short', '#17110e'], {beard: 'moustache', skin: '#cc9971', low: 0x3a4a6a}), 'चायवाला', 'Tea seller', 'चायवाला|chaiwala|tea seller|चाय वाला|चाय वाले'],
  sabziwala: ['person', P('man', 'shirt', 0x2f8f5a, ['short', '#17110e'], {hat: 'turban', hatColor: 0xf0ece2, skin: '#a87450', low: 0x3a4a6a}), 'सब्ज़ीवाला', 'Vegetable seller', 'सब्ज़ीवाला|sabziwala|सब्ज़ी वाला'],
  halwai2: ['person', P('bigman', 'shirt', 0xf0ece2, ['short', '#17110e'], {hat: 'chef', skin: '#cc9971', low: 0x3a4a6a}), 'मिठाई वाला', 'Sweet maker', 'मिठाई वाला|sweet maker'],
  waiter: ['person', P('teen', 'suit', 0xf0ece2, ['short', '#17110e'], {tie: 0x1e2028, skin: '#e4b088', low: 0x3a4a6a}), 'वेटर', 'Waiter', 'वेटर|waiter'],
  pilot: ['person', P('man', 'suit', 0x1e2f5a, ['short', '#17110e'], {tie: 0xe0b030, hat: 'cap', skin: '#e4b088', low: 0x2a3350}), 'पायलट', 'Pilot', 'पायलट|pilot'],
  airhostess: ['person', P('woman', 'suit', 0xc21f2c, ['bun', '#17110e'], {tie: 0xf0ece2, skin: '#e4b088', low: 0x3a4a6a}), 'एयर होस्टेस', 'Air hostess', 'एयर होस्टेस|air hostess'],
  sailor: ['person', P('man', 'shirt', 0xf0ece2, ['short', '#8a5a30'], {hat: 'cap', hatColor: 0xf0ece2, skin: '#f0c8a0', low: 0x3a4a6a}), 'नाविक', 'Sailor', 'नाविक|sailor|navik'],
  soldier2: ['person', P('bigman', 'shirt', 0x6a7a3a, ['crop', '#17110e'], {low: 0x6a7a3a, hat: 'helmet', hatColor: 0x6a7a3a, skin: '#cc9971'}), 'फ़ौजी', 'Soldier', 'फ़ौजी|soldier|army|fauji|सैनिक|जवान|फौजी'],
  general: ['person', P('bigman', 'suit', 0x6a7a3a, ['short', '#a8a8b0'], {tie: 0xe0b030, hat: 'cap', beard: 'moustache', skin: '#cc9971', low: 0x3a4a6a}), 'सेनापति', 'General', 'सेनापति|general|senapati|कमांडर|commander'],
  hunter: ['person', P('man', 'shirt', 0x6a7a3a, ['long', '#4a3020'], {beard: 'full', hat: 'cowboy', hatColor: 0x6a7a3a, skin: '#e4b088', low: 0x3a4a6a}), 'शिकारी', 'Hunter', 'शिकारी|hunter|shikari'],
  explorer: ['person', P('man', 'shirt', 0xe8dcc0, ['short', '#4a3020'], {hat: 'cowboy', hatColor: 0xe8dcc0, beard: 'stubble', skin: '#e4b088', low: 0x3a4a6a}), 'खोजी', 'Explorer', 'खोजी|explorer|adventurer|खोजकर्ता'],
  explorerg: ['person', P('teen', 'shirt', 0xe8dcc0, ['tail', '#c04a20'], {girl: 1, hat: 'cowboy', hatColor: 0xe8dcc0, skin: '#f0c8a0', low: 0x3a4a6a}), 'खोजी लड़की', 'Explorer girl', 'खोजी लड़की|girl explorer'],
  survivor: ['person', P('man', 'shirt', 0x7a808a, ['long', '#4a3020'], {beard: 'full', low: 0x7a5234, skin: '#cc9971'}), 'बचने वाला', 'Survivor', 'बचने वाला|survivor'],
  tribal2: ['person', P('bigman', 'knit', 0x7a5234, ['long', '#17110e'], {hat: 'flowers', skin: '#7a4e34', low: 0x3a4a6a}), 'आदिवासी', 'Tribal man', 'आदिवासी|tribal|aadivasi'],
  caveman: ['person', P('bigman', 'knit', 0x7a5234, ['long', '#4a3020'], {beard: 'full', low: 0x7a5234, skin: '#cc9971'}), 'गुफ़ा मानव', 'Caveman', 'गुफ़ा मानव|caveman'],
  fisherman: ['person', P('man', 'shirt', 0x5ab0e8, ['short', '#a8a8b0'], {hat: 'straw', beard: 'stubble', skin: '#a87450', low: 0x3a4a6a}), 'मछुआरा', 'Fisherman', 'मछुआरा|machhuaara|machuara|fisherman|machhuara|मछुवारा'],
  woodcutter: ['person', P('bigman', 'shirt', 0xc21f2c, ['short', '#4a3020'], {beard: 'full', skin: '#e4b088', low: 0x3a4a6a}), 'लकड़हारा', 'Woodcutter', 'लकड़हारा|woodcutter|lakadhara|lumberjack'],
  shepherd: ['person', P('boy', 'shirt', 0xe8dcc0, ['mop', '#17110e'], {hat: 'turban', hatColor: 0xf0862a, skin: '#a87450', low: 0x3a4a6a}), 'चरवाहा', 'Shepherd', 'चरवाहा|shepherd|charwaha'],
  gardener: ['person', P('old', 'shirt', 0x2f8f5a, ['short', '#eceef6'], {hat: 'straw', skin: '#cc9971', low: 0x3a4a6a}), 'माली', 'Gardener', 'माली|gardener|maali'],
  milkman: ['person', P('man', 'shirt', 0xf0ece2, ['short', '#17110e'], {beard: 'moustache', skin: '#cc9971', low: 0x3a4a6a}), 'दूधवाला', 'Milkman', 'दूधवाला|milkman|doodhwala'],
  sweeper: ['person', P('man', 'shirt', 0xf0862a, ['short', '#17110e'], {skin: '#a87450', low: 0x3a4a6a}), 'सफ़ाई वाला', 'Cleaner', 'सफ़ाई वाला|cleaner|sweeper'],
  nurse2: ['person', P('woman', 'shirt', 0x8ad0b0, ['bun', '#17110e'], {skin: '#e4b088', low: 0x3a4a6a}), 'नर्स', 'Nurse', 'नर्स|nurse'],
  surgeon: ['person', P('man', 'shirt', 0x8ad0b0, ['short', '#17110e'], {glasses: 1, skin: '#cc9971', low: 0x3a4a6a}), 'डॉक्टर साहब', 'Surgeon', 'डॉक्टर साहब|surgeon'],
  patient: ['person', P('man', 'shirt', 0x5ab0e8, ['short', '#17110e'], {skin: '#cc9971', low: 0x3a4a6a}), 'मरीज़', 'Patient', 'मरीज़|patient|mareez|मरीज'],
  principal2: ['person', P('old', 'suit', 0x7a808a, ['short', '#eceef6'], {glasses: 1, tie: 0xc21f2c, skin: '#cc9971', low: 0x3a4a6a}), 'प्रिंसिपल सर', 'Head teacher', 'प्रिंसिपल सर|headmaster'],
  librarian: ['person', P('woman', 'knit', 0x7a808a, ['bob', '#a8a8b0'], {glasses: 1, skin: '#e4b088', low: 0x3a4a6a}), 'लाइब्रेरियन', 'Librarian', 'लाइब्रेरियन|librarian'],
  newsman: ['person', P('man', 'suit', 0x5ab0e8, ['swept', '#17110e'], {tie: 0xc21f2c, skin: '#e4b088', low: 0x3a4a6a}), 'रिपोर्टर', 'Reporter', 'रिपोर्टर|reporter|journalist|पत्रकार'],
  cameraman: ['person', P('man', 'hoodie', 0x7a808a, ['short', '#17110e'], {num: 0, hat: 'baseball', skin: '#cc9971', low: 0x3a4a6a}), 'कैमरामैन', 'Cameraman', 'कैमरामैन|cameraman'],
  actor: ['person', P('man', 'suit', 0xc21f2c, ['quiff', '#17110e'], {tie: 0x1e2028, skin: '#e4b088', low: 0x3a4a6a}), 'हीरो (फ़िल्म)', 'Film star', 'हीरो (फ़िल्म)|actor|film star|अभिनेता'],
  actress: ['person', P('woman', 'suit', 0xe070a0, ['wavy', '#8a5a30'], {tie: 0xe0b030, skin: '#f0c8a0', low: 0x3a4a6a}), 'हीरोइन', 'Actress', 'हीरोइन|actress|heroine|अभिनेत्री'],
  dancerb: ['person', P('teen', 'hoodie', 0x7a4ac0, ['mop', '#4a86d8'], {num: 9, skin: '#e4b088', low: 0x3a4a6a}), 'डांसर', 'Dancer', 'डांसर|dancer'],
  dancergirl: ['person', P('teen', 'knit', 0xe0b030, ['tail', '#17110e'], {girl: 1, skin: '#cc9971', low: 0x3a4a6a}), 'डांसर लड़की', 'Dancer girl', 'डांसर लड़की|dancer girl'],
  guitarist: ['person', P('teen', 'shirt', 0x1e2028, ['long', '#c04a20'], {skin: '#e4b088', low: 0x2a2e3a}), 'गिटारिस्ट', 'Guitarist', 'गिटारिस्ट|guitarist'],
  cricketer: ['person', P('man', 'shirt', 0x5ab0e8, ['short', '#17110e'], {hat: 'helmet', hatColor: 0x1e2f5a, skin: '#cc9971', low: 0x3a4a6a}), 'क्रिकेटर', 'Cricketer', 'क्रिकेटर|cricketer|batsman|बल्लेबाज़'],
  bowlerb: ['person', P('man', 'shirt', 0xf0c020, ['short', '#17110e'], {skin: '#a87450', low: 0x3a4a6a}), 'गेंदबाज़', 'Bowler', 'गेंदबाज़|bowler|गेंदबाज'],
  boxer: ['person', P('bigman', 'knit', 0xc21f2c, ['crop', '#17110e'], {hat: 'band', skin: '#a87450', low: 0x3a4a6a}), 'बॉक्सर', 'Boxer', 'बॉक्सर|boxer'],
  wrestler: ['person', P('bigman', 'knit', 0xf0862a, ['crop', '#17110e'], {beard: 'moustache', skin: '#cc9971', low: 0x3a4a6a}), 'पहलवान', 'Wrestler', 'पहलवान|wrestler|pehelwan'],
  coachm: ['person', P('man', 'hoodie', 0x2f6fd0, ['short', '#a8a8b0'], {num: 1, hat: 'baseball', hatColor: 0x2f6fd0, skin: '#cc9971', low: 0x3a4a6a}), 'कोच सर', 'Trainer', 'कोच सर|trainer'],
  runner: ['person', P('teen', 'shirt', 0xf0862a, ['crop', '#17110e'], {hat: 'band', skin: '#7a4e34', low: 0x3a4a6a}), 'धावक', 'Runner', 'धावक|runner'],
  biker: ['person', P('man', 'suit', 0x1e2028, ['long', '#4a3020'], {beard: 'full', hat: 'helmet', hatColor: 0x1e2028, skin: '#e4b088', tie: 0x2f6fd0, low: 0x2a2e3a}), 'बाइकर', 'Biker', 'बाइकर|biker'],
  racer2: ['person', P('teen', 'suit', 0xc21f2c, ['short', '#17110e'], {hat: 'helmet', hatColor: 0xc21f2c, skin: '#e4b088', tie: 0x2f6fd0, low: 0x3a4a6a}), 'रेसर', 'Racer', 'रेसर|racer'],
  ninjab: ['person', P('teen', 'knit', 0x1e2028, ['short', '#17110e'], {low: 0x1e2028, hat: 'band', skin: '#e4b088'}), 'निंजा लड़का', 'Ninja boy', 'निंजा लड़का|ninja boy'],
  ninjagirl: ['person', P('teen', 'knit', 0x1e2028, ['tail', '#8a5ad0'], {girl: 1, low: 0x1e2028, hat: 'band', skin: '#f0c8a0'}), 'निंजा लड़की', 'Ninja girl', 'निंजा लड़की|ninja girl'],
  samuraib: ['person', P('man', 'suit', 0x7a1a2a, ['bun', '#17110e'], {beard: 'stubble', skin: '#e4b088', tie: 0x2f6fd0, low: 0x3a4a6a}), 'समुराई', 'Samurai', 'समुराई|samurai'],
  knightb: ['person', P('bigman', 'suit', 0x7a808a, ['short', '#4a3020'], {hat: 'helmet', hatColor: 0x7a808a, skin: '#e4b088', tie: 0x2f6fd0, low: 0x3a4a6a}), 'शूरवीर', 'Knight', 'शूरवीर|knight|योद्धा|warrior'],
  archer: ['person', P('teen', 'shirt', 0x2f8f5a, ['long', '#e0b850'], {hat: 'band', skin: '#f0c8a0', low: 0x3a4a6a}), 'तीरंदाज़', 'Archer', 'तीरंदाज़|archer|तीरंदाज'],
  elf: ['person', P('teen', 'knit', 0x2f8f5a, ['long', '#e0b850'], {girl: 1, hat: 'flowers', skin: '#f0c8a0', low: 0x3a4a6a}), 'एल्फ़', 'Elf', 'एल्फ़|elf'],
  fairy2: ['person', P('teen', 'knit', 0xb090e0, ['wavy', '#e070a0'], {girl: 1, hat: 'halo', skin: '#f0c8a0', low: 0x3a4a6a}), 'परी', 'Fairy', 'परी|fairy|pari|परियाँ'],
  vampirem: ['person', P('man', 'suit', 0x1e2028, ['slick', '#17110e'], {tie: 0xc21f2c, skin: '#a8c8e8', low: 0x2a2e3a}), 'वैम्पायर', 'Vampire', 'वैम्पायर|vampire'],
  zombieman: ['person', P('man', 'shirt', 0x7a808a, ['mop', '#3aa060'], {low: 0x7a5234, skin: '#9ac07a'}), 'ज़ॉम्बी आदमी', 'Zombie man', 'ज़ॉम्बी आदमी|zombie man'],
  alienkid: ['person', P('kid', 'hoodie', 0x8ad0b0, ['crop', '#3aa060'], {num: 51, skin: '#9ac07a', low: 0x3a4a6a}), 'एलियन बच्चा', 'Alien kid', 'एलियन बच्चा|alien kid'],
  robotkid: ['person', P('teen', 'hoodie', 0x7a808a, ['crop', '#4a86d8'], {num: 2, skin: '#a8c8e8', low: 0x3a4a6a}), 'साइबोर्ग', 'Cyborg', 'साइबोर्ग|cyborg'],
  timetraveller: ['person', P('man', 'suit', 0x7a4ac0, ['mop', '#eceef6'], {tie: 0xe0b030, glasses: 1, skin: '#e4b088', low: 0x3a4a6a}), 'टाइम ट्रैवलर', 'Time traveller', 'टाइम ट्रैवलर|time traveler|time traveller'],
  hackerb: ['person', P('teen', 'hoodie', 0x1e2028, ['mop', '#17110e'], {num: 0, glasses: 1, hat: 'phones', skin: '#e4b088', low: 0x2a2e3a}), 'हैकर', 'Hacker', 'हैकर|hacker'],
  spy2: ['person', P('man', 'suit', 0x1e2028, ['short', '#17110e'], {tie: 0x1e2028, glasses: 1, skin: '#e4b088', low: 0x2a2e3a}), 'एजेंट', 'Secret agent', 'एजेंट|secret agent|agent'],
  bodyguard: ['person', P('bigman', 'suit', 0x1e2028, ['crop', '#17110e'], {tie: 0x1e2028, glasses: 1, skin: '#7a4e34', low: 0x2a2e3a}), 'बॉडीगार्ड', 'Bodyguard', 'बॉडीगार्ड|bodyguard'],
  prisoner: ['person', P('man', 'shirt', 0xf0862a, ['crop', '#17110e'], {low: 0xf0862a, skin: '#cc9971'}), 'क़ैदी', 'Prisoner', 'क़ैदी|prisoner|qaidi|कैदी'],
  billionaire: ['person', P('man', 'suit', 0x7a4ac0, ['slick', '#17110e'], {tie: 0xe0b030, glasses: 1, skin: '#e4b088', low: 0x3a4a6a}), 'अरबपति', 'Billionaire', 'अरबपति|billionaire|करोड़पति|millionaire'],
  richgirl: ['person', P('teen', 'suit', 0xe070a0, ['wavy', '#e0b850'], {girl: 1, tie: 0xe0b030, skin: '#f0c8a0', low: 0x3a4a6a}), 'अमीर लड़की', 'Rich girl', 'अमीर लड़की|rich girl'],
  poorgirl: ['person', P('kid', 'shirt', 0x7a5234, ['wavy', '#2a1c14'], {girl: 1, low: 0x7a5234, skin: '#a87450'}), 'ग़रीब लड़की', 'Poor girl', 'ग़रीब लड़की|poor girl|गरीब लड़की'],
  twinb: ['person', P('boy', 'hoodie', 0x2a8a90, ['mop', '#e0b850'], {num: 2, skin: '#f0c8a0', low: 0x3a4a6a}), 'जुड़वाँ भाई', 'Twin brother', 'जुड़वाँ भाई|twin|twins|जुड़वां'],
  snowgirl: ['person', P('teen', 'hoodie', 0x5ab0e8, ['straight', '#eceef6'], {girl: 1, num: 3, hat: 'beanie', hatColor: 0xf0ece2, skin: '#f0c8a0', low: 0x3a4a6a}), 'बर्फ़ वाली लड़की', 'Snow girl', 'बर्फ़ वाली लड़की|snow girl'],
  fireboy: ['person', P('teen', 'hoodie', 0xc21f2c, ['quiff', '#c04a20'], {num: 1, skin: '#e4b088', low: 0x3a4a6a}), 'आग वाला लड़का', 'Fire boy', 'आग वाला लड़का|fire boy'],
  waterboy: ['person', P('teen', 'hoodie', 0x5ab0e8, ['quiff', '#4a86d8'], {num: 4, skin: '#f0c8a0', low: 0x3a4a6a}), 'पानी वाला लड़का', 'Water boy', 'पानी वाला लड़का|water boy'],
  shadowboy: ['person', P('teen', 'hoodie', 0x1e2028, ['mop', '#8a5ad0'], {num: 13, skin: '#a8c8e8', low: 0x2a2e3a}), 'परछाई वाला लड़का', 'Shadow boy', 'परछाई वाला लड़का|shadow boy'],
  goldenboy: ['person', P('teen', 'hoodie', 0xe0b030, ['quiff', '#e0b850'], {num: 1, skin: '#e4b088', low: 0x3a4a6a}), 'सुनहरा लड़का', 'Golden boy', 'सुनहरा लड़का|golden boy'],
  bk_leo: ['block', {top: 'leo', c: '#d81a20', c2: '#ffffff', low: 'jogger', c3: '#1c1e26', shoe: '#d81a20', hair: ['mop', '#f4f5fa'], skin: '#eec08c', face: 'leo', size: 1.42}, 'ब्लॉक लियो', 'Block Leo', 'ब्लॉक लियो|block leo'],
  bk_king: ['block', {top: 'suit', c: '#d8702a', c2: '#ffffff', tie: '#17181f', low: 'formal', c3: '#d8702a', skin: 'white', face: 'sleepy', hat: 'blockcrown:#e8862a'}, 'संतरी सूट वाला', 'Orange suit', 'संतरी सूट वाला|orange suit|संतरी सूट'],
  bk_blue: ['block', {top: 'jacket', c: '#2348b8', c2: '#f4f4f0', hood: '#e8ecf4', low: 'ripped', c3: '#2a2e38', skin: 'blue', face: 'cute', hair: ['mop', '#15161c'], hat: 'ushanka:#2f52d8', add: ['antenna:#17181f', 'starclip:#ffe05a']}, 'नीला लड़का', 'Blue boy', 'नीला लड़का|blue boy'],
  bk_noob: ['block', {top: 'tee', c: '#2f6fd0', c2: '#2f6fd0', low: 'shorts', c3: '#5aa83a', skin: 'yellow', face: 'classic'}, 'नूब', 'Noob', 'नूब|noob'],
  bk_pro: ['block', {top: 'suit', c: '#17181f', c2: '#f4f4f0', tie: '#c8202c', low: 'formal', c3: '#17181f', skin: 'light', face: 'shades', hair: ['spikes', '#2a1c14'], add: ['chain:#ffd23a']}, 'प्रो', 'Pro', 'प्रो|pro player'],
  bk_hacker: ['block', {top: 'hoodie', c: '#17181f', c2: '#4aff8a', logo: 'skull', low: 'jogger', c3: '#22242c', skin: 'grey', face: 'robot', iris: '#4aff8a', hair: ['mop', '#0c0c10']}, 'ब्लॉक हैकर', 'Block hacker', 'ब्लॉक हैकर|block hacker'],
  bk_god: ['block', {top: 'robe', c: '#f4f0e4', c2: '#ffd23a', low: 'formal', c3: '#f4f0e4', skin: 'light', face: 'classic', hair: ['long', '#f4e8b0'], hat: 'halo', add: ['wings:#ffffff']}, 'गॉड', 'God', 'गॉड|god mode'],
  bk_evil: ['block', {top: 'robe', c: '#22121a', c2: '#c8202c', low: 'boots', c3: '#17181f', shoe: '#3a1018', skin: 'red', face: 'dark', hat: 'horns', add: ['batwings:#3a1018']}, 'शैतान', 'Evil one', 'शैतान|evil one'],
  bk_gold: ['block', {top: 'suit', c: '#e0a828', c2: '#fff4c8', tie: '#8a5a10', low: 'formal', c3: '#e0a828', skin: 'yellow', face: 'sleepy', hat: 'crown2:#ffc93a', add: ['chain:#ffe05a']}, 'सोने वाला', 'Golden', 'सोने वाला|golden one'],
  bk_diamond: ['block', {top: 'armor', c: '#5ad0e8', c2: '#ffffff', low: 'armor', c3: '#5ad0e8', skin: 'blue', face: 'fierce', hat: 'crown2:#8af0ff'}, 'हीरे वाला', 'Diamond', 'हीरे वाला|diamond boy'],
  bk_knight: ['block', {top: 'armor', c: '#a8b4c0', c2: '#c8202c', low: 'armor', c3: '#a8b4c0', skin: 'light', face: 'fierce', hat: 'helmet:#8a949e', add: ['cape:#c8202c', 'shoulder:#a8b4c0']}, 'ब्लॉक योद्धा', 'Block knight', 'ब्लॉक योद्धा|block knight'],
  bk_dark: ['block', {top: 'armor', c: '#3a3444', c2: '#a02aff', low: 'armor', c3: '#3a3444', skin: 'black', face: 'dark', hat: 'horns', add: ['cape:#4a1a7a', 'shoulder:#2a2434']}, 'काला योद्धा', 'Dark knight', 'काला योद्धा|dark knight|kala yoddha'],
  bk_samurai: ['block', {top: 'ninja', c: '#8a1a22', c2: '#ffd23a', low: 'boots', c3: '#2a1a1a', shoe: '#17181f', skin: 'tan', face: 'fierce', hair: ['bun', '#17110e'], hat: 'headband:#f4f0e4', add: ['sword:#ffd23a']}, 'ब्लॉक समुराई', 'Block samurai', 'ब्लॉक समुराई|block samurai'],
  bk_ninja: ['block', {top: 'ninja', c: '#1e2028', c2: '#c8202c', low: 'boots', c3: '#1e2028', shoe: '#17181f', skin: 'light', face: 'mask', hat: 'headband:#c8202c', add: ['sword:#c8202c']}, 'ब्लॉक निंजा', 'Block ninja', 'ब्लॉक निंजा|block ninja'],
  bk_ninja2: ['block', {top: 'ninja', c: '#1a3a7a', c2: '#5ad0ff', low: 'boots', c3: '#1a2a5a', shoe: '#17181f', skin: 'light', face: 'mask', hat: 'headband:#5ad0ff', add: ['sword:#5ad0ff']}, 'नीला निंजा', 'Blue ninja', 'नीला निंजा|blue ninja'],
  bk_pirate: ['block', {top: 'vest', c: '#6a2a1a', c2: '#f4f0e4', low: 'boots', c3: '#2a2a34', shoe: '#3a2414', skin: 'tan', face: 'patch', beard: '#2a1a10', hat: 'pirate'}, 'ब्लॉक समुद्री डाकू', 'Block pirate', 'ब्लॉक समुद्री डाकू|block pirate'],
  bk_cowboy: ['block', {top: 'vest', c: '#8a5a2c', c2: '#c8402a', low: 'boots', c3: '#3a4a7a', shoe: '#6a3e1e', skin: 'tan', face: 'fierce', hat: 'cowboy'}, 'ब्लॉक काउबॉय', 'Block cowboy', 'ब्लॉक काउबॉय|block cowboy'],
  bk_police: ['block', {top: 'shirt', c: '#2a4a8a', c2: '#ffd23a', low: 'formal', c3: '#1c2a4a', skin: 'tan', face: 'fierce', hat: 'cap'}, 'ब्लॉक पुलिस', 'Block police', 'ब्लॉक पुलिस|block police'],
  bk_swat: ['block', {top: 'vest', c: '#2a2e34', c2: '#3a4048', low: 'boots', c3: '#2a2e34', shoe: '#17181f', skin: 'light', face: 'mask', hat: 'helmet:#2a2e34', add: ['pack:#2a2e34'], gloves: '#17181f'}, 'कमांडो', 'Commando', 'कमांडो|commando'],
  bk_army: ['block', {top: 'camo', c: '#5a6a3a', c2: '#8a7a4a', low: 'boots', c3: '#4a5a30', shoe: '#2a2418', skin: 'brown', face: 'fierce', hat: 'helmet:#4a5a30', add: ['pack:#4a5a30']}, 'ब्लॉक फ़ौजी', 'Block soldier', 'ब्लॉक फ़ौजी|block soldier'],
  bk_doc: ['block', {top: 'jacket', c: '#f4f6f8', c2: '#5ab0d8', low: 'formal', c3: '#3a5a8a', skin: 'light', face: 'classic', hair: ['short', '#3a2414']}, 'ब्लॉक डॉक्टर', 'Block doctor', 'ब्लॉक डॉक्टर|block doctor'],
  bk_nurse: ['block', {top: 'dress', c: '#f4f6f8', c2: '#e84a5a', low: 'skirt', c3: '#f4f6f8', skin: 'light', face: 'girl', hair: ['bun', '#2a1c14']}, 'ब्लॉक नर्स', 'Block nurse', 'ब्लॉक नर्स|block nurse'],
  bk_fire: ['block', {top: 'jacket', c: '#c8402a', c2: '#ffd23a', low: 'boots', c3: '#3a3028', shoe: '#17181f', skin: 'tan', face: 'fierce', hat: 'helmet:#d8281e', add: ['tank:#ffd23a']}, 'ब्लॉक फ़ायरमैन', 'Block fireman', 'ब्लॉक फ़ायरमैन|block fireman'],
  bk_chef: ['block', {top: 'shirt', c: '#f8f6f0', c2: '#c8202c', low: 'formal', c3: '#3a3e48', skin: 'light', face: 'classic', hat: 'chef'}, 'ब्लॉक शेफ़', 'Block chef', 'ब्लॉक शेफ़|block chef'],
  bk_builder: ['block', {top: 'vest', c: '#f0862a', c2: '#f4f0e4', low: 'boots', c3: '#3a4a6a', shoe: '#8a5a2c', skin: 'brown', face: 'classic', hat: 'helmet:#ffd23a'}, 'ब्लॉक मज़दूर', 'Block builder', 'ब्लॉक मज़दूर|block builder'],
  bk_farmer: ['block', {top: 'overall', c: '#3a5a9a', c2: '#c8402a', low: 'boots', c3: '#3a5a9a', shoe: '#6a4424', skin: 'tan', face: 'classic', hat: 'straw'}, 'ब्लॉक किसान', 'Block farmer', 'ब्लॉक किसान|block farmer'],
  bk_astro: ['block', {top: 'jacket', c: '#e8ecf0', c2: '#c8d0d8', low: 'boots', c3: '#e8ecf0', shoe: '#8a929a', skin: 'light', face: 'classic', hair: ['crop', '#2a1c14'], hat: 'astro:#e0332c', add: ['tank:#e8ecf0']}, 'अंतरिक्ष यात्री', 'Astronaut', 'अंतरिक्ष यात्री|astronaut'],
  bk_alien: ['block', {top: 'long', c: '#3a2a6a', c2: '#7aff9a', logo: 'eye', low: 'jogger', c3: '#2a1a4a', skin: 'green', face: 'bean', hat: 'antenna:#7aff9a'}, 'ब्लॉक एलियन', 'Block alien', 'ब्लॉक एलियन|block alien'],
  bk_robot: ['block', {top: 'armor', c: '#8a94a0', c2: '#4af0ff', low: 'armor', c3: '#8a94a0', skin: 'grey', face: 'robot', iris: '#4af0ff', hat: 'antenna:#4af0ff', add: ['tank:#8a94a0']}, 'ब्लॉक रोबोट', 'Block robot', 'ब्लॉक रोबोट|block robot'],
  bk_cyber: ['block', {top: 'jacket', c: '#1a1c2c', c2: '#ff2a8a', hood: '#2af0ff', low: 'jogger', c3: '#1a1c2c', skin: 'light', face: 'anime', iris: '#ff2a8a', hair: ['spikes', '#2af0ff'], hat: 'visor:#2af0ff'}, 'साइबर लड़का', 'Cyber boy', 'साइबर लड़का|cyber boy'],
  bk_zombie: ['block', {top: 'check', c: '#6a5a4a', c2: '#3a4a3a', low: 'ripped', c3: '#4a4a5a', skin: 'green', face: 'sleepy', hair: ['mop', '#2a3a2a']}, 'ब्लॉक ज़ॉम्बी', 'Block zombie', 'ब्लॉक ज़ॉम्बी|block zombie'],
  bk_skel: ['block', {top: 'bones', c: '#17181f', c2: '#f4f0e4', low: 'bones', c3: '#17181f', skin: 'white', face: 'dark'}, 'हड्डी वाला', 'Skeleton boy', 'हड्डी वाला|skeleton boy|कंकाल'],
  bk_vamp: ['block', {top: 'suit', c: '#1a1a22', c2: '#f4f4f0', tie: '#a01020', low: 'formal', c3: '#1a1a22', skin: 'pale', face: 'sleepy', hair: ['slick', '#0c0c10'], add: ['cape:#8a0a1a']}, 'ब्लॉक वैम्पायर', 'Block vampire', 'ब्लॉक वैम्पायर|block vampire'],
  bk_pumpkin: ['block', {top: 'suit', c: '#2a2a34', c2: '#f0862a', tie: '#5aa83a', low: 'formal', c3: '#2a2a34', skin: 'light', hat: 'pumpkin:#f0862a'}, 'कद्दू वाला', 'Pumpkin head', 'कद्दू वाला|pumpkin head|कद्दू'],
  bk_tv: ['block', {top: 'suit', c: '#3a2a5a', c2: '#f4f4f0', tie: '#4af0ff', low: 'formal', c3: '#2a2040', skin: 'black', hat: 'tvhead:#5ad0ff'}, 'टीवी वाला', 'TV head', 'टीवी वाला|tv head'],
  bk_box: ['block', {top: 'tee', c: '#8a6a4a', c2: '#fff', logo: '?', low: 'jeans', c3: '#3a4a6a', skin: 'light', hat: 'boxhead'}, 'डिब्बे वाला', 'Box head', 'डिब्बे वाला|box head'],
  bk_wizard: ['block', {top: 'robe', c: '#3a2a8a', c2: '#ffd23a', low: 'formal', c3: '#2a1a6a', skin: 'pale', face: 'classic', beard: '#f4f4f8', hat: 'wizard'}, 'ब्लॉक जादूगर', 'Block wizard', 'ब्लॉक जादूगर|block wizard'],
  bk_witch: ['block', {top: 'dress', c: '#2a1a3a', c2: '#8aff5a', low: 'skirt', c3: '#2a1a3a', skin: 'green', face: 'girl', hair: ['long', '#3a1a5a'], hat: 'wizard:#1a1a24'}, 'ब्लॉक चुड़ैल', 'Block witch', 'ब्लॉक चुड़ैल|block witch'],
  bk_fairy: ['block', {top: 'dress', c: '#f08ac8', c2: '#fff4a0', low: 'skirt', c3: '#f08ac8', skin: 'light', face: 'girl', hair: ['wavy', '#ffd86a'], hat: 'halo', add: ['wings:#ffe0f4']}, 'ब्लॉक परी', 'Block fairy', 'ब्लॉक परी|block fairy'],
  bk_angel: ['block', {top: 'long', c: '#ffffff', c2: '#ffd23a', logo: 'heart', low: 'formal', c3: '#ffffff', skin: 'light', face: 'classic', hair: ['swept', '#f4d88a'], hat: 'halo', add: ['wings:#ffffff']}, 'फ़रिश्ता', 'Angel', 'फ़रिश्ता|block angel'],
  bk_hero: ['block', {top: 'hero', c: '#2348c8', c2: '#d8202c', letter: 'L', low: 'boots', c3: '#2348c8', shoe: '#d8202c', skin: 'light', face: 'fierce', hair: ['swept', '#17110e'], add: ['cape:#d8202c']}, 'ब्लॉक सुपरहीरो', 'Block superhero', 'ब्लॉक सुपरहीरो|block superhero'],
  bk_hero2: ['block', {top: 'hero', c: '#1a8a4a', c2: '#17181f', letter: 'G', low: 'boots', c3: '#17181f', shoe: '#1a8a4a', skin: 'tan', face: 'mask', hair: ['crop', '#17110e'], add: ['cape:#17181f']}, 'हरा सुपरहीरो', 'Green superhero', 'हरा सुपरहीरो|green superhero'],
  bk_heroine: ['block', {top: 'hero', c: '#d82a7a', c2: '#4a1a8a', letter: 'S', low: 'boots', c3: '#4a1a8a', shoe: '#d82a7a', skin: 'light', face: 'girl', hair: ['tail', '#ffb83a'], add: ['cape:#4a1a8a']}, 'सुपर लड़की', 'Super girl', 'सुपर लड़की|block super girl'],
  bk_thunder: ['block', {top: 'jacket', c: '#ffd23a', c2: '#17181f', hood: '#17181f', low: 'jogger', c3: '#17181f', skin: 'light', face: 'anime', iris: '#ffb82a', hair: ['spikes', '#ffe05a']}, 'बिजली वाला', 'Thunder boy', 'बिजली वाला|thunder boy'],
  bk_fireb: ['block', {top: 'jacket', c: '#d8321a', c2: '#ffa02a', hood: '#2a1410', low: 'ripped', c3: '#2a1a1a', skin: 'tan', face: 'fierce', hair: ['spikes', '#ff7a1a']}, 'आग वाला', 'Fire man', 'आग वाला|block fire boy'],
  bk_ice: ['block', {top: 'hoodie', c: '#8ad8f4', c2: '#ffffff', logo: 'star', low: 'jogger', c3: '#4a8ac8', skin: 'pale', face: 'anime', iris: '#5ac8ff', hair: ['spikes', '#e8f8ff']}, 'बर्फ़ वाला', 'Ice boy', 'बर्फ़ वाला|ice boy'],
  bk_shadow: ['block', {top: 'hoodie', c: '#1a1a24', c2: '#a05aff', logo: 'eye', low: 'jogger', c3: '#1a1a24', skin: 'black', face: 'dark', hair: ['mop', '#4a2a8a']}, 'परछाई वाला', 'Shadow', 'परछाई वाला|block shadow boy'],
  bk_rich: ['block', {top: 'suit', c: '#4a1a6a', c2: '#ffe8a0', tie: '#ffd23a', low: 'formal', c3: '#4a1a6a', skin: 'light', face: 'shades', hat: 'tophat', add: ['chain:#ffd23a']}, 'ब्लॉक सेठ', 'Block rich man', 'ब्लॉक सेठ|block rich man'],
  bk_poor: ['block', {top: 'check', c: '#8a7a5a', c2: '#6a5a44', low: 'ripped', c3: '#5a5444', shoe: '#6a5a4a', skin: 'tan', face: 'cute', hair: ['mop', '#3a2a1c']}, 'ब्लॉक ग़रीब', 'Block poor boy', 'ब्लॉक ग़रीब|block poor boy'],
  bk_school: ['block', {top: 'shirt', c: '#f4f6f8', c2: '#c8d0e0', low: 'formal', c3: '#2a3a6a', skin: 'tan', face: 'classic', hair: ['short', '#17110e'], add: ['pack:#c8402a']}, 'स्कूल वाला', 'School boy', 'स्कूल वाला|school boy'],
  bk_schoolg: ['block', {top: 'shirt', c: '#f4f6f8', c2: '#e84a6a', low: 'skirt', c3: '#2a3a6a', skin: 'tan', face: 'girl', hair: ['pigtails', '#17110e'], add: ['pack:#e070a0', 'bow:#e84a6a']}, 'स्कूल वाली', 'School girl', 'स्कूल वाली|school girl'],
  bk_teacher: ['block', {top: 'suit', c: '#5a3a5a', c2: '#f4f4f0', low: 'formal', c3: '#3a2a3a', skin: 'light', face: 'girl', hair: ['bun', '#5a3a20']}, 'ब्लॉक टीचर', 'Block teacher', 'ब्लॉक टीचर|block teacher'],
  bk_bully: ['block', {top: 'vest', c: '#1a1a20', c2: '#c8202c', low: 'ripped', c3: '#2a2e38', skin: 'light', face: 'fierce', hair: ['mohawk', '#c8202c'], scar: 1, add: ['chain:#c8d0d8'], size: 1.74}, 'ब्लॉक बदमाश', 'Block bully', 'ब्लॉक बदमाश|block bully'],
  bk_punk: ['block', {top: 'vest', c: '#22222a', c2: '#8a2aff', low: 'ripped', c3: '#22222a', skin: 'pale', face: 'sleepy', hair: ['mohawk', '#5aff5a'], add: ['chain:#c8d0d8']}, 'पंक', 'Punk', 'पंक|punk'],
  bk_gang: ['block', {top: 'suit', c: '#2a2a34', c2: '#17181f', tie: '#c8202c', low: 'formal', c3: '#2a2a34', skin: 'brown', face: 'shades', hat: 'cowboy:#17181f', size: 1.72}, 'गैंग वाला', 'Gangster', 'गैंग वाला|gangster|गैंगस्टर'],
  bk_thief: ['block', {top: 'stripes', c: '#f4f4f0', c2: '#22242c', low: 'jeans', c3: '#22242c', skin: 'light', face: 'mask', hat: 'beanie:#22242c', add: ['pack:#8a7a5a']}, 'ब्लॉक चोर', 'Block thief', 'ब्लॉक चोर|block thief'],
  bk_prison: ['block', {top: 'stripes', c: '#f0862a', c2: '#c8641a', low: 'formal', c3: '#f0862a', skin: 'tan', face: 'fierce', hair: ['crop', '#17110e']}, 'ब्लॉक क़ैदी', 'Block prisoner', 'ब्लॉक क़ैदी|block prisoner'],
  bk_gamer: ['block', {top: 'hoodie', c: '#5a2ac8', c2: '#4af0ff', logo: 'bolt', low: 'jogger', c3: '#22242c', skin: 'light', face: 'cute', hair: ['mop', '#4a2a8a'], hat: 'phones'}, 'ब्लॉक गेमर', 'Block gamer', 'ब्लॉक गेमर|block gamer'],
  bk_gamerg: ['block', {top: 'hoodie', c: '#ff6ab0', c2: '#ffffff', logo: 'heart', low: 'skirt', c3: '#22242c', skin: 'light', face: 'anime', iris: '#ff5aa0', hair: ['pigtails', '#ff8ac8'], hat: 'cat:#ffb0d8'}, 'गेमर लड़की 2', 'Gamer girl 2', 'गेमर लड़की 2|block gamer girl'],
  bk_yt: ['block', {top: 'hoodie', c: '#e8202c', c2: '#ffffff', logo: 'star', low: 'jeans', c3: '#2a3a5a', skin: 'light', face: 'classic', hair: ['quiff', '#a8782a'], hat: 'baseball:#17181f'}, 'ब्लॉक यूट्यूबर', 'Block YouTuber', 'ब्लॉक यूट्यूबर|block youtuber'],
  bk_dj: ['block', {top: 'jacket', c: '#ff2a8a', c2: '#17181f', hood: '#2af0ff', low: 'jogger', c3: '#17181f', skin: 'brown', face: 'shades', hair: ['afro', '#17110e'], hat: 'phones'}, 'ब्लॉक डीजे', 'Block DJ', 'ब्लॉक डीजे|block dj'],
  bk_singer: ['block', {top: 'dress', c: '#c82aff', c2: '#ffe05a', low: 'skirt', c3: '#8a1ac8', skin: 'tan', face: 'girl', hair: ['wavy', '#ff5a2a']}, 'ब्लॉक सिंगर', 'Block singer', 'ब्लॉक सिंगर|block singer'],
  bk_dancer: ['block', {top: 'varsity', c: '#2ab0a0', c2: '#f4f0e4', letter: 'D', low: 'jogger', c3: '#22242c', skin: 'brown', face: 'classic', hair: ['afro', '#2a1a10']}, 'ब्लॉक डांसर', 'Block dancer', 'ब्लॉक डांसर|block dancer'],
  bk_foot: ['block', {top: 'jersey', c: '#d8202c', c2: '#ffffff', num: '10', low: 'shorts', c3: '#ffffff', skin: 'tan', face: 'fierce', hair: ['swept', '#17110e']}, 'ब्लॉक फ़ुटबॉलर', 'Block footballer', 'ब्लॉक फ़ुटबॉलर|block footballer'],
  bk_foot2: ['block', {top: 'jersey', c: '#2a5ae0', c2: '#17181f', num: '7', low: 'shorts', c3: '#17181f', skin: 'light', face: 'classic', hair: ['crop', '#6a4424']}, 'नीला फ़ुटबॉलर', 'Blue footballer', 'नीला फ़ुटबॉलर|blue footballer'],
  bk_cricket: ['block', {top: 'jersey', c: '#1a6ae0', c2: '#f0862a', num: '18', low: 'formal', c3: '#1a6ae0', skin: 'tan', face: 'fierce', hat: 'helmet:#1a3a8a'}, 'ब्लॉक क्रिकेटर', 'Block cricketer', 'ब्लॉक क्रिकेटर|block cricketer'],
  bk_basket: ['block', {top: 'jersey', c: '#f0862a', c2: '#4a1a8a', num: '23', low: 'shorts', c3: '#4a1a8a', skin: 'dark', face: 'classic', hat: 'headband:#ffffff', size: 1.76}, 'बास्केटबॉल वाला', 'Basketballer', 'बास्केटबॉल वाला|basketballer'],
  bk_boxer: ['block', {top: 'bare', c: '#d8202c', low: 'shorts', c3: '#d8202c', skin: 'brown', face: 'fierce', gloves: '#d8202c', hair: ['crop', '#17110e'], add: ['belt:#17181f'], size: 1.72}, 'ब्लॉक बॉक्सर', 'Block boxer', 'ब्लॉक बॉक्सर|block boxer'],
  bk_wrestler: ['block', {top: 'bare', low: 'shorts', c3: '#2a5ae0', skin: 'tan', face: 'mask', c2: '#ffd23a', add: ['belt:#ffd23a'], size: 1.8}, 'ब्लॉक पहलवान', 'Block wrestler', 'ब्लॉक पहलवान|block wrestler'],
  bk_karate: ['block', {top: 'ninja', c: '#f4f4f0', c2: '#17181f', low: 'formal', c3: '#f4f4f0', skin: 'light', face: 'fierce', hair: ['short', '#17110e'], hat: 'headband:#c8202c'}, 'कराटे वाला', 'Karate boy', 'कराटे वाला|karate boy'],
  bk_racer: ['block', {top: 'jacket', c: '#e8202c', c2: '#ffffff', low: 'jogger', c3: '#e8202c', skin: 'light', face: 'shades', hat: 'helmet:#e8202c'}, 'ब्लॉक रेसर', 'Block racer', 'ब्लॉक रेसर|block racer'],
  bk_biker: ['block', {top: 'jacket', c: '#17181f', c2: '#8a8f9a', low: 'boots', c3: '#22242c', shoe: '#17181f', skin: 'light', face: 'shades', beard: '#3a2414', hat: 'headband:#c8202c'}, 'ब्लॉक बाइकर', 'Block biker', 'ब्लॉक बाइकर|block biker'],
  bk_surfer: ['block', {top: 'bare', low: 'shorts', c3: '#2ac8c0', skin: 'tan', face: 'classic', hair: ['long', '#f0d070'], add: ['chain:#f4f0e4']}, 'सर्फ़र', 'Surfer', 'सर्फ़र|surfer'],
  bk_explorer: ['block', {top: 'vest', c: '#a88a5a', c2: '#e8dcc0', low: 'boots', c3: '#8a7a54', shoe: '#6a4424', skin: 'tan', face: 'classic', hat: 'cowboy:#a88a5a', add: ['pack:#8a5a2c']}, 'ब्लॉक खोजी', 'Block explorer', 'ब्लॉक खोजी|block explorer'],
  bk_survivor: ['block', {top: 'check', c: '#a8322a', c2: '#2a1a1a', low: 'ripped', c3: '#4a4a3a', skin: 'tan', face: 'sleepy', hair: ['long', '#4a3020'], beard: '#4a3020', add: ['pack:#5a6a3a']}, 'ब्लॉक सर्वाइवर', 'Block survivor', 'ब्लॉक सर्वाइवर|block survivor|survivalist'],
  bk_caveman: ['block', {top: 'robe', c: '#a86a2a', c2: '#5a3414', low: 'shorts', c3: '#a86a2a', skin: 'tan', face: 'fierce', hair: ['mop', '#3a2414'], beard: '#3a2414'}, 'ब्लॉक गुफ़ा वाला', 'Block caveman', 'ब्लॉक गुफ़ा वाला|block caveman'],
  bk_raja: ['block', {top: 'robe', c: '#a01a2a', c2: '#ffd23a', low: 'boots', c3: '#5a1018', shoe: '#8a5a10', skin: 'light', face: 'classic', beard: '#8a8a94', hat: 'crown2:#ffc93a', add: ['cape:#c8202c']}, 'ब्लॉक राजा', 'Block king', 'ब्लॉक राजा|block king'],
  bk_rani: ['block', {top: 'dress', c: '#8a2ac8', c2: '#ffd23a', low: 'skirt', c3: '#8a2ac8', skin: 'light', face: 'girl', hair: ['wavy', '#5a2a10'], hat: 'crown2:#ffc93a', add: ['cape:#5a1a8a']}, 'ब्लॉक रानी', 'Block queen', 'ब्लॉक रानी|block queen'],
  bk_prince: ['block', {top: 'suit', c: '#2a5ae0', c2: '#ffffff', tie: '#ffd23a', low: 'formal', c3: '#f4f4f0', skin: 'light', face: 'classic', hair: ['swept', '#c89a4a'], hat: 'crown2:#ffe05a'}, 'ब्लॉक राजकुमार', 'Block prince', 'ब्लॉक राजकुमार|block prince'],
  bk_princess: ['block', {top: 'dress', c: '#ff9ad0', c2: '#ffffff', low: 'skirt', c3: '#ff9ad0', skin: 'light', face: 'girl', hair: ['straight', '#ffd86a'], hat: 'crown2:#ffd0e8'}, 'ब्लॉक राजकुमारी', 'Block princess', 'ब्लॉक राजकुमारी|block princess'],
  bk_detective: ['block', {top: 'jacket', c: '#a8844a', c2: '#f4f4f0', low: 'formal', c3: '#5a4a34', skin: 'light', face: 'sleepy', hat: 'cowboy:#8a6a3a'}, 'ब्लॉक जासूस', 'Block detective', 'ब्लॉक जासूस|block detective'],
  bk_agent: ['block', {top: 'suit', c: '#17181f', c2: '#f4f4f0', low: 'formal', c3: '#17181f', skin: 'light', face: 'shades', hair: ['slick', '#17110e']}, 'ब्लॉक एजेंट', 'Block agent', 'ब्लॉक एजेंट|block agent'],
  bk_science: ['block', {top: 'jacket', c: '#f4f6f8', c2: '#4a9a5a', low: 'formal', c3: '#4a4e58', skin: 'pale', face: 'toon', hair: ['spikes', '#e8e8f0']}, 'ब्लॉक वैज्ञानिक', 'Block scientist', 'ब्लॉक वैज्ञानिक|block scientist'],
  bk_santa: ['block', {top: 'jacket', c: '#c8202c', c2: '#c8202c', hood: '#ffffff', low: 'boots', c3: '#c8202c', shoe: '#17181f', skin: 'light', face: 'classic', beard: '#f8f8fc', hat: 'santa', add: ['belt:#17181f']}, 'ब्लॉक सांता', 'Block Santa', 'ब्लॉक सांता|block santa'],
  bk_elf: ['block', {top: 'vest', c: '#2a8a3a', c2: '#e8402a', low: 'jogger', c3: '#e8402a', skin: 'light', face: 'cute', hair: ['short', '#c88a3a'], hat: 'santa:#2a8a3a', add: ['belt:#17181f']}, 'ब्लॉक एल्फ़', 'Block elf', 'ब्लॉक एल्फ़|block elf'],
  bk_bunny: ['block', {top: 'hoodie', c: '#ffd0e0', c2: '#ffffff', logo: 'heart', low: 'skirt', c3: '#f4f0f4', skin: 'light', face: 'cute', hair: ['bob', '#f4e8d0'], hat: 'bunny:#ffffff'}, 'ख़रगोश वाली', 'Bunny girl', 'ख़रगोश वाली|bunny girl'],
  bk_cat: ['block', {top: 'long', c: '#22222a', c2: '#ffb83a', logo: 'smile', low: 'skirt', c3: '#22222a', skin: 'light', face: 'cute', hair: ['straight', '#17110e'], hat: 'cat:#22222a'}, 'बिल्ली वाली', 'Cat girl', 'बिल्ली वाली|cat girl'],
  bk_dragon: ['block', {top: 'armor', c: '#2a8a4a', c2: '#ffd23a', low: 'armor', c3: '#2a8a4a', skin: 'green', face: 'fierce', hat: 'horns', add: ['batwings:#1a6a3a']}, 'ड्रैगन लड़का', 'Dragon boy', 'ड्रैगन लड़का|dragon boy'],
  bk_shark: ['block', {top: 'hoodie', c: '#5a7a9a', c2: '#f4f4f0', logo: 'skull', low: 'jogger', c3: '#3a4a6a', skin: 'blue', face: 'dark', hat: 'fin:#5a7a9a'}, 'शार्क लड़का', 'Shark boy', 'शार्क लड़का|shark boy'],
  bk_clown: ['block', {top: 'stripes', c: '#ff5a8a', c2: '#ffe05a', low: 'jogger', c3: '#3ac0f0', skin: 'white', face: 'toon', hair: ['afro', '#ff4a2a'], hat: 'party'}, 'जोकर', 'Clown', 'जोकर|clown'],
  bk_robin: ['block', {top: 'vest', c: '#3a6a2a', c2: '#8a6a3a', low: 'boots', c3: '#5a4a2a', shoe: '#4a2e18', skin: 'light', face: 'classic', hair: ['long', '#8a5a2a'], hat: 'headband:#3a6a2a'}, 'तीर वाला', 'Bowman', 'तीर वाला|bowman'],
  bk_mummy: ['block', {top: 'stripes', c: '#e8e0c8', c2: '#c8bea0', low: 'formal', c3: '#e0d8c0', skin: 'pale', face: 'dark'}, 'ममी', 'Mummy', 'ममी|mummy monster'],
  bk_slime: ['block', {top: 'bare', low: 'shorts', c3: '#3ac85a', skin: '#6ae87a', face: 'cute', hat: 'antenna:#6ae87a'}, 'स्लाइम', 'Slime boy', 'स्लाइम|slime'],
  bk_lava: ['block', {top: 'armor', c: '#4a2a24', c2: '#ff6a1a', low: 'armor', c3: '#4a2a24', skin: '#ff7a2a', face: 'robot', iris: '#ffe05a', hair: ['spikes', '#ff5a10']}, 'लावा वाला', 'Lava man', 'लावा वाला|lava man'],
  bk_galaxy: ['block', {top: 'hoodie', c: '#2a1a5a', c2: '#ffe68a', logo: 'star', low: 'jogger', c3: '#1a1040', skin: 'purple', face: 'anime', iris: '#ffb0ff', hair: ['spikes', '#8a5aff'], add: ['starclip:#ffe05a']}, 'गैलेक्सी लड़का', 'Galaxy boy', 'गैलेक्सी लड़का|galaxy boy|गैलेक्सी'],
  bk_retro: ['block', {top: 'tee', c: '#d8d8d8', c2: '#c8202c', logo: 'smile', low: 'jeans', c3: '#3a4a7a', skin: 'yellow', face: 'classic', hat: 'propeller:#e8402a'}, 'पुराना खिलाड़ी', 'Retro player', 'पुराना खिलाड़ी|retro player'],
  bk_hoodg: ['block', {top: 'hoodie', c: '#a88ae8', c2: '#ffffff', logo: 'star', low: 'jeans', c3: '#3a4a7a', skin: 'light', face: 'bean', hair: ['straight', '#6a4a2a']}, 'हुडी लड़की', 'Hoodie girl', 'हुडी लड़की|hoodie girl'],
  bk_checkb: ['block', {top: 'check', c: '#c8322a', c2: '#22222a', low: 'jeans', c3: '#2f4a7a', skin: 'light', face: 'bean', hair: ['mop', '#6a4424']}, 'चेक शर्ट वाला', 'Check shirt boy', 'चेक शर्ट वाला|check shirt boy'],
  bk_varsity: ['block', {top: 'varsity', c: '#c8202c', c2: '#f4f0e4', letter: 'R', low: 'jeans', c3: '#2f4a7a', skin: 'tan', face: 'classic', hair: ['swept', '#17110e']}, 'कॉलेज वाला', 'College boy', 'कॉलेज वाला|college boy'],
  bk_varsityg: ['block', {top: 'varsity', c: '#2a5ae0', c2: '#ffe05a', letter: 'M', low: 'skirt', c3: '#f4f4f0', skin: 'brown', face: 'girl', hair: ['afro', '#2a1a10']}, 'कॉलेज वाली', 'College girl', 'कॉलेज वाली|college girl'],
  bk_grandpa: ['block', {top: 'vest', c: '#6a5a44', c2: '#e8dcc0', low: 'formal', c3: '#5a4a3a', skin: 'light', face: 'sleepy', beard: '#e8e8f0', hair: ['short', '#e8e8f0']}, 'ब्लॉक दादाजी', 'Block grandpa', 'ब्लॉक दादाजी|block grandpa'],
  bk_grandma: ['block', {top: 'dress', c: '#8a5aa8', c2: '#f4e8c8', low: 'skirt', c3: '#8a5aa8', skin: 'light', face: 'girl', hair: ['bun', '#e4e2e8']}, 'ब्लॉक दादी', 'Block grandma', 'ब्लॉक दादी|block grandma'],
  bk_mom: ['block', {top: 'dress', c: '#c8486a', c2: '#ffe0c8', low: 'skirt', c3: '#c8486a', skin: 'tan', face: 'girl', hair: ['long', '#2a1812']}, 'ब्लॉक माँ', 'Block mom', 'ब्लॉक माँ|block mom'],
  bk_dad: ['block', {top: 'shirt', c: '#4a7a9a', c2: '#e8e0d0', low: 'formal', c3: '#4a4438', skin: 'tan', face: 'classic', hair: ['short', '#1c1410'], size: 1.74}, 'ब्लॉक पापा', 'Block dad', 'ब्लॉक पापा|block dad'],
  bk_baby: ['block', {top: 'tee', c: '#8ad0f0', c2: '#ffffff', logo: 'smile', low: 'shorts', c3: '#5a9ad0', skin: 'light', face: 'cute', hair: ['crop', '#c89a4a'], size: 1.02}, 'ब्लॉक बच्चा', 'Block baby', 'ब्लॉक बच्चा|block baby'],
  bk_kid: ['block', {top: 'stripes', c: '#ffd23a', c2: '#e8402a', low: 'shorts', c3: '#3a5a9a', skin: 'tan', face: 'cute', hair: ['mop', '#2a1c14'], size: 1.2}, 'ब्लॉक छोटू', 'Block kid', 'ब्लॉक छोटू|block kid'],
  bk_kidg: ['block', {top: 'dress', c: '#ffb83a', c2: '#ffffff', low: 'skirt', c3: '#ffb83a', skin: 'tan', face: 'cute', hair: ['pigtails', '#2a1812'], size: 1.18}, 'ब्लॉक गुड़िया', 'Block little girl', 'ब्लॉक गुड़िया|block little girl'],
  bk_giant: ['block', {top: 'bare', low: 'ripped', c3: '#5a4a3a', skin: '#8a9a6a', face: 'fierce', hair: ['mohawk', '#3a2a1a'], add: ['shoulder:#5a4a3a'], size: 2.7}, 'ब्लॉक दैत्य', 'Block giant', 'ब्लॉक दैत्य|block giant'],
  bk_guard: ['block', {top: 'suit', c: '#22242c', c2: '#f4f4f0', low: 'formal', c3: '#22242c', skin: 'dark', face: 'shades', size: 1.84}, 'ब्लॉक गार्ड', 'Block guard', 'ब्लॉक गार्ड|block guard'],
};
// ---- creatures. mon = round monster in one piece, rig = with its own moves, doll = with joints
const MON = `yeti:यति:yeti|यति|येति|हिममानव dragon:ड्रैगन:- dragon_fly:उड़ता ड्रैगन:- ghost:भूत:ghost|bhoot|bhut|भूत|प्रेत|आत्मा|चुड़ैल|chudail ghost_skull:खोपड़ी भूत:skull ghost demon:शैतान:demon|devil|shaitan|शैतान|दानव demon_flying:उड़ता शैतान:- bluedemon:नीला शैतान:- alien:एलियन:alien|एलियन alien2:एलियन 2:- orc:ऑर्क:orc|ऑर्क orc2:ऑर्क 2:- orc_skull:हड्डी वाला ऑर्क:- green:हरा राक्षस:हरा राक्षस|green monster|राक्षस|दैत्य|दैत्याकार|मॉन्स्टर greenspiky:काँटेदार राक्षस:- pink:गुलाबी राक्षस:- wizard:जादूगर राक्षस:- ninja:निंजा:ninja|निंजा ninja2:निंजा 2:- dino:डायनासोर:dinosaur|dino|डायनासोर|डायनोसोर cat:बिल्ली:- dog:कुत्ता (गोल):- bunny:ख़रगोश:rabbit|bunny|khargosh|खरगोश|ख़रगोश chicken:मुर्गी:- frog:मेंढक:frog|mendak|मेंढक fish:मछली:- fish2:मछली 2:- birb:चिड़िया (गोल):- birb2:चिड़िया 2:- pigeon:कबूतर:pigeon|kabootar|कबूतर pigeon_blob:मोटा कबूतर:- mushroom:मशरूम राक्षस:- mushnub:मशरूम 2:- mushnub_evolved:बड़ा मशरूम:- cactoro:कैक्टस राक्षस:- cactoro2:कैक्टस 2:- monkroose:बंदर राक्षस:- squidle:ऑक्टोपस:octopus|ऑक्टोपस hywirl:हवा का राक्षस:- glub:पानी का राक्षस:- glub_evolved:बड़ा पानी राक्षस:- goleling:पत्थर का राक्षस:golem|पत्थर का राक्षस goleling_evolved:बड़ा पत्थर राक्षस:- armabee:मधुमक्खी राक्षस:bee|मधुमक्खी armabee_evolved:बड़ी मधुमक्खी:- alpaking:अल्पाका:- alpaking_evolved:बड़ा अल्पाका:- tribal:कबीले का राक्षस:- tribal_flying:उड़ता कबीला:- yeti2:यति 2:-`.split(/ (?=[a-z][a-z_0-9]*:)/).map(q => { const [id, hi, re] = q.split(':'); return ['m_' + id, ['mon', id, hi, id.replace(/_/g, ' '), re == '-' ? '' : re]] });
export const CREATURES = {
  wolfs: ['rig', {k: 'rig', f: 'wolfs', h: 1.05, legs: 1}, 'जंगली भेड़िया', 'Wild wolf', 'wild wolf|जंगली भेड़िया'],
  paperguy: ['rig', {k: 'rig', f: 'paper', h: 1.3, turn: 2}, 'काग़ज़ वाला', 'Paper guy', 'paper guy|paperbox|कागज वाला|काग़ज़ वाला|डिब्बा मानव'],
  lion: ['beast', {n: 'lion'}, 'शेर', 'Lion', 'lion|sher|शेर|शेरों|babbar|सिंह'], tiger: ['beast', {n: 'tiger'}, 'बाघ', 'Tiger', 'tiger|bagh|बाघ|टाइगर'], leopard: ['beast', {n: 'leopard'}, 'तेंदुआ', 'Leopard', 'leopard|cheetah|jaguar|तेंदुआ|तेंदुए|चीता|चीते|cheeta'], bear: ['beast', {n: 'bear'}, 'भालू', 'Bear', 'bear|bhalu|bhaalu|भालू|रीछ|grizzly'], polar: ['beast', {n: 'polar'}, 'सफ़ेद भालू', 'Polar bear', 'polar bear|सफ़ेद भालू|बर्फ़ का भालू'], panda: ['beast', {n: 'panda'}, 'पांडा', 'Panda', 'panda|पांडा'], elephant: ['beast', {n: 'elephant'}, 'हाथी', 'Elephant', 'elephant|haathi|hathi|हाथी|हाथियों'], rhino: ['beast', {n: 'rhino'}, 'गैंडा', 'Rhino', 'rhino|rhinoceros|gainda|गैंडा|गैंडे'], hippo: ['beast', {n: 'hippo'}, 'दरियाई घोड़ा', 'Hippo', 'hippo|hippopotamus|दरियाई घोड़ा'], giraffe: ['beast', {n: 'giraffe'}, 'जिराफ़', 'Giraffe', 'giraffe|जिराफ़|जिराफ'], deer: ['beast', {n: 'deer'}, 'हिरण', 'Deer', 'deer|stag|hiran|हिरण|हिरन|बारहसिंगा'], goat: ['beast', {n: 'goat'}, 'बकरी', 'Goat', 'goat|bakri|bakra|बकरी|बकरा|बकरे'], bull: ['beast', {n: 'bull'}, 'साँड / भैंस', 'Bull', 'bull|buffalo|saand|bhains|साँड|सांड|भैंस|बैल|भैंसा'], camel: ['beast', {n: 'camel'}, 'ऊँट', 'Camel', 'camel|oont|unt|ऊँट|ऊंट'], boar: ['beast', {n: 'boar'}, 'जंगली सूअर', 'Wild boar', 'boar|wild boar|जंगली सूअर'], greywolf: ['beast', {n: 'greywolf'}, 'भेड़िया', 'Wolf', 'wolf|wolves|bhediya|भेड़िया|भेड़िए|भेड़ियों|भेड़िये'], hyena: ['beast', {n: 'hyena'}, 'लकड़बग्घा', 'Hyena', 'hyena|लकड़बग्घा|लकड़बग्घे'], croc: ['beast', {n: 'croc'}, 'मगरमच्छ', 'Crocodile', 'crocodile|croc|alligator|magarmach|magarmachh|मगरमच्छ|मगर मच्छ|घड़ियाल'], turtle: ['beast', {n: 'turtle'}, 'कछुआ', 'Turtle', 'turtle|tortoise|kachua|कछुआ|कछुए'], monkey: ['beast', {n: 'monkey'}, 'बंदर', 'Monkey', 'monkey|bandar|बंदर|बंदरों|chimp|chimpanzee|चिंपैंजी'], gorilla: ['beast', {n: 'gorilla'}, 'गोरिल्ला', 'Gorilla', 'gorilla|गोरिल्ला|king kong|किंग कॉन्ग'], kangaroo: ['beast', {n: 'kangaroo'}, 'कंगारू', 'Kangaroo', 'kangaroo|कंगारू'], squirrel: ['beast', {n: 'squirrel'}, 'गिलहरी', 'Squirrel', 'squirrel|gilahri|गिलहरी'], mouse: ['beast', {n: 'mouse'}, 'चूहा', 'Mouse', 'mouse|rat|chuha|चूहा|चूहे'], snake: ['beast', {n: 'snake'}, 'साँप', 'Snake', 'snake|saanp|sanp|naag|साँप|सांप|नाग|नागिन|अजगर|cobra|python|anaconda|एनाकोंडा'], crabb: ['beast', {n: 'crabb'}, 'केकड़ा', 'Crab', 'crab|kekda|केकड़ा|केकड़े'], spider: ['beast', {n: 'spider'}, 'मकड़ी', 'Spider', 'spider|makdi|मकड़ी|scorpion|बिच्छू'], eagle: ['beast', {n: 'eagle'}, 'बाज़', 'Eagle', 'eagle|hawk|falcon|baaz|बाज़|चील|गिद्ध|vulture|गरुड़'], parrot: ['beast', {n: 'parrot'}, 'तोता', 'Parrot', 'parrot|tota|तोता|तोते'], dolphin: ['beast', {n: 'dolphin'}, 'डॉल्फ़िन', 'Dolphin', 'dolphin|डॉल्फ़िन|डॉल्फिन'],
  horse: ['beast', {n: 'horse'}, 'घोड़ा', 'Horse', 'horse|ghoda|ghora|घोड़ा|घोड़े|pony'], donkey: ['beast', {n: 'donkey'}, 'गधा', 'Donkey', 'donkey|gadha|गधा|गधे|mule'], rabbit: ['beast', {n: 'rabbit'}, 'खरगोश', 'Rabbit', 'rabbit|bunny|khargosh|खरगोश'], catb: ['beast', {n: 'catb'}, 'बिल्ली', 'Cat', 'cat|kitten|billi|बिल्ली'],
  puppy: ['rig', {f: 'dog.glb', h: .62, k: 'puppy'}, 'कुत्ता', 'Dog', 'dog|kutta|कुत्ता|कुत्ते|puppy|पपी'],
  bigdragon: ['rig', {k: 'dragon', h: 2.8}, 'बड़ा ड्रैगन', 'Dragon', 'dragon|ड्रैगन|अजगर'],
  horror: ['rig', {k: 'rig', f: 'monster', h: 2.4}, 'राक्षस', 'Monster', 'राक्षस|दैत्य|दैत्याकार|मॉन्स्टर|दानव राजा|monster|rakshas|rakshash|raakshas|horror|डरावना राक्षस|पिशाच|परछाई|साया|shadow'],
  soldier: ['rig', {k: 'soldier', n: 'guy', h: 1.75}, 'फ़ौजी', 'Soldier', 'soldier|army|fauji|फ़ौजी|फौजी|सैनिक|जवान'],
  officer2: ['rig', {k: 'soldier', n: 'officer', h: 1.78}, 'फ़ौजी अफ़सर', 'Army officer', 'army officer|अफ़सर|अफसर|कर्नल|मेजर|major'],
  commando: ['rig', {k: 'soldier', n: 'commando', h: 1.8}, 'कमांडो', 'Commando', 'commando|कमांडो'],
  tactical: ['rig', {k: 'soldier', n: 'tactical', h: 1.8}, 'टैक्टिकल फ़ौजी', 'Tactical soldier', 'tactical'],
  buff: ['rig', {k: 'buff', h: 2.1}, 'पहलवान नूब', 'Buff noob', 'buff|पहलवान|bodybuilder|बॉडीबिल्डर'],
  sahur: ['doll', {n: 'sahur', h: 1.6}, 'साहुर', 'Sahur', 'sahur|साहुर|tung tung'],
  titan: ['titan', {h: 4.6}, 'टाइटन रोबोट', 'Titan robot', 'titan|टाइटन|giant robot|बड़ा रोबोट'],
  robot2: ['robot', {}, 'रोबोट', 'Robot', 'robot|रोबोट'],
  wolf: ['wolf', {}, 'भेड़िया हीरो', 'Wolf hero', 'wolf hero|भेड़िया हीरो'],
  icegiant: ['giant', {}, 'बर्फ़ का दानव', 'Ice giant', 'ice giant|giant|बर्फ़ का दानव|दानव'],
  babydragon: ['cdragon', {baby: 1}, 'बच्चा ड्रैगन', 'Baby dragon', 'baby dragon|बच्चा ड्रैगन|छोटा ड्रैगन'],
  reddragon: ['cdragon', {baby: 0}, 'लाल ड्रैगन', 'Red dragon', 'red dragon|लाल ड्रैगन'],
  wizardb: ['one', {f: 'wizard', h: 1.7}, 'जादूगर', 'Wizard', 'wizard|magician|jadugar|जादूगर'],
  samurai: ['one', {f: 'samurai', h: 1.8}, 'समुराई', 'Samurai', 'samurai|समुराई'],
  sharkb: ['one', {f: 'shark', h: 1.5}, 'शार्क', 'Shark', 'shark|शार्क'],
  pigb: ['one', {f: 'pig', h: .8}, 'सुअर', 'Pig', ''], wooden: ['one', {f: 'wooden', h: 1.7}, 'लकड़ी का पुतला', 'Wooden man', 'wooden man|पुतला|कठपुतली'], carrot: ['one', {f: 'carrot', h: 1.1}, 'गाजर आदमी', 'Carrot man', 'carrot man|गाजर आदमी'],
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['pet' + i, ['pet', i, 'पालतू ' + (i + 1), 'Pet ' + (i + 1), i ? '' : 'pet|पालतू']])), ...Object.fromEntries(MON),
  ...Object.fromEntries(`horse|farm/horse|2.1||घोड़ा|Horse|horse|ghoda|घोड़ा|घोड़े
cow|farm/cow|1.6||गाय|Cow|cow|gaay|gai|गाय
sheep|farm/sheep|.95||भेड़|Sheep|sheep|भेड़|बकरी|goat|bakri
pig|farm/pig|.8||सूअर|Pig|pig|सूअर|सुअर
llama|farm/llama|1.7||लामा|Llama|llama
zebra|farm/zebra|1.8||ज़ेब्रा|Zebra|zebra|ज़ेब्रा
pug|farm/pug|.5||पग|Pug|pug
catt|animals2/cat|.5|f4efe6 e08a3a 2a1a14|बिल्ली|Cat|cat|billi|बिल्ली
dog2|animals2/dog|.75|8a5a34|देसी कुत्ता|Street dog|street dog
wolf2|animals2/wolf|1.05|5a6070|जंगली भेड़िया|Wild wolf|wild wolf
piranha|animals2/piranha|.5|e8b848 3a6a7a ffffff c03a2a|पिरान्हा|Piranha|piranha
bird|animals/bird|.46|3a8ad8 f4e8d0|चिड़िया|Bird|bird|chidiya|चिड़िया|पक्षी|eagle|baaz|बाज़|बाज|चील|तोता|parrot
chick|animals/chick|.3|ffd84a f08a20|चूज़ा|Chick|chick|hen|chicken|चूज़ा|मुर्गी|murgi
fox|animals/red_fox|.75|e0702a fff4e6|लोमड़ी|Fox|fox|lomdi|लोमड़ी
whale|animals/whale|2.4|2a5a9a dfe9f2|व्हेल|Whale|whale|व्हेल
fishh|animals/fish|.4|f08030|मछली|Fish|fish|machhli|मछली
zombie|k_graveyard/character-zombie|1.7||ज़ॉम्बी|Zombie|zombie|ज़ॉम्बी|जॉम्बी|जोम्बी
skeleton|k_graveyard/character-skeleton|1.7||कंकाल|Skeleton|skeleton|kankal|कंकाल
vampire|k_graveyard/character-vampire|1.75||वैम्पायर|Vampire|vampire|वैम्पायर|ड्रैकुला|dracula
ghost2|k_graveyard/character-ghost|1.6||सफ़ेद भूत|White ghost|white ghost|सफ़ेद भूत
keeper|k_graveyard/character-keeper|1.7||क़ब्र का चौकीदार|Grave keeper|keeper`.split('\n').map(q => { const [id, f, h, col, hi, en, ...re] = q.split('|'); return [id, ['rig', {k: 'rig', f: 'packs/' + f, h: +h, col: col ? col.split(' ').map(c => parseInt(c, 16)) : null, turn: {catt: -1, dog2: -1, wolf2: -1, chick: -1, fox: 2}[id], fly: id == 'bird' ? 1 : 0}, hi, en, re.join('|')]] })),
  astro: ['parts', {n: 'k_space/astronautA', h: 1.7}, 'अंतरिक्ष यात्री', 'Astronaut', 'astronaut|अंतरिक्ष यात्री|एस्ट्रोनॉट'], astro2: ['parts', {n: 'k_space/astronautB', h: 1.7}, 'अंतरिक्ष यात्री 2', 'Astronaut 2', ''], alien3: ['parts', {n: 'k_space/alien', h: 1.5}, 'अंतरिक्ष का एलियन', 'Space alien', '']};
// ---- cars whose wheels turn
export const CARS = Object.fromEntries(`sedan:कार:car|gaadi|gadi|गाड़ी|कार|sedan sport:स्पोर्ट्स कार:sports car|स्पोर्ट्स कार|ferrari|फरारी|lamborghini suv:बड़ी गाड़ी:suv|scorpio|thar|थार pickup:पिकअप:pickup compact:छोटी कार:small car coupe:कूपे:coupe hatchback:हैचबैक:hatchback minivan:मिनी वैन:minivan|van|वैन offroad:जीप:jeep|जीप|offroad wagon:वैगन:wagon racer:रेस कार:race car|racing car|रेस कार`.split(/ (?=[a-z]+:)/).map(q => { const [id, hi, re] = q.split(':'); return ['car_' + id, ['car', id, hi, id[0].toUpperCase() + id.slice(1), re]] }));
Object.assign(CARS, {
  v_heli: ['veh', {f: 'huey', h: 2.3, rig: 1, turn: 0, fly: 1, sp: 1, up: 3.2}, 'हेलीकॉप्टर', 'Helicopter', 'helicopter|हेलीकॉप्टर|हेलिकॉप्टर|chopper'],
  v_plane: ['veh', {f: 'cplane', h: 1.9, rig: 1, turn: 0, fly: 1, sp: 6, up: 3.4}, 'पीला हवाई जहाज़', 'Yellow plane', 'aeroplane|airplane|plane|हवाई जहाज़|हवाई जहाज|हवाईजहाज|प्लेन|विमान'],
  v_bus: ['veh', {f: 'bus', h: 2.6, turn: 3}, 'बस', 'Bus', 'city bus|school bus|bus|स्कूल बस|स्कूल की बस|बस स्टैंड पर बस'],
  v_train: ['veh', {f: 'train', h: 3.0, turn: 0}, 'ट्रेन', 'Train', 'train|metro|ट्रेन|रेलगाड़ी|रेलगाड़ी|मेट्रो']});
export const CAST = {...PEOPLE, ...CREATURES, ...CARS};
// ---- places. pro = detailed, old = the first kit, new = light ones made for small phones. moods | words of a story
export const PLACES = Object.fromEntries(`studio:new:स्टूडियो:Studio:day night:studio|स्टूडियो
park:new:पार्क:Park:day evening night:park|garden|bagicha|पार्क|बगीचा|बाग़|बाग|गार्डन
beach:new:समुद्र किनारा:Beach:day evening night:beach|sea|ocean|समुद्र किनारे|समुद्र के किनारे|seaside|samundar|समुद्र|समंदर|बीच
desert:new:रेगिस्तान:Desert:day evening night:desert|registan|रेगिस्तान|रेत
snowy:new:बर्फ़ का मैदान:Snow:day night:snow field|बर्फ़ का मैदान|बर्फीला|बर्फ़ीला|हिमालय|himalaya
space:new:अंतरिक्ष:Space:night:space|antariksh|अंतरिक्ष|चाँद पर|चांद पर|moon
graveyard:new:क़ब्रिस्तान:Graveyard:night evening:graveyard|cemetery|kabristan|कब्रिस्तान|क़ब्रिस्तान|श्मशान
farm:new:खेत:Farm:day evening:farm|field|khet|खेत
townstreet:land:टाउन की गली:Town street:day evening night:town|टाउन|कस्बा|क़स्बा|lane|gali|गली|मोहल्ला|मुहल्ला|alley|पिछली गली|अँधेरी गली|अंधेरी गली
townsquare:land:टाउन का चौक:Town square:day evening night:town square|चौक|fountain|फव्वारा|फ़व्वारा
myhome:land:मेरा घर (बाहर):My home (outside):day evening night:घर के बाहर|outside the house|outside my home|front yard
homehall:deep:हमारे घर का हॉल:Home hall:day evening night:drawing room|घर का हॉल|हॉल
homekitchen:deep:हमारे घर की रसोई:Home kitchen:day evening night:home kitchen|घर की रसोई
kidsroom:deep:बच्चे का नया कमरा:Child's room:day evening night:my room|मेरा कमरा|मेरे कमरे
parentsroom:deep:मम्मी-पापा का कमरा:Parents' room:day evening night:parents room|मम्मी का कमरा|पापा का कमरा
grandmaroom:deep:दादी का कमरा:Grandma's room:day evening night:grandma room|दादी का कमरा|दादा का कमरा|नानी का कमरा
mayorroom:deep:मेयर का कमरा:Mayor's office:day evening night:mayor|मेयर|मुखिया
obbyworld:land:ऑबी टावर (गेम):Obby tower:day evening night:obby tower|ऑबी टावर|टावर
homes:land:घरों वाली गली:Street of homes:day evening night:घरों की गली|neighbourhood
shoprow:land:दुकानों वाली सड़क:Shop street:day evening night:दुकानें|shop street
cityroad:land:चौराहा:Town crossing:day evening night:town crossing|चौराहे
hospitalfront:land:अस्पताल (बाहर):Hospital (outside):day evening night:अस्पताल के बाहर|outside the hospital
policefront:land:थाना (बाहर):Police (outside):day evening night:थाने के बाहर|outside the police
market:land:बाज़ार:Open market:day evening night:बाज़ार|market|bazaar
graveyardx:land:बड़ा क़ब्रिस्तान:Old graveyard:day evening night:old graveyard
flowerfield:land:फूलों का मैदान:Flower field:day evening night:flower field|फूलों के मैदान
meadow:land:हरा मैदान:Meadow:day evening night:meadow|मैदान
riverwild:land:नदी का मोड़:Wild river:day evening night:wild river|नदी के मोड़
riverbank:land:नदी का नया किनारा:River bank:day evening night:river bank|नदी के किनारे|नदी किनारे
riverbridge:land:नदी पर पुल:River bridge:day evening night:river bridge|नदी का पुल|पुल पर
waterfallpool:land:बड़ा झरना:Big waterfall:day evening night:big waterfall|बड़ा झरना
lakeside:land:झील का किनारा:Lake side:day evening night:lakeside|झील के किनारे
seabeach:land:समुद्र का नया किनारा:Sea beach:day evening night:sea beach|sandy beach
forestcamp:land:घना जंगल:Deep forest:day evening night:deep forest|घने जंगल|घना जंगल
mountainpath:land:पहाड़ का रास्ता:Mountain path:day evening night:mountain path|पहाड़ी रास्ता
desertland:land:बड़ा रेगिस्तान:Great desert:day evening night:great desert
snowland:land:बर्फ़ वाला जंगल:Snow forest:day evening night:snow forest|बर्फ़ीला जंगल
farmland:land:फ़ार्म:Farm (barn):day evening night:barn|फ़ार्म
poorhut:land:ग़रीब का घर (बाहर):Poor hut:day evening night:hut|झोपड़ी|झोंपड़ी
playpark:land:बच्चों का पार्क:Play park:day evening night:play park|झूला|झूले
schoolgate:land:स्कूल के बाहर:School gate:day evening night:school gate|स्कूल के बाहर|स्कूल का गेट
hilltop:land:पहाड़ी की चोटी:Hill top:day evening night:hill top|पहाड़ी पर|टीले पर
stadium:pro:स्टेडियम:Stadium:night noon gold:stadium|स्टेडियम
avenue:pro:शहर:City:day night red:city|shahar|shehar|शहर|सिटी|मुंबई|mumbai|दिल्ली|delhi|new york
street:pro:सड़क:Street:day night:street|road|sadak|सड़क|रास्ता|रास्ते|मोड़|footpath|फुटपाथ|bus|बस|ट्रैफिक
bedroom:pro:बेडरूम:Bedroom:day night:bedroom|kamra|room|बेडरूम|कमरा|कमरे|बिस्तर|बेड|bed|कमरे में|room|kamre
kitchen:pro:रसोई:Kitchen:day night:kitchen|rasoi|रसोई|किचन|होटल|restaurant|रेस्टोरेंट|ढाबा
lounge:pro:घर (बैठक):Home:day night:home|house|ghar|घर|बैठक|हॉल|टीवी|dining table
corridor:pro:स्कूल के अंदर:School corridor:day:school|स्कूल|विद्यालय|कॉलेज|college
schoolyard:pro:स्कूल के बाहर:School yard:day:school gate|outside school|स्कूल के बाहर|स्कूल का मैदान
wood:pro:जंगल:Forest:night:forest|jungle|woods|जंगल|वन
stairs:pro:डरावना घर:Haunted house:dread warm:haunted|haveli|हवेली|डरावना घर|भूतिया|भूत बंगला
ward:pro:अस्पताल:Hospital:day:hospital|aspatal|अस्पताल|हॉस्पिटल
news:pro:न्यूज़ रूम:News room:day:news|न्यूज़|समाचार|खबर|ख़बर
kidroom:pro:बच्चे का कमरा:Kid's room:warm dread:kid room|बच्चे का कमरा|बच्चों का कमरा
porch:pro:घर का बरामदा:Porch:evening night:porch|बरामदा|दरवाज़े के बाहर|आँगन|आंगन
flat:pro:छोटा फ़्लैट:Small flat:warm dread:flat|apartment|फ़्लैट|फ्लैट
oldschool:pro:पुराना स्कूल:Old school:night:old school|पुराना स्कूल
klass:old:क्लासरूम:Classroom:day:class|classroom|क्लास|कक्षा|क्लासरूम
office:old:ऑफ़िस:Office:day:office|ऑफ़िस|ऑफिस|दफ़्तर|दफ्तर
cafe:old:कैंटीन:Canteen:day:cafe|canteen|कैंटीन|कैफ़े|कैफे
lab:old:लैब:Lab:day:lab|laboratory|लैब|प्रयोगशाला
expo:old:प्रदर्शनी हॉल:Expo hall:day:expo|exhibition|प्रदर्शनी
hallo:old:महल का हॉल:Palace hall:day:palace|mahal|महल|दरबार
estate:old:बंगला:Mansion:day:mansion|bungalow|bangla|बंगला|कोठी|हवेली के बाहर
skyline:old:ऊँची बिल्डिंगें:Skyline:day:skyline|downtown|ऊँची बिल्डिंग
clouds:old:बादलों पर:Clouds:day:on the clouds|in the clouds|above the clouds|बादलों पर|बादलों में|बादलों के ऊपर|swarg|स्वर्ग
islands:old:हवा में टापू:Sky islands:day:sky island|floating island|हवा में टापू|उड़ते टापू|उड़ता टापू
cargarage:old:कार गैराज:Car garage:day:garage|गैराज|गेराज
pitgarage:old:रेस गैराज:Pit garage:night:pit|रेस गैराज
stadium2:old:रेस ट्रैक:Race track:night:race|track|रेस|ट्रैक|racing
town:old:कार्टून शहर:Toon town:day:toon town|कार्टून शहर
downtown:old:बाज़ार:Downtown:day:market|bazaar|bazar|बाज़ार|बाजार|दुकान|shop|मार्केट|market|शॉप|store|mall
street2:old:मोहल्ला:Old street:day:mohalla
winter:old:बर्फ़ीला गाँव:Winter village:day:winter|christmas|क्रिसमस|बर्फ़ीला गाँव
medieval:old:पुराना राज्य:Kingdom:day:kingdom|castle|kila|राज्य|किला|क़िला|साम्राज्य
arena:old:अखाड़ा:Arena:day:arena|akhada|अखाड़ा|brainrot
camp:old:जंगल कैंप:Camp:night:camp|कैंप|टेंट|तंबू
waiting:old:इंतज़ार कक्ष:Waiting room:day:waiting room
highschool:old:हाई स्कूल:High school:day:high school|हाई स्कूल
ward2:old:अस्पताल 2:Hospital 2:day:ward
jungle:new:घना जंगल:Jungle:day evening night:घना जंगल|घने जंगल|amazon|ghana jungle|rainforest
autumn:new:पतझड़ का जंगल:Autumn forest:day evening:autumn|patjhad|पतझड़
pinewood:new:देवदार का जंगल:Pine forest:day evening night:pine forest|devdar|देवदार
birch:new:हरा जंगल:Green woods:day evening night:hara jungle|हरा जंगल|हरे जंगल|green forest
lake:new:झील:Lake:day evening night:lake|jheel|झील|तालाब|talab|pond
river:new:नदी:River:day evening night:river|nadi|नदी|पुल|bridge
waterfall:new:झरना:Waterfall:day evening night:waterfall|jharna|झरना|झरने
mountain:new:पहाड़:Mountains:day evening night:mountain|mountains|pahad|pahaad|पहाड़|पहाड़ों|पर्वत|hill
volcano:new:ज्वालामुखी:Volcano:night:volcano|jwalamukhi|ज्वालामुखी|lava|लावा
swamp:new:दलदल:Swamp:night:swamp|daldal|दलदल
mushroom:new:जादुई जंगल:Magic forest:night:magic forest|jadui jungle|जादुई जंगल|जादुई दुनिया|परियों का देश|fairyland
flowers:new:फूलों का बाग़:Flower garden:day evening night:garden|bagicha|बगीचा|बगीचे|बाग़|बाग|flower field|फूलों
savanna:new:सूखा मैदान:Savanna:day evening night:savanna|africa|अफ़्रीका|अफ्रीका
oasis:new:रेगिस्तान का तालाब:Oasis:day evening night:oasis|नखलिस्तान
pyramid:new:पिरामिड:Pyramids:day evening night:pyramid|pyramids|egypt|पिरामिड|मिस्र
northpole:new:बर्फ़ का समुद्र:North pole:day night:north pole|arctic|antarctica|अंटार्कटिका|उत्तरी ध्रुव
snowcamp:new:बर्फ़ में कैंप:Snow camp:night day:snow camp|बर्फ़ में कैंप
icecave:new:बर्फ़ की गुफ़ा:Ice cave:night:ice cave|बर्फ़ की गुफ़ा|baraf ki gufa
wheat:new:गेहूँ का खेत:Wheat field:day evening night:wheat field|गेहूँ|gehu
cliff:new:समुद्र किनारे चट्टान:Sea cliff:day evening night:cliff|chattan|चट्टान|खाई
maidan:new:खेल का मैदान:Playing field:day evening night:maidan|मैदान|playing field|field|मैच|match|फुटबॉल मैच|फ़ुटबॉल मैच|ground|प्रैक्टिस|practice|खेल का मैदान
playground:new:झूले वाला पार्क:Playground:day evening night:playground|jhula|झूला|झूले
zoo:new:चिड़ियाघर:Zoo:day evening:zoo|chidiyaghar|चिड़ियाघर
village:new:गाँव:Village:day evening night:village|gaon|gaanv|गाँव|गांव
mela:new:मेला:Fair:day evening night:mela|fair|carnival|मेला|मेले
colony:new:कॉलोनी:Neighbourhood:day evening night:colony|neighbourhood|neighborhood|कॉलोनी|घर के बाहर|घर से बाहर|घर से निकल|घर के सामने|outside the house|outside his house|outside her house|out of the house|ghar ke bahar|ghar se bahar
bigcity:new:बड़ा शहर:Big city:day evening night:big city|bada shahar|बड़ा शहर|बड़े शहर
crossing:new:चौराहा:Crossing:day evening night:crossing|chauraha|चौराहा|चौराहे|traffic|ट्रैफ़िक
roof:new:छत:Rooftop:day evening night:roof|rooftop|terrace|chhat|chat par|छत
highway:new:हाईवे:Highway:day evening night:highway|हाईवे
site:new:बनती हुई बिल्डिंग:Building site:day evening night:construction|building site|construction site
parking:new:पार्किंग:Parking:day evening night:parking|पार्किंग
busstop:new:बस स्टॉप:Bus stop:day evening night:bus stop|bus stand|बस स्टॉप|बस स्टैंड|बस अड्डा
oldtown:new:पुरानी गली:Rough street:night evening:slum|basti|बस्ती|झुग्गी
harbour:new:बंदरगाह:Harbour:day evening night:harbour|harbor|port|bandargah|बंदरगाह
pirateisle:new:खज़ाने वाला टापू:Treasure island:day evening night:treasure island|pirate island|खज़ाने का टापू|pirate|समुद्री डाकू
shipdeck:new:जहाज़ पर:On a ship:day evening night:ship|jahaz|जहाज़|जहाज
undersea:new:समुद्र के अंदर:Under the sea:day:underwater|under the sea|समुद्र के अंदर|पानी के अंदर|पानी के नीचे
castleyard:new:किले का आँगन:Castle yard:day evening night:castle yard|fort|kile|किले
battle:new:युद्ध का मैदान:Battlefield:evening night:battlefield|war|yuddh|jung|युद्ध|जंग|युद्ध का मैदान
kingdom2:new:राजा का शहर:Royal town:day evening night:royal town|राजा का शहर|राजधानी
spacebase:new:चाँद का अड्डा:Moon base:night:moon base|space station|स्पेस स्टेशन|अंतरिक्ष स्टेशन
mars:new:मंगल ग्रह:Mars:day:mars|mangal|मंगल|मंगल ग्रह
alienplanet:new:एलियन का ग्रह:Alien planet:night:alien planet|planet|grah|ग्रह|दूसरी दुनिया
meteor:new:उल्कापिंड:Asteroid:night:asteroid
obby:new:ओबी (रंगीन सीढ़ियाँ):Obby:day:obby|roblox|रोब्लॉक्स|game world|गेम की दुनिया|गेम के अंदर
lavaobby:new:लावा ओबी:Lava obby:night:lava obby|floor is lava
rainbow:new:इंद्रधनुष रास्ता:Rainbow road:night:rainbow|indradhanush|इंद्रधनुष
candyland:new:चॉकलेट की दुनिया:Candy land:day:candy land|candyland|chocolate world|मिठाई की दुनिया|चॉकलेट की दुनिया
foodland:new:खाने की दुनिया:Food land:day:food land|खाने की दुनिया
neoncity:new:भविष्य का शहर:Future city:night:future|future city|cyberpunk|bhavishya|भविष्य
boardland:new:शतरंज की दुनिया:Chess land:day:chess|shatranj|शतरंज
throne:room:राजा का दरबार:Throne room:day night:throne|darbar|राजा का दरबार|सिंहासन|राजमहल
dungeon:room:तहखाना:Dungeon:night:dungeon|basement|tahkhana|तहखाना|तहख़ाना|तहखाने
jail:room:जेल:Jail:day night:jail|prison|जेल|क़ैद|कैद|हवालात|lockup
treasury:room:खज़ाने का कमरा:Treasure room:night:treasure room|खज़ाने का कमरा|खजाने का कमरा
wizard:room:जादूगर का कमरा:Wizard's room:night evening:wizard room|जादूगर का कमरा|जादूगर का घर
library:room:लाइब्रेरी:Library:day evening night:library|लाइब्रेरी|पुस्तकालय
grocery:room:किराने की दुकान:Grocery shop:day evening night:grocery|supermarket|mall|मॉल|किराना|किराने की दुकान
bakery:room:केक की दुकान:Bakery:day evening night:bakery|cake shop|बेकरी|केक की दुकान
pizzeria:room:पिज़्ज़ा की दुकान:Pizza shop:day evening night:pizza shop|pizzeria|पिज़्ज़ा की दुकान
bathroom:room:बाथरूम:Bathroom:day evening night:bathroom|toilet|washroom|बाथरूम|टॉयलेट
store:room:स्टोर रूम:Store room:day night:store room|godown|गोदाम|स्टोर रूम|warehouse
mansionroom:room:अमीर का घर:Rich house:day evening night:rich house|अमीर का घर|अमीर घर
poorhouse:room:ग़रीब का घर:Poor house:day evening night:poor house|jhopdi|झोपड़ी|ग़रीब का घर|गरीब का घर
dining:room:खाने का कमरा:Dining room:day evening night:dining|dining room|खाने का कमरा|खाने की मेज़
gaming:room:गेमिंग रूम:Gaming room:night:gaming|gaming room|गेमिंग
disco:room:डिस्को:Disco:night:disco|club|डिस्को|party|पार्टी
cinema:room:सिनेमा हॉल:Cinema:night:cinema|movie hall|theatre|theater|सिनेमा|सिनेमाघर
police:room:पुलिस स्टेशन:Police station:day evening night:police station|thana|थाना|थाने|पुलिस स्टेशन
vault:room:बैंक की तिजोरी:Bank vault:day night:bank|vault|tijori|बैंक|तिजोरी
toyroom:room:खिलौनों का कमरा:Toy room:day evening night:toy room|toy shop|खिलौने|खिलौनों
museum:room:म्यूज़ियम:Museum:day evening night:museum|म्यूज़ियम|म्यूजियम|संग्रहालय
metro:room:मेट्रो स्टेशन:Metro station:night:metro|मेट्रो|metro station|मेट्रो स्टेशन
sewer:room:गटर की सुरंग:Sewer:night:sewer|tunnel|gutter|सुरंग|गटर
robotlab:room:रोबोट लैब:Robot lab:day night:robot lab|science lab|रोबोट लैब
shiproom:room:यान के अंदर:Inside a spaceship:night:spaceship|space ship|अंतरिक्ष यान|यान
attic:room:अटारी:Attic:evening night:attic|अटारी
hut:room:लकड़ी का घर:Wooden cabin:day evening night:cabin|hut|kutiya|कुटिया|लकड़ी का घर
jungleriver:new:जंगल की नदी:Jungle river:day evening night:जंगल की नदी|जंगल में नदी|jungle river|amazon|अमेज़न|नदी किनारे जंगल
rapids:new:तेज़ बहाव वाली नदी:Rapids:day evening night:तेज़ बहाव|तेज़ नदी|बाढ़|flood|rapids|baadh|उफनती नदी|तेज़ धारा|white water
raftriver:new:नदी में बेड़े पर:On a raft:day evening night:rafting|नदी में बेड़े|बेड़े पर बैठ
seariver:new:समुद्र में बेड़े पर:Raft at sea:day evening night:बीच समुद्र|समुद्र के बीच|समुद्र में बेड़ा|raft at sea|lost at sea|middle of the ocean|middle of the sea|open sea|खुला समुद्र
boatsea:new:समुद्र में नाव:Boat at sea:day evening night:समुद्र में नाव|समंदर में नाव|boat at sea|rowing boat|naiya|नाविक|नाव में बैठ|नाव पर बैठ
ropebridge:new:रस्सी का पुल:Rope bridge:day evening night:रस्सी का पुल|झूलता पुल|टूटा पुल|rope bridge|hanging bridge|लटकता पुल|canyon|खाई|रस्सी के पुल|झूलते पुल|रस्सी वाला पुल|rassi ka pul
rivercamp:new:नदी किनारे कैंप:River camp:day evening night:नदी किनारे कैंप|नदी के पास टेंट|river camp|camp by the river
dam:new:बाँध:Dam:day evening night:बाँध|डैम|dam
bridgeover:new:नदी का पुल:Big bridge:day evening night:पुल|पुल पर|bridge|pul
cave:new:गुफ़ा:Cave:night:गुफ़ा|गुफा|cave|gufa|गुफ़ाएँ
crystalcave:new:जादुई गुफ़ा:Crystal cave:night:जादुई गुफ़ा|क्रिस्टल|crystal cave|crystal|हीरे की गुफ़ा
cavelake:new:गुफ़ा की झील:Cave lake:night:गुफ़ा की झील|cave lake|underground lake|भूमिगत झील
island:new:सुनसान टापू:Desert island:day evening night:टापू|द्वीप|सुनसान टापू|island|tapu|desert island|deserted island
shelter:new:जंगल की झोपड़ी:Jungle shelter:day evening night:झोपड़ी जंगल|आश्रय|shelter|सर्वाइवल|survival|survive|जंगल में झोपड़ी|ठिकाना
treehouse:new:पेड़ वाला घर:Tree house:day evening night:पेड़ वाला घर|पेड़ पर घर|treehouse|tree house
planecrash:new:गिरा हुआ जहाज़:Plane crash:day evening night:प्लेन क्रैश|विमान दुर्घटना|हवाई जहाज़ गिर|plane crash|crash site|crashed plane|टूटा जहाज़|जहाज़ क्रैश
firewood:new:जलता जंगल:Burning forest:night:जलता जंगल|जंगल में आग|forest fire|burning forest|wildfire
quicksand:new:दलदली रेत:Quicksand:day evening:दलदली रेत|quicksand|रेत का दलदल
cliffedge:new:खाई का किनारा:Cliff edge:day evening night:चट्टान के किनारे|खाई के किनारे|cliff edge|edge of the cliff|cliff
mountaintop:new:पहाड़ की चोटी:Mountain top:day evening night:चोटी|पहाड़ की चोटी|mountain top|summit|everest|एवरेस्ट|peak
blizzard:new:बर्फ़ीला तूफ़ान:Snowstorm:day night:बर्फ़ीला तूफ़ान|बर्फ़ का तूफ़ान|blizzard|snowstorm|snow storm|बर्फ़ीला जंगल|snowy forest
wreckbeach:new:टूटे जहाज़ वाला किनारा:Shipwreck beach:day evening night:टूटा जहाज़ किनारे|shipwreck|जहाज़ डूब|जहाज़ का मलबा|ship wreck
ruins:new:पुराना मंदिर / खंडहर:Ancient ruins:day evening night:खंडहर|प्राचीन|पुराना मंदिर|मंदिर|temple|ruins|mandir|ancient
wolfwood:new:भेड़ियों का जंगल:Wolf forest:night evening:भेड़ियों का जंगल|भेड़िए का जंगल|wolf forest|बर्फ़ीली रात
chai:new:चाय की दुकान:Tea stall:day evening night:चाय की दुकान|चाय की टपरी|टपरी|ढाबा|chai ki dukan|tapri|tea stall|dhaba|tea shop
mandi:new:सब्ज़ी मंडी:Vegetable market:day evening:मंडी|सब्ज़ी मंडी|सब्ज़ी|mandi|vegetable market|sabzi
station:new:रेलवे स्टेशन:Railway station:day evening night:रेलवे स्टेशन|स्टेशन|प्लेटफ़ॉर्म|railway station|train station|station|platform|ट्रेन|train|railway
traininside:room:ट्रेन के अंदर:Inside a train:day evening night:ट्रेन में|ट्रेन के अंदर|inside the train|on the train|in the train|train mein
airport:new:एयरपोर्ट:Airport:day evening night:एयरपोर्ट|हवाई अड्डा|airport
planeinside:room:हवाई जहाज़ के अंदर:Inside a plane:day evening night:हवाई जहाज़ में|प्लेन में|जहाज़ के अंदर|flight|in the plane|on the plane|inside the plane
petrol:new:पेट्रोल पंप:Petrol pump:day evening night:पेट्रोल पंप|petrol pump|gas station|petrol
court:room:अदालत:Court:day evening night:अदालत|कोर्ट|कचहरी|court|courtroom|adalat
gym:room:जिम:Gym:day evening night:जिम में|जिम|in the gym|gym mein|the gym
pool:new:स्विमिंग पूल:Swimming pool:day evening night:स्विमिंग पूल|swimming pool|पूल में|the pool
wedding:new:शादी का मंडप:Wedding:night evening:शादी में|मंडप|बारात|शादी का|wedding|shaadi mein|baraat
diwali:new:दिवाली की गली:Diwali street:night evening:दिवाली|दीवाली|diwali|deepawali
holi:new:होली:Holi:day evening:होली|holi
cricket:new:क्रिकेट मैदान:Cricket ground:day evening night:क्रिकेट|cricket|पिच|pitch|विकेट|wicket
kabaddi:new:कबड्डी मैदान:Kabaddi field:day evening:कबड्डी|kabaddi|कुश्ती|अखाड़े
well:new:गाँव का कुआँ:Village well:day evening night:कुआँ|कुएँ|कुंआ|kuan|kuen|the well|a well
farmhouse:new:फ़ार्म हाउस:Farm house:day evening night:फ़ार्म हाउस|farmhouse|farm house|ट्रैक्टर|tractor|अस्तबल|stable
hospitalout:new:अस्पताल के बाहर:Outside a hospital:day evening night:अस्पताल के बाहर|outside the hospital|एम्बुलेंस|ambulance
jailyard:new:जेल का मैदान:Prison yard:day evening night:जेल का मैदान|जेल के बाहर|prison yard|outside the prison
warehouse:room:गोदाम:Warehouse:day night:गोदाम|warehouse|godown
factory:new:बंद फ़ैक्ट्री:Old factory:evening night:फ़ैक्ट्री|फैक्ट्री|कारखाना|factory
western:new:काउबॉय शहर:Western town:day evening:काउबॉय|cowboy|wild west|western
ninjavillage:new:निंजा गाँव:Ninja village:evening night day:निंजा गाँव|जापान|japan|ninja village|समुराई|samurai
timemachine:room:टाइम मशीन लैब:Time machine:night:टाइम मशीन|time machine|portal|पोर्टल
roadcity:new:सड़कों वाला शहर:Road city:day evening night:road city|city road|शहर की सड़क|चौड़ी सड़क|highway|हाईवे|बस आती|बस में|बस स्टैंड
skycity:new:हवा में महल:Castle in the air:day evening night:castle in the air|floating castle|floating island|उड़ता महल|हवा में महल|तैरता टापू|हवा में तैरता
metrost:new:मेट्रो स्टेशन:Metro platform:day night:metro|metro station|मेट्रो|मेट्रो स्टेशन|ट्रेन आती
airfield:new:हवाई अड्डा:Airfield:day evening night:airport|airfield|हवाई अड्डा|हवाई अड्डे|एयरपोर्ट|runway|helipad
skykingdom:new:आसमान का महल:Sky kingdom:day evening:आसमान का महल|स्वर्ग|heaven|sky kingdom|swarg|परियों का देश
sunkencity:new:डूबा हुआ शहर:Sunken city:day:डूबा हुआ शहर|sunken city|atlantis|डूबा शहर
ghosttown:new:सुनसान शहर:Ghost town:night evening:सुनसान शहर|भूतिया शहर|ghost town|भूतिया गाँव|वीरान
basement:room:बेसमेंट:Basement:night:बेसमेंट|basement|तहख़ाने
studioset:room:टीवी स्टूडियो:TV studio:day night:टीवी स्टूडियो|शूटिंग|tv studio|film set|studio|स्टूडियो`.split('\n').map(q => { const [id, src, hi, en, m, re] = q.split(':'); return [id, {src, hi, en, moods: m.split(' '), re}] }));
export const MOODS = {day: ['दिन', 'Day'], noon: ['दोपहर', 'Noon'], evening: ['शाम', 'Evening'], night: ['रात', 'Night'], gold: ['सूर्यास्त', 'Sunset'], dread: ['डरावनी रात', 'Scary night'], warm: ['गर्म रोशनी', 'Warm light'], open: ['दरवाज़ा खुला', 'Door open'], closed: ['दरवाज़ा बंद', 'Door closed'], dark: ['अँधेरा मंच', 'Dark stage'], stars: ['सितारे', 'Stars'], red: ['लाल रात', 'Red night']};
// ---- actions by group, Hindi names
export const ACT_HI = {chop: 'लकड़ी काटना', mine: 'पत्थर तोड़ना', dig: 'ज़मीन खोदना', fishing: 'मछली पकड़ना', row: 'चप्पू चलाना (बैठकर)', paddle: 'चप्पू चलाना (खड़े)', makefire: 'आग जलाना', warm: 'आग तापना', hammer: 'हथौड़ा चलाना', saw: 'आरी चलाना', tie: 'रस्सी बाँधना', ropepull: 'रस्सी खींचना', scoop: 'नदी से पानी पीना', signal: 'मदद के लिए हाथ हिलाना', drown: 'डूबना', floatback: 'पानी पर लेटना', hang: 'लटकना', balance: 'संतुलन बनाना', exhausted: 'हाँफना', collapse: 'थककर गिरना', hide: 'छिपकर बैठना', lookmap: 'नक्शा देखना', sweat: 'पसीना पोंछना', stir: 'खाना बनाना', brush: 'दाँत साफ़ करना', comb: 'बाल बनाना', washface: 'मुँह धोना', reading: 'किताब पढ़ना', board: 'बोर्ड पर लिखना', raisehand: 'हाथ खड़ा करना', present: 'माइक पर बोलना', countmoney: 'पैसे गिनना', scratch: 'सिर खुजाना', cough: 'खाँसना', bellyache: 'पेट दर्द', headache: 'सिर दर्द', vomit: 'उल्टी', sitcry: 'बैठकर रोना', sitclap: 'बैठकर ताली', lounge: 'आराम से लेटना', paint: 'पेंट करना', photo: 'फ़ोटो खींचना', gaming: 'गेम खेलना', ride: 'साइकिल चलाना', motor: 'बाइक चलाना', horseride: 'घुड़सवारी', swingride: 'झूला झूलना', batting: 'बैटिंग', bowling: 'बॉलिंग', dribble: 'बास्केटबॉल टप्पा', hoop: 'बास्केट में डालना', skip: 'रस्सी कूदना', lift: 'वज़न उठाना', combo: 'मुक्के पर मुक्का', karate: 'कराटे', skate: 'स्केटिंग', aim: 'निशाना लगाना', shoot: 'गोली चलाना', flykick: 'उड़ती लात', shieldup: 'ढाल से बचना', energy: 'पावर का गोला फेंकना', evillaugh: 'शैतानी हँसी', pointlaugh: 'उँगली दिखाकर हँसना', heropose: 'हीरो पोज़', defeat: 'हारकर बैठना', brace: 'झटका सँभालना', float2: 'हवा में तैरना (खड़े)', naagin: 'नागिन डांस', thumka: 'ठुमका', shuffle: 'शफ़ल डांस', disco: 'डिस्को', breakdance: 'ब्रेकडांस', robotdance: 'रोबोट डांस 2', waveDance: 'लहर डांस', flossy: 'हाथ-कमर डांस', backflip: 'बैकफ़्लिप', cartwheel: 'कलाबाज़ी', spin: 'गोल घूमना', spinkick: 'घूमकर लात', slapact: 'थप्पड़ मारना', highfive: 'हाई फ़ाइव', handshake: 'हाथ मिलाना', namaste: 'नमस्ते', surrender: 'हाथ ऊपर', hideface: 'मुँह छिपाना', cower: 'दुबकना', shush: 'चुप कराना', lookfar: 'दूर देखना', lookaround: 'इधर-उधर देखना', watch: 'घड़ी देखना', selfie: 'सेल्फ़ी', yawn: 'जम्हाई', stretch: 'अंगड़ाई', sneeze: 'छींकना', flex: 'डोले दिखाना', squat: 'उठक-बैठक', jacks: 'जंपिंग जैक', pushup: 'पुश-अप', zombiewalk: 'ज़ॉम्बी चाल', meditate: 'ध्यान लगाना', guitar: 'गिटार बजाना', drums: 'ढोल बजाना', dj: 'डीजे', archery: 'तीर चलाना', bhangra: 'भांगड़ा', garba: 'गरबा', hiphop: 'हिप-हॉप', ballet: 'बैले', dab: 'डैब', partyjump: 'पार्टी जंप', idle: 'खड़ा रहना', proudstand: 'कमर पर हाथ', armscrossed: 'हाथ बाँधना', listen: 'सुनना', talk: 'बात करना', explain: 'समझाना', argue: 'बहस', whisper: 'कान में कहना', nod: 'हाँ कहना', no: 'ना कहना', shrug: 'पता नहीं', wave: 'हाथ हिलाना', bigwave: 'दोनों हाथ हिलाना', point: 'इशारा', callover: 'बुलाना', clap: 'ताली', cheer: 'जश्न', think: 'सोचना', facepalm: 'माथा पकड़ना', salute: 'सलामी', bow: 'झुकना', phone: 'फ़ोन पर', text: 'मैसेज लिखना', laugh: 'हँसना', giggle: 'खिलखिलाना', cry: 'रोना', sob: 'घुटनों पर रोना', sad: 'उदास', sigh: 'आह भरना', angry: 'ग़ुस्सा', stomp: 'पैर पटकना', scared: 'डरना', shock: 'चौंकना', shiver: 'काँपना', love: 'प्यार', hug: 'गले लगाना', sleepy: 'नींद आना', dizzy: 'चक्कर', sit: 'बैठना', sitdown: 'बैठ जाना', sitfloor: 'ज़मीन पर बैठना', kneel: 'घुटनों पर', oneknee: 'एक घुटने पर', sleep: 'सोना', pickup: 'उठाना', carry: 'लेकर खड़ा', push: 'धक्का देना', pull: 'खींचना', knock: 'दरवाज़ा खटखटाना', opendoor: 'दरवाज़ा खोलना', type: 'टाइप करना', drive: 'गाड़ी चलाना', eat: 'खाना', drink: 'पीना', write: 'लिखना', sweep: 'झाड़ू', jump: 'कूदना', hop: 'उछलना', dodge: 'बचना', fly: 'उड़ना', hover: 'हवा में रुकना', herolanding: 'हीरो लैंडिंग', climb: 'चढ़ना', crawl: 'रेंगना', swim: 'तैरना', guard: 'लड़ने को तैयार', punch: 'मुक्का', uppercut: 'अपरकट', kickhit: 'लात', block: 'रोकना', hit: 'चोट लगना', knockout: 'गिर जाना', getup: 'उठ खड़ा होना', sword: 'तलवार चलाना', cast: 'जादू', powerup: 'पावर अप', throw: 'फेंकना', catch: 'पकड़ना', kickball: 'फ़ुटबॉल शॉट', header: 'हेडर', bicycle: 'बाइसिकल किक', slide: 'स्लाइड', dive: 'गोलकीपर डाइव', armswide: 'बाँहें फैलाना', kneeslide: 'घुटनों पर जश्न', fistpump: 'मुट्ठी', dance: 'नाच', floss: 'फ़्लॉस', twist: 'ट्विस्ट', robot: 'रोबोट नाच', headbang: 'सिर हिलाना', moonwalk: 'मूनवॉक',
  hop2: 'उछलते रहना', float: 'हवा में तैरना', spin: 'घूमना', shake: 'काँपना', attack: 'हमला', roar: 'दहाड़ना', bounce: 'उछलना', swing: 'झूलना', pop: 'अचानक आना', explode: 'फट जाना', walk: 'चलना', run: 'दौड़ना', sleep2: 'सोना', grow: 'बड़ा होना'};
export const ACT_GROUPS = [['बात', 'Talk', 'raisehand present pointlaugh signal reading photo lookmap idle talk explain listen argue whisper nod no shrug wave bigwave point callover clap cheer think facepalm salute bow phone text proudstand armscrossed namaste handshake highfive shush selfie watch lookfar lookaround'], ['भाव', 'Feelings', 'sweat exhausted collapse scratch cough bellyache headache vomit sitcry sitclap evillaugh defeat brace laugh giggle cry sob sad sigh angry stomp scared shock shiver love hug sleepy dizzy hideface cower surrender yawn stretch sneeze flex'], ['काम', 'Work', 'stir brush comb washface board countmoney paint gaming ride motor horseride swingride lounge sit sitdown sitfloor kneel oneknee sleep pickup carry push pull knock opendoor type drive eat drink write sweep guitar drums dj meditate'], ['कूद-फाँद', 'Moves', 'hang balance float2 drown floatback skip lift hide jump hop dodge fly hover herolanding climb crawl swim spin backflip cartwheel squat jacks pushup zombiewalk'], ['लड़ाई', 'Fight', 'combo karate flykick aim shoot shieldup energy heropose guard punch uppercut kickhit block hit knockout getup sword cast powerup slapact spinkick archery'], ['खेल', 'Sport', 'batting bowling dribble hoop skate kickball header bicycle slide dive throw catch armswide kneeslide fistpump'], ['नाच', 'Dance', 'naagin thumka shuffle disco breakdance robotdance waveDance flossy dance floss twist robot headbang moonwalk bhangra garba hiphop ballet dab partyjump'], ['सर्वाइवल', 'Survival', 'chop mine dig fishing row paddle makefire warm hammer saw tie ropepull scoop climb crawl swim']].map(([a, b, c]) => [a, b, c.split(' ')]);
export const GAIT_HI = {auto: 'अपने आप', walk: 'चलना', stroll: 'टहलना', proud: 'अकड़कर', sad: 'उदास चाल', sneak: 'छिपकर', march: 'परेड', limp: 'लँगड़ाकर', jog: 'जॉगिंग', run: 'दौड़ना', sprint: 'तेज़ दौड़', scared: 'डरकर भागना'};
export const FACE_HI = {'': ['अपने आप', 'Auto'], happy: ['ख़ुश', 'Happy'], joy: ['बहुत ख़ुश', 'Joy'], laugh: ['हँसी', 'Laugh'], smug: ['घमंड', 'Smug'], neutral: ['सादा', 'Neutral'], sad: ['उदास', 'Sad'], cry: ['रोना', 'Cry'], worried: ['चिंता', 'Worried'], shock: ['चौंकना', 'Shock'], angry: ['ग़ुस्सा', 'Angry'], tender: ['प्यार', 'Tender']};
// what bodies without fifteen joints can do
export const SIMPLE = {game: 'idle talk wave cheer dance jump sit laugh cry scared angry punch hit knockout fly float spin'.split(' '), me: 'idle talk wave cheer dance jump sit laugh cry scared angry punch hit knockout fly float spin'.split(' '), mon: 'idle hop2 float attack roar dance shake spin sad sleep2 knockout grow'.split(' '), pet: 'idle hop2 float attack dance shake spin sleep2'.split(' '), one: 'idle hop2 float attack talk dance shake spin knockout'.split(' '), parts: 'idle walk wave talk dance cheer float spin knockout'.split(' '), prop: 'idle bounce float spin shake swing pop explode grow'.split(' '), car: 'idle shake spin explode pop'.split(' '), titan: 'idle float attack talk shake'.split(' '), robot: 'idle talk wave float spin'.split(' '), beast: 'idle roar attack talk dance sit eat wave cheer scared laugh no jump sleep2 knockout spin'.split(' '), wolf: 'idle run roar'.split(' '), giant: 'idle attack roar'.split(' '), cdragon: 'idle float roar'.split(' '), doll: 'idle walk wave talk dance attack'.split(' '), rig: null, glb: null};
export const FX = {aura: ['पावर की चमक', 'Power aura'], redaura: ['लाल पावर', 'Red power'], goldaura: ['सुनहरी पावर', 'Gold power'], blast: ['धमाका', 'Blast'], redblast: ['आग का धमाका', 'Fire blast'], lightning: ['बिजली', 'Lightning'], eyes: ['चमकती आँखें', 'Glowing eyes'], tears: ['आँसू', 'Tears'], fire: ['आग', 'Fire'], smoke: ['धुआँ', 'Smoke'], hearts: ['दिल', 'Hearts'], stars: ['सितारे', 'Stars'], confetti: ['रंगीन काग़ज़', 'Confetti'], sparkle: ['जादुई चमक', 'Sparkle'], speed: ['तेज़ी की लकीरें', 'Speed lines'], shake: ['कैमरा हिले', 'Camera shake'], flash: ['सफ़ेद चमक', 'Flash'], dark: ['अँधेरा', 'Blackout'], motes: ['उड़ती धूल', 'Dust in light'], ...NEWFX};
export const SOUNDS = {}; // filled by sound.js

// order of the small pictures; a file for friends holds only a part of everything: HAVE says which
export const ORDER = Object.keys(CAST); export const KINDS = Object.fromEntries(ORDER.map(k => [k, CAST[k][0]])); if (globalThis.HAVE) { const C = new Set(HAVE.cast), P = new Set(HAVE.places); for (const o of [CAST, PEOPLE, CREATURES, CARS]) for (const k in o) if (!C.has(k)) delete o[k]; for (const k in PLACES) if (!P.has(k)) delete PLACES[k] }
// places where the sky can be seen
export const hasSky = id => id?.startsWith('map:') || !!PLACES[id] && !/^(room|deep)$/.test(PLACES[id].src) && !/^(bedroom|kitchen|lounge|corridor|stairs|hall|ward|news|kidroom|flat|dressing|oldschool|klass|office|cafe|lab|expo|hallo|cargarage|pitgarage|waiting|highschool|ward2|studio|icecave|undersea|cave|crystalcave|cavelake|shelter|metrost|sunkencity|airport)$/.test(id);
