// Stories: a title and a number of minutes become a whole story, and a library of written ones. No internet, no AI.
//   fromTitle(title, minutes, {seed, lang}) -> text        LIB: [{t: [hi, en], g: kind, hi, en}]
import {pad} from '/studio/script.js';
const H = i => { const q = Math.sin(i * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q) }, hash = s => [...s].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 7);
const re = s => new RegExp(' (?:' + s.normalize('NFD').replace(/\u093c/g, '').replace(/\u0901/g, '\u0902') + ')(?= )', 'u');
// what kind of story a title asks for
const KIND = [['survive', 'सर्वाइव|सर्वाइवल|जिंदा|बचा|बचकर|फंस|फस|अकेला|अकेले|जंगल मे|जंगल|टापू|रेगिस्तान|दिन|रात तक|घंटे|survive|survival|surviving|survived|days|nights|hours|stuck|trapped|alone|lost|island|jungle|desert'], ['horror', 'भूत|डरावनी|डरावना|हवेली|चुडैल|साया|श्राप|आत्मा|कब्रिस्तान|horror|ghost|haunted|scary|curse|cursed|creepy|bhoot|darawni|midnight'], ['world', 'दुनिया|शहर मे|गांव मे|हर किसी|सबके|सिर पर|नंबर|कीमत|in this world|this world|in this town|this town|everyone|nobody|number|town|city where'], ['power', 'पावर|शक्ति|सुपरहीरो|ताकतवर|सबसे तेज|जादू|जादुई|ताकत|हीरो|बिजली|power|powers|superhero|hero|magic|strongest|strong|fastest|god|legend'], ['rich', 'अमीर|गरीब|पैसा|पैसे|करोडपति|भिखारी|सेठ|राजा|rich|poor|money|billionaire|millionaire|beggar|king|gold'], ['school', 'स्कूल|कॉलेज|दोस्त|टीचर|बदमाश|परीक्षा|school|college|friend|bully|bullied|teacher|exam|class|popular'], ['fight', 'लडाई|युद्ध|मुकाबला|टूर्नामेंट|दुश्मन|बदला|ड्रैगन|राक्षस|fight|war|battle|tournament|enemy|revenge|dragon|monster|boss'], ['sport', 'फुटबॉल|क्रिकेट|मैच|रेस|खिलाडी|football|cricket|match|race|goal|player|team|cup'], ['family', 'मां|पापा|भाई|बहन|परिवार|दादी|कुत्ता|mom|mother|dad|father|brother|sister|family|dog|grandma|baby']].map(([k, w]) => [k, re(w)]);
// slots: people, animals, places, things. [hindi, english]
const S = {pal: [['छोटू', 'Chotu'], ['राहुल', 'Rahul'], ['मिया', 'Mia'], ['राजू', 'Raju'], ['प्रिया', 'Priya'], ['अमन', 'Aman'], ['ज़ारा', 'Zara'], ['कबीर', 'Kabir']], old: [['दादाजी', 'Grandpa'], ['जादूगर', 'The wizard'], ['एक बूढ़ा आदमी', 'An old man'], ['लकड़हारा', 'The woodcutter'], ['मछुआरा', 'The fisherman']], foe: [['विलेन', 'The villain'], ['काला योद्धा', 'The dark knight'], ['डाकू', 'The bandit'], ['शैतान', 'The demon'], ['गैंगस्टर', 'The gangster']], beast: [['शेर', 'A lion'], ['भालू', 'A bear'], ['भेड़िया', 'A wolf'], ['मगरमच्छ', 'A crocodile'], ['बाघ', 'A tiger'], ['साँप', 'A snake'], ['गोरिल्ला', 'A gorilla'], ['राक्षस', 'A monster']], pet: [['कुत्ता', 'A dog'], ['बंदर', 'A monkey'], ['तोता', 'A parrot'], ['हिरण', 'A deer'], ['कछुआ', 'A turtle'], ['घोड़ा', 'A horse']], wild: [['जंगल', 'the jungle'], ['रेगिस्तान', 'the desert'], ['पहाड़', 'the mountains'], ['बर्फ़ीला जंगल', 'the snowy forest'], ['सुनसान टापू', 'a desert island'], ['जंगल की नदी', 'the jungle river'], ['दलदल', 'the swamp']], spot: [['गुफ़ा', 'a cave'], ['खंडहर', 'the old ruins'], ['पुराना मंदिर', 'an ancient temple'], ['जादुई जंगल', 'the magic forest'], ['रस्सी का पुल', 'a rope bridge'], ['झरना', 'a waterfall'], ['पेड़ वाला घर', 'a tree house']], city: [['गली', 'the lane'], ['बाज़ार', 'the market'], ['स्कूल', 'the school'], ['पार्क', 'the park'], ['रेलवे स्टेशन', 'the railway station'], ['मेला', 'the fair'], ['छत', 'the roof']], dark: [['हवेली', 'the haunted house'], ['क़ब्रिस्तान', 'the graveyard'], ['तहखाना', 'the dungeon'], ['सुनसान शहर', 'the ghost town'], ['अटारी', 'the attic']], thing: [['एक पुराना नक्शा', 'an old map'], ['एक चमकता पत्थर', 'a glowing stone'], ['एक पुरानी किताब', 'an old book'], ['एक टूटी तलवार', 'a broken sword'], ['एक छोटी चाबी', 'a small key'], ['एक पुराना फ़ोन', 'an old phone']]};
// ---- pieces. {x} = one of the slots, the same one inside a piece. Every line is one scene
const open_ = {
  survive: [[`{L} {wild} में अकेला फँस गया है।|न खाना है, न पानी, न फ़ोन।|(कैमरा ऊपर से नीचे आता है)|{L}: मुझे यहाँ से ज़िंदा निकलना होगा!|{L} चारों तरफ़ देखता है।`, `{L} is stuck alone in {wild}.|There is no food, no water and no phone.|(Camera comes down from above)|{L}: I have to get out of here alive!|{L} looks around.`], [`एक तूफ़ान में {L} का जहाज़ डूब गया।|जब आँख खुली तो {L} सुनसान टापू पर था।|{L} उठता है।|{L}: कोई है? कोई मेरी आवाज़ सुन रहा है?|कोई जवाब नहीं आया।`, `{L}'s ship sank in a storm.|When he opened his eyes, {L} was on a desert island.|{L} gets up.|{L}: Hello? Can anybody hear me?|Nobody answered.`]],
  horror: [[`रात के ठीक 12 बजे थे।|{L} और {pal} {dark} के सामने खड़े थे।|{pal}: लोग कहते हैं जो अंदर गया, वह लौटा नहीं।|{L}: मैं भूत-वूत नहीं मानता।|(कैमरा धीरे-धीरे ज़ूम करता है)|दोनों अंदर जाते हैं।|पीछे से दरवाज़ा बंद हो गया।`, `It was exactly midnight.|{L} and {pal} stood in front of {dark}.|{pal}: They say nobody who went in ever came back.|{L}: I don't believe in ghosts.|(Camera slowly zooms in)|They walk inside.|The door closed behind them.`]],
  world: [[`इस दुनिया में हर इंसान के सिर के ऊपर एक नंबर होता है।|जितना बड़ा नंबर, उतनी बड़ी इज़्ज़त।|{L} का नंबर था 0।|स्कूल में सब उसका मज़ाक उड़ाते हैं।|{L} अकेला बैठकर रोता है।|{L}: एक दिन मैं इस नंबर का सच पता करूँगा!`, `In this world, everyone has a number over their head.|The bigger the number, the more respect you get.|{L}'s number was 0.|At school everyone laughs at him.|{L} sits alone and cries.|{L}: One day I will find the truth behind these numbers!`], [`इस शहर में रात को कोई बाहर नहीं निकलता।|सूरज डूबते ही सब दरवाज़े बंद कर लेते हैं।|पर एक रात {L} का {pet} बाहर भाग गया।|{L}: रुको! वापस आओ!|{L} अँधेरी गली में भागता है।`, `In this town nobody goes out at night.|When the sun sets, everybody locks the doors.|But one night {L}'s {pet} ran outside.|{L}: Stop! Come back!|{L} runs into the dark lane.`]],
  power: [[`{L} के अलावा सबके पास एक पावर थी।|लोग उसे कमज़ोर कहते थे।|{L} उदास होकर पार्क में बैठता है।|तभी आसमान से बिजली गिरती है।|(कैमरा हिलता है)|{L} के हाथ चमकने लगते हैं।|{L}: यह… यह क्या हो रहा है?`, `Everyone except {L} had a power.|People called him weak.|{L} sits sadly in the park.|Suddenly lightning strikes from the sky.|(Camera shakes)|{L}'s hands begin to glow.|{L}: What... what is happening?`]],
  rich: [[`{L} एक छोटी झोपड़ी में रहता था।|उसके पास सिर्फ़ एक फटा हुआ बैग था।|{pal}: आज भी कुछ नहीं खाया?|{L}: नहीं, पर एक दिन सब बदल जाएगा।|उसी दिन {L} को रास्ते में {thing} मिला।`, `{L} lived in a small hut.|All he had was one torn bag.|{pal}: Nothing to eat again today?|{L}: No, but one day everything will change.|That same day {L} found {thing} on the road.`]],
  school: [[`आज {L} का नए स्कूल में पहला दिन था।|क्लास में कोई उसके पास नहीं बैठा।|बदमाश: ओए नए लड़के! यह मेरी सीट है!|बदमाश {L} को धक्का देता है।|सब हँसते हैं।|{pal} {L} को उठाता है।|{pal}: डरो मत, मैं तुम्हारा दोस्त हूँ।`, `Today was {L}'s first day at a new school.|Nobody sat next to him in class.|Bully: Hey new kid! That's my seat!|The bully pushes {L}.|Everyone laughs.|{pal} helps {L} up.|{pal}: Don't be afraid, I'm your friend.`]],
  fight: [[`सौ साल पहले {foe} को ज़ंजीरों में बंद किया गया था।|आज वे ज़ंजीरें टूट गईं।|(लो एंगल)|{foe} ज़ोर से हँसता है।|{foe}: अब यह दुनिया मेरी है!|{L} दूर से यह सब देखता है।|{L}: मुझे इसे रोकना होगा।`, `A hundred years ago {foe} was locked in chains.|Today those chains broke.|(Low angle)|{foe} laughs loudly.|{foe}: This world is mine now!|{L} sees it all from far away.|{L}: I have to stop him.`]],
  sport: [[`{L} का सपना था सबसे बड़ा मैच जीतना।|पर कोच ने उसे टीम से निकाल दिया।|कोच: तुम बहुत कमज़ोर हो!|{L} रोता है।|{L} रात को मैदान में अकेला अभ्यास करता है।|{L}: मैं सबको ग़लत साबित करूँगा!`, `{L} dreamed of winning the biggest match.|But the coach threw him out of the team.|Coach: You are too weak!|{L} cries.|At night {L} trains alone on the field.|{L}: I will prove them all wrong!`]],
  family: [[`{L} अपनी माँ के साथ गाँव में रहता था।|एक दिन माँ बहुत बीमार हो गई।|डॉक्टर: इनकी दवा सिर्फ़ {spot} में मिलती है।|{L}: माँ, मैं दवा लेकर आऊँगा।|{L} घर से निकल जाता है।`, `{L} lived with his mom in a village.|One day Mom became very sick.|Doctor: Her medicine can only be found in {spot}.|{L}: Mom, I will bring it to you.|{L} leaves the house.`]]};
const tension = {
  any: [
  [`{L} {wild} में चलता है।|अचानक {beast} सामने आ जाता है!|(कैमरा तेज़ी से ज़ूम करता है)|{L} डर जाता है।|{beast} दहाड़ता है।|{L} भागता है।|(कैमरा उसके पीछे-पीछे चलता है)|{beast} {L} का पीछा करता है।|{L} एक चट्टान के पीछे छिप जाता है।|{beast} चला जाता है।|{L} हाँफता है।`, `{L} walks through {wild}.|Suddenly {beast} appears!|(Camera zooms in fast)|{L} is scared.|{beast} roars.|{L} runs.|(Camera follows from behind)|{beast} chases {L}.|{L} hides behind a rock.|{beast} goes away.|{L} is exhausted.`],
  [`आगे एक गहरी नदी थी।|{L}: पुल तो है ही नहीं!|{L} लकड़ी काटता है।|{L} बेड़ा बनाता है।|{L} बेड़े पर नदी में आगे बढ़ता है।|(ड्रोन शॉट)|पानी तेज़ होने लगा।|{L} चप्पू चलाता है।|{L} नदी में गिर जाता है।|{L} तैरकर किनारे पर आता है।|{L}: बाल-बाल बचा!`, `Ahead there was a deep river.|{L}: There is no bridge!|{L} cuts wood.|{L} builds a raft.|{L} floats down the river on the raft.|(Drone shot)|The water became fast.|{L} paddles.|{L} falls into the river.|{L} swims to the shore.|{L}: That was close!`],
  [`रात होने लगी और ठंड बढ़ गई।|{L} आग जलाता है।|{L} आग तापता है।|झाड़ियों में कुछ हिला।|{L}: कौन है वहाँ?|{pet} बाहर आता है।|{L} हँसता है।|{L}: आ जाओ, डरो मत।|दोनों आग के पास सो जाते हैं।`, `Night came and it got cold.|{L} makes a fire.|{L} warms himself by the fire.|Something moved in the bushes.|{L}: Who is there?|{pet} comes out.|{L} laughs.|{L}: Come here, don't be afraid.|They both sleep by the fire.`],
  [`{L} को {spot} दिखाई दिया।|(कैमरा ऊपर से नीचे आता है)|अंदर अँधेरा था।|{L} मशाल लेकर अंदर जाता है।|दीवार पर कुछ लिखा था।|{L}: "जो सच जानना चाहता है, वह आगे बढ़े।"|{L} को {thing} मिला।|ज़मीन काँपने लगी!|(कैमरा हिलता है)|{L} बाहर भागता है।`, `{L} saw {spot}.|(Camera comes down)|It was dark inside.|{L} walks inside with a torch.|Something was written on the wall.|{L}: "Who wants the truth must go on."|{L} found {thing}.|The ground began to shake!|(Camera shakes)|{L} runs outside.`],
  [`रास्ते में {old} बैठा था।|{old}: बेटा, आगे मत जाओ।|{L}: क्यों? वहाँ क्या है?|{old}: वहाँ जो गया, वह बदलकर लौटा।|{old} {L} को {thing} देता है।|{old}: मुश्किल में यह काम आएगा।|{L} नमस्ते करता है।|जब {L} ने पीछे देखा, वहाँ कोई नहीं था।`, `{old} was sitting by the road.|{old}: Don't go further, my child.|{L}: Why? What is there?|{old}: Whoever went there came back changed.|{old} gives {L} {thing}.|{old}: It will help you in trouble.|{L} bows.|When {L} looked back, nobody was there.`],
  [`{pal} मदद के लिए चिल्लाता है।|{pal}: बचाओ! कोई है?|{L} भागता हुआ आता है।|{pal} खाई के किनारे लटका हुआ था।|{L} रस्सी खींचता है।|{L}: मेरा हाथ पकड़ो!|{pal} बच जाता है।|{pal} {L} को गले लगाता है।|{pal}: आज से हम साथ चलेंगे।`, `{pal} shouts for help.|{pal}: Help! Is anybody there?|{L} comes running.|{pal} was hanging from the edge of the cliff.|{L} pulls the rope.|{L}: Take my hand!|{pal} is safe.|{pal} hugs {L}.|{pal}: From today we go together.`],
  [`{L} और {pal} को भूख लगी थी।|{L} नदी से मछली पकड़ता है।|{pal} आग जलाता है।|दोनों खाना खाते हैं।|{pal}: तुम यह सब क्यों कर रहे हो?|{L}: क्योंकि मैंने किसी से वादा किया है।|{pal} चुपचाप उसे देखता है।`, `{L} and {pal} were hungry.|{L} catches a fish from the river.|{pal} makes a fire.|They eat together.|{pal}: Why are you doing all this?|{L}: Because I made a promise.|{pal} looks at him silently.`],
  [`सामने रस्सी का पुल था।|{L} पुल पर संतुलन बनाकर चलता है।|(कैमरा काँपता है)|एक रस्सी टूट गई!|{pal}: {L}, पीछे मत देखो! भागो!|{L} भागता है।|{L} कूदता है।|पुल नीचे गिर गया।|{L}: अब वापस जाने का रास्ता नहीं है।`, `In front was a rope bridge.|{L} balances across the bridge.|(Camera shakes)|A rope broke!|{pal}: {L}, don't look back! Run!|{L} runs.|{L} jumps.|The bridge fell down.|{L}: Now there is no way back.`],
  [`अचानक {foe} रास्ता रोकता है।|(लो एंगल)|{foe}: {thing} मुझे दे दो!|{L}: कभी नहीं!|{foe} {L} को मुक्का मारता है।|{L} गिर जाता है।|{L} उठता है।|{L} {foe} को लात मारता है।|{foe} भाग जाता है।|{pal} ताली बजाता है।`, `Suddenly {foe} blocks the way.|(Low angle)|{foe}: Give me {thing}!|{L}: Never!|{foe} punches {L}.|{L} falls down.|{L} gets up.|{L} kicks {foe}.|{foe} runs away.|{pal} claps.`],
  [`{L} थककर गिर जाता है।|{L} को सपने में माँ दिखाई दी।|माँ: बेटा, हार मत मानना।|{L} की आँखों में आँसू आ गए।|{L} उठता है।|{L}: मैं घर ज़रूर लौटूँगा।|(कैमरा धीरे-धीरे पीछे हटता है)`, `{L} collapses, exhausted.|{L} saw his mom in a dream.|Mom: Never give up, my child.|{L} had tears in his eyes.|{L} gets up.|{L}: I will come home.|(Camera slowly zooms out)`],
  [`{L} {city} में पहुँचता है।|यहाँ के लोग बहुत अजीब थे।|सब {L} को घूरते हैं।|{pal}: इन लोगों से बात मत करना।|एक बच्चा {L} के पास आता है।|बच्चा: यहाँ से भाग जाओ, रात होने से पहले!|{L} हैरान हो जाता है।`, `{L} arrives at {city}.|The people here were very strange.|Everyone stares at {L}.|{pal}: Don't talk to them.|A kid comes to {L}.|Kid: Run away from here before night!|{L} is surprised.`],
  [`बारिश शुरू हो गई।|{L} पत्तों की झोपड़ी बनाता है।|{pal}: क्या हम कभी घर पहुँचेंगे?|{L}: जब तक साथ हैं, सब ठीक होगा।|बिजली कड़कती है!|{pal} डर जाता है।|{L} {pal} को गले लगाता है।`, `It began to rain.|{L} builds a shelter of leaves.|{pal}: Will we ever get home?|{L}: As long as we are together, all will be fine.|Lightning strikes!|{pal} is scared.|{L} hugs {pal}.`],
  [`{L} नक्शा देखता है।|{L}: बस तीन निशान बाकी हैं।|{pal}: पर यह रास्ता {wild} से जाता है।|{L} और {pal} आगे चलते हैं।|(कैमरा चारों तरफ़ घूमता है)|दूर एक रोशनी चमकी।|{pal}: वहाँ देखो!`, `{L} looks at the map.|{L}: Only three marks are left.|{pal}: But this way goes through {wild}.|{L} and {pal} walk on.|(Camera orbits around)|A light shone far away.|{pal}: Look over there!`],
  [`{L} ज़मीन खोदता है।|मिट्टी में से एक संदूक निकला।|{pal}: इसमें सोना होगा!|{L} संदूक खोलता है।|संदूक में सिर्फ़ एक चिट्ठी थी।|{L}: "असली खज़ाना तुम्हारे साथ चल रहा है।"|{L} {pal} को देखकर मुस्कुराता है।`, `{L} digs in the ground.|A chest came out of the soil.|{pal}: There must be gold inside!|{L} opens the chest.|There was only a letter in it.|{L}: "The real treasure is walking beside you."|{L} looks at {pal} and smiles.`],
  [`{L} को पुलिस ने पकड़ लिया।|पुलिस: तुमने यह चोरी की है!|{L}: मैंने कुछ नहीं किया!|{L} जेल में बैठकर रोता है।|रात को {pal} चुपके से आता है।|{pal}: चलो, जल्दी भागो!|दोनों रात की गली में भागते हैं।`, `The police caught {L}.|Police: You stole it!|{L}: I did nothing!|{L} sits in jail and cries.|At night {pal} sneaks in.|{pal}: Come on, run!|They run through the back alley.`],
  [`{L} घोड़े पर बैठकर निकलता है।|(कैमरा उसके साथ-साथ चलता है)|हवा बहुत तेज़ थी।|{foe} के आदमी पीछे थे।|{L} तीर चलाता है।|{L} उन्हें पीछे छोड़ देता है।|{L} हँसता है।`, `{L} rides away on a horse.|(Camera follows alongside)|The wind was strong.|The men of {foe} were behind him.|{L} shoots an arrow.|{L} leaves them behind.|{L} laughs.`],
  [`अगली सुबह {pal} ग़ायब था।|{L}: {pal}! कहाँ हो तुम?|{L} चारों तरफ़ ढूँढता है।|ज़मीन पर पैरों के निशान थे।|{L} निशानों के पीछे चलता है।|निशान {dark} तक जाते थे।|{L}: मुझे अंदर जाना ही होगा।`, `The next morning {pal} was gone.|{L}: {pal}! Where are you?|{L} looks around everywhere.|There were footprints on the ground.|{L} follows the footprints.|They led to {dark}.|{L}: I have to go in.`],
  [`{L} {dark} के अंदर जाता है।|दीवारों पर परछाइयाँ हिल रही थीं।|अचानक एक भूत आता है!|(कैमरा तेज़ी से ज़ूम करता है)|{L} चिल्लाता है।|भूत: मुझसे डरो मत। मैं यहाँ क़ैद हूँ।|{L}: मैं तुम्हें आज़ाद कर दूँगा।|{L} दरवाज़ा खोलता है।|भूत मुस्कुराकर ग़ायब हो जाता है।`, `{L} walks into {dark}.|Shadows moved on the walls.|Suddenly a ghost comes!|(Camera zooms in fast)|{L} screams.|Ghost: Don't be afraid of me. I am trapped here.|{L}: I will set you free.|{L} opens the door.|The ghost smiles and vanishes.`],
  [`{L} रोज़ सुबह अभ्यास करता है।|{L} पुशअप करता है।|{L} वज़न उठाता है।|{old}: तेज़ नहीं, सही मारो।|{L} कराटे करता है।|दिन बीतते गए।|{L} अब पहले से ताकतवर था।|(लो एंगल)`, `{L} trains every morning.|{L} does push-ups.|{L} lifts weights.|{old}: Not fast. Strike right.|{L} does karate.|Days went by.|{L} was stronger than before.|(Low angle)`],
  [`गाँव में सब नाच रहे थे।|{pal} ढोल बजाता है।|{L} भी नाचता है।|(कैमरा चारों तरफ़ घूमता है)|तभी आसमान लाल हो गया।|{old}: वह आ गया है…|सब लोग भागते हैं।`, `Everyone was dancing in the village.|{pal} plays the drum.|{L} dances too.|(Camera orbits around)|Then the sky turned red.|{old}: He has come...|Everybody runs.`],
  [`{beast} घायल पड़ा था।|{pal}: पास मत जाओ!|{L} धीरे-धीरे {beast} के पास जाता है।|{L} {beast} की मदद करता है।|{beast} चुपचाप उसे देखता है।|{beast} {L} के आगे सिर झुकाता है।|{pal}: यह तो तुम्हारा दोस्त बन गया!`, `{beast} lay hurt on the ground.|{pal}: Don't go near it!|{L} slowly walks to {beast}.|{L} helps {beast}.|{beast} looks at him silently.|{beast} bows to {L}.|{pal}: It has become your friend!`],
  [`सड़क पर एक पुरानी बाइक खड़ी थी।|{L} बाइक ठीक करता है।|{L} बाइक चलाता है।|(कैमरा उसके साथ-साथ चलता है)|{pal}: धीरे चलाओ!|{L}: समय बहुत कम है!|दोनों शहर से बाहर निकल गए।`, `An old bike stood on the road.|{L} fixes the bike.|{L} rides the bike.|(Camera follows alongside)|{pal}: Slow down!|{L}: We have very little time!|They left the city.`],
  [`एक आवाज़ आई।|आवाज़: पहेली सुलझाओ, तभी दरवाज़ा खुलेगा।|{L} सोचता है।|{pal}: समय ख़त्म हो रहा है!|{L}: जवाब है… परछाई!|दरवाज़ा खुल गया।|{L} और {pal} ख़ुशी से कूदते हैं।`, `A voice spoke.|Voice: Solve the riddle, then the door will open.|{L} thinks.|{pal}: Time is running out!|{L}: The answer is... a shadow!|The door opened.|{L} and {pal} jump for joy.`],
  [`{L} को पता चला कि {pal} झूठ बोल रहा था।|{L}: तुमने मुझे धोखा दिया?|{pal} सिर झुकाता है।|{pal}: उन्होंने मेरी बहन को पकड़ रखा है।|{L} चुप हो जाता है।|{L}: तो हम उसे साथ मिलकर बचाएँगे।`, `{L} found out that {pal} had lied.|{L}: You betrayed me?|{pal} looks down sadly.|{pal}: They have taken my sister.|{L} is silent.|{L}: Then we will save her together.`]]};
const twist = {
  survive: [[`{L} पहाड़ की चोटी पर पहुँचता है।|{L} मदद के लिए हाथ हिलाता है।|(ड्रोन शॉट)|पर नीचे कोई शहर नहीं था।|{L}: यह जगह तो नक्शे में है ही नहीं!|दूर एक इंसान खड़ा था।|उसका चेहरा {L} जैसा था।`, `{L} reaches the mountain top.|{L} signals for help.|(Drone shot)|But there was no city below.|{L}: This place is not on any map!|Far away stood a person.|He had the face of {L}.`]],
  horror: [[`{L} दीवार पर एक पुरानी तस्वीर देखता है।|(कैमरा धीरे-धीरे ज़ूम करता है)|तस्वीर में {pal} था।|तस्वीर सौ साल पुरानी थी।|{L} धीरे से पीछे मुड़ता है।|{pal} मुस्कुराता है।|{pal}: अब पता चल गया?`, `{L} looks at an old picture on the wall.|(Camera slowly zooms in)|{pal} was in the picture.|The picture was a hundred years old.|{L} slowly turns around.|{pal} smiles.|{pal}: So now you know?`]],
  world: [[`{L} राजा के महल में घुस जाता है।|वहाँ एक बड़ी मशीन थी।|मशीन सबके नंबर लिख रही थी।|{L}: तो नंबर असली हैं ही नहीं!|राजा: यह सच बाहर नहीं जाना चाहिए!|{L} मशीन तोड़ देता है।|सबके सिर के नंबर ग़ायब हो जाते हैं।`, `{L} sneaks into the king's palace.|There was a huge machine.|The machine wrote everybody's numbers.|{L}: So the numbers are not real!|King: This truth must never get out!|{L} smashes the machine.|The numbers over all heads vanish.`]],
  power: [[`{foe}: तुम्हारी पावर असल में मेरी है!|{L}: क्या?|{foe}: मैं ही तुम्हारा भाई हूँ।|{L} हैरान रह जाता है।|(चेहरे का क्लोज़-अप)|{L}: भाई ऐसा नहीं करते।`, `{foe}: Your power is really mine!|{L}: What?|{foe}: I am your brother.|{L} is shocked.|(Close-up)|{L}: A brother would never do this.`]]};
const twistAny = [[`{L} को आख़िर सच पता चलता है।|{old} ही वह इंसान था जिसे सब ढूँढ रहे थे।|{old}: मैं तुम्हें परख रहा था।|{L}: इतना सब… सिर्फ़ एक इम्तिहान था?|{old}: नहीं। असली इम्तिहान अब शुरू होगा।`, `{L} finally learns the truth.|{old} was the one everybody was looking for.|{old}: I was testing you.|{L}: All this... was only a test?|{old}: No. The real test starts now.`]];
const climax = [[`{foe} सामने खड़ा था।|आसमान में बादल गरजते हैं।|{foe}: आज यहीं सब ख़त्म होगा!|{L} हिम्मत करता है।|{L} और {foe} लड़ते हैं।|(कैमरा हिलता है)|{foe} {L} को गिरा देता है।|{pal}: {L}! उठो! तुम कर सकते हो!|{L} उठता है।|{L} के हाथ चमकते हैं।|{L} पावर का गोला फेंकता है।|{foe} गिर जाता है।|(कैमरा धीरे-धीरे पीछे हटता है)`, `{foe} stood in front of him.|Thunder roars in the sky.|{foe}: Today it all ends here!|{L} is brave.|{L} and {foe} fight.|(Camera shakes)|{foe} knocks {L} down.|{pal}: {L}! Get up! You can do it!|{L} gets up.|{L}'s hands glow.|{L} fires an energy ball.|{foe} falls down.|(Camera slowly zooms out)`], [`आख़िरी दरवाज़ा सामने था।|सिर्फ़ दस सेकंड बाकी थे।|{L} पूरी ताक़त से भागता है।|(कैमरा उसके पीछे-पीछे चलता है)|{foe} रास्ते में आ जाता है।|{L} {foe} के ऊपर से कूदता है।|{L} दरवाज़ा खोलता है।|तेज़ रोशनी फैल जाती है।`, `The last door was ahead.|Only ten seconds were left.|{L} runs with all his strength.|(Camera follows from behind)|{foe} gets in the way.|{L} jumps over {foe}.|{L} opens the door.|A bright light spreads.`]];
const end = {any: [[`सुबह की धूप निकली।|{L} घर लौटता है।|माँ दौड़ती हुई आती है।|माँ {L} को गले लगाती है।|माँ: मुझे पता था तुम लौटोगे।|{L}: मैंने वादा जो किया था।|सब ख़ुशी से नाचते हैं।|(ड्रोन शॉट)`, `The morning sun came up.|{L} returns home.|Mom comes running.|Mom hugs {L}.|Mom: I knew you would come back.|{L}: I made a promise.|Everyone dances with joy.|(Drone shot)`], [`सब कुछ शांत हो गया।|{pal}: अब क्या करोगे?|{L} मुस्कुराता है।|{L}: अब? अब एक नई कहानी शुरू होगी।|दोनों सूरज की तरफ़ चलते हैं।|(कैमरा पीछे हटता है)|पर दूर अँधेरे में दो लाल आँखें चमकीं…`, `Everything became quiet.|{pal}: What will you do now?|{L} smiles.|{L}: Now? Now a new story begins.|They walk towards the sun.|(Camera zooms out)|But far away in the dark two red eyes glowed...`]]};
const link = [[`कुछ देर बाद…`, `A little later...`], [`अगले दिन…`, `The next day...`], [`पर मुसीबत अभी ख़त्म नहीं हुई थी।`, `But the trouble was not over yet.`], [`तीन दिन बीत गए।`, `Three days went by.`], [`{L} आगे बढ़ता है।`, `{L} moves on.`]];
export const kindOf_ = title => KIND.find(k => k[1].test(pad(title)))?.[0] ?? null;
// minutes -> how much text: about 3.6 seconds for every line
export const fromTitle = (title, minutes = 2, o = {}) => { title = title.trim() || (o.lang == 'en' ? 'A new adventure' : 'एक नई कहानी'); const e = o.lang ? o.lang == 'en' ? 1 : 0 : /[\u0900-\u097f]/.test(title) ? 0 : /\b(ka|ki|ke|mein|aur|hai|ek|wala|raat|din)\b/i.test(title) ? 0 : 1, seed = (hash(title) + (o.seed ?? 0) * 7919) % 100000, k = kindOf_(title) ?? ['survive', 'power', 'world', 'fight', 'rich'][seed % 5]; let n = seed; const rnd = () => H(++n * .731 + seed), pick = l => l[Math.floor(rnd() * l.length)]; const name = /(?:^|\s)(leo|लियो)(?:\s|$)/i.test(title) || !o.hero ? ['लियो', 'Leo'] : [o.hero, o.hero], fixed = {pal: pick(S.pal), foe: pick(S.foe), old: pick(S.old), L: name};
  const t = pad(title), want = {}; for (const s of ['wild', 'spot', 'city', 'dark', 'beast', 'pet']) { const f = S[s].find(v => v.some(w => t.includes(pad(w.replace(/^(a|an|the) /i, '')).trimEnd() + ' '))); if (f) want[s] = f }
  const fill = (p, own = {}) => { const m = {...own}; return p[e].split('|').map(l => l.replace(/\{(\w+)\}/g, (_, s) => { const v = fixed[s] ?? (m[s] ??= want[s] && rnd() < .75 ? want[s] : pick(S[s])); return v[e] })).map(l => e ? l.replace(/^([a-z])/, c => c.toUpperCase()).replace(/([a-z,] )(A|An|The) (?=[a-z])/g, (_, a, b) => a + b.toLowerCase() + ' ') : l) };
  const out = [], target = Math.max(14, Math.round(minutes * 60 / 3.6)), add = (l, h) => { if (h) out.push('', h); out.push(...l) }, count = () => out.filter(l => l && !/^\(|^#/.test(l)).length; const first = fill(pick(open_[k])), short = minutes < 3.2, last = short ? [...fill(climax[1]), ...fill(pick(end.any)).slice(0, minutes < 1.6 ? 4 : 8)] : [...fill(pick(climax)), ...fill(pick(end.any))], tw = short ? [] : fill(pick(twist[k] ?? twistAny)); add(first); const pool = tension.any, used = []; let part = 1; const long = minutes >= 8;
  const room = Math.max(target - last.length - tw.length, first.length + 8); let guard = 0; while (count() < room && guard++ < 400) { let i = Math.floor(rnd() * pool.length), z = 0; while (used.slice(-Math.min(pool.length - 5, 16)).includes(i) && z++ < 60) i = (i + 1) % pool.length; used.push(i); if (used.length > 1 && rnd() < .55) add(fill(pick(link))); if (long && used.length % 7 == 0) { part++; out.push('', e ? `Text on screen: PART ${part}` : `स्क्रीन पर टेक्स्ट: भाग ${part}`); fixed.foe = pick(S.foe); fixed.old = pick(S.old); if (rnd() < .5) fixed.pal = pick(S.pal) } const own = {}; add(fill(pool[i], own)); if (long && used.length % 14 == 0 && count() < room - 30) add(fill(pick(climax))) }
  out.push(''); out.push(...tw, '', ...last); return {title, kind: k, text: `${e ? 'Title' : 'शीर्षक'}: ${title}\n\n` + out.join('\n').replace(/\n{3,}/g, '\n\n'), lines: count()} };

// episodes to make a story longer, with the people it already has: lines for about so many seconds
export const extra = ({seconds, L, F, P, e = 0, seed = 1, text = '', she = null}) => { let n = seed; const rnd = () => H(++n * .731 + seed), pick = l => l[Math.floor(rnd() * l.length)], t = pad(text), want = {}, k = kindOf_(text), both = x => [x, x]; const fixed = {L: both(L), foe: both(F), pal: both(P), old: pick(S.old)}; for (const s of ['wild', 'spot', 'city', 'dark', 'beast', 'pet']) { const f = S[s].find(v => v.some(w => t.includes(pad(w.replace(/^(a|an|the) /i, '')).trimEnd() + ' '))); if (f) want[s] = f }
  const fill = p => { const m = {}; return p[e].split('|').map(l => { const own = l.startsWith('{L}'); let q = l.replace(/\{(\w+)\}/g, (_, s) => { const v = fixed[s] ?? (m[s] ??= want[s] && rnd() < .75 ? want[s] : pick(S[s])); return v[e] }); if (own && she && !e) q = she(q); return e ? q.replace(/^([a-z])/, c => c.toUpperCase()).replace(/([a-z,] )(A|An|The) (?=[a-z])/g, (_, a, b) => a + b.toLowerCase() + ' ') : q }) };
  const out = [], pool = tension.any, used = [], len = l => l.filter(q => !/^\(/.test(q)).reduce((a, q) => a + Math.max(2.4, .9 + q.length / 13.5), 0); let left = seconds, part = 1, guard = 0; while (left > 16 && guard++ < 500) { let i = Math.floor(rnd() * pool.length), z = 0; while (used.slice(-Math.min(pool.length - 5, 16)).includes(i) && z++ < 60) i = (i + 1) % pool.length; used.push(i); const l = []; if (used.length > 1 && rnd() < .55) l.push(...fill(pick(link))); l.push(...fill(pool[i])); if (len(l) > left + 12) { if (guard > 30) break; continue } if (seconds > 420 && used.length % 7 == 0) { part++; out.push('', e ? `Text on screen: PART ${part}` : `स्क्रीन पर टेक्स्ट: भाग ${part}`); fixed.old = pick(S.old) } out.push(...l); left -= len(l); if (seconds > 420 && used.length % 14 == 0 && left > 90) { const c = fill(pick(climax)); out.push(...c); left -= len(c) } } if (seconds > 100 && left > -20) { const w = fill(pick(twist[k] ?? twistAny)); out.push(...w) } return out };
// ---- twenty written stories, all new
const T = (g, hi, en, a, b) => ({g, t: [hi, en], hi: a, en: b});
export const LIB = [
T('world', 'जिस शहर में हँसना मना था', 'The town where laughing was forbidden', `इस शहर में हँसना मना है।
जो हँसता है, उसे जेल में डाल दिया जाता है।
(कैमरा ऊपर से नीचे आता है)
लियो कभी नहीं हँसा था।
एक दिन बाज़ार में एक बंदर केले के छिलके पर फिसल गया।
लियो ज़ोर से हँस पड़ा!
सब लोग लियो को घूरते हैं।
पुलिस: तुम गिरफ़्तार हो!
लियो भागता है।
(कैमरा उसके पीछे-पीछे चलता है)
लियो राजा के महल में छिप जाता है।
राजा अकेला बैठा रो रहा था।
लियो: आप रो क्यों रहे हैं?
राजा: मेरी बेटी की हँसी खो गई थी। तब से मैंने सबकी हँसी बंद कर दी।
लियो राजकुमारी के सामने बंदर जैसा नाचता है।
राजकुमारी हँसती है।
राजा की आँखों में आँसू आ गए।
उस दिन पूरे शहर ने फिर से हँसना सीखा।
सब नाचते हैं।`, `In this town, laughing is forbidden.
Whoever laughs is thrown into jail.
(Camera comes down from above)
Leo had never laughed.
One day a monkey slipped on a banana peel in the market.
Leo burst out laughing!
Everyone stares at Leo.
Police: You are under arrest!
Leo runs.
(Camera follows from behind)
Leo hides in the king's palace.
The king sat alone and cried.
Leo: Why are you crying?
King: My daughter lost her smile. Since then I have forbidden laughing.
Leo dances like a monkey in front of the princess.
The princess laughs.
The king had tears in his eyes.
That day the whole town learned to laugh again.
Everyone dances.`),
T('world', 'हर झूठ पर क़द घटता है', 'Every lie makes you smaller', `इस दुनिया में हर झूठ बोलने पर इंसान छोटा हो जाता है।
इसलिए यहाँ सब सच बोलते हैं।
लियो स्कूल में सबसे लंबा लड़का था।
एक दिन क्लास में खिड़की टूट गई।
टीचर: यह किसने तोड़ा?
छोटू डर जाता है।
लियो: मैंने तोड़ा।
लियो थोड़ा छोटा हो गया।
छोटू हैरान रह जाता है।
लियो: माँ, मेरे पेट में दर्द नहीं है।
लियो और छोटा हो गया।
लियो हर बार दूसरों को बचाने के लिए झूठ बोलता था।
आख़िर वह चूहे जितना छोटा रह गया।
पूरा शहर सच बोलने के लिए इकट्ठा हुआ।
छोटू: खिड़की मैंने तोड़ी थी!
लियो अचानक बड़ा होने लगता है।
(कैमरा नीचे से ऊपर जाता है)
टीचर: जो झूठ प्यार से बोला जाए, वह इंसान को छोटा नहीं, बड़ा करता है।`, `In this world, people shrink every time they lie.
So everyone here tells the truth.
Leo was the tallest boy in school.
One day a window broke in class.
Teacher: Who broke this?
Chotu is scared.
Leo: I broke it.
Leo became a little smaller.
Chotu is surprised.
Leo: Mom, my stomach does not hurt.
Leo shrank again.
Leo always lied to protect others.
In the end he was as small as a mouse.
The whole town came together to tell the truth.
Chotu: I broke the window!
Suddenly Leo begins to grow.
(Camera tilts up)
Teacher: A lie told out of love does not make you small. It makes you great.`),
T('horror', 'मेरी परछाई रात को घर से निकलती है', 'My shadow leaves the house at night', `रात के 2 बजे थे।
लियो की नींद खुली।
दीवार पर उसकी परछाई नहीं थी।
(कैमरा धीरे-धीरे ज़ूम करता है)
लियो खिड़की से बाहर देखता है।
उसकी परछाई सड़क पर अकेली चल रही थी।
लियो चुपके से उसके पीछे जाता है।
(कैमरा उसके पीछे-पीछे चलता है)
परछाई क़ब्रिस्तान में जाती है।
वहाँ सैकड़ों परछाइयाँ खड़ी थीं।
लियो: तुम सब यहाँ क्या कर रहे हो?
परछाई: हम उस अँधेरे को रोकते हैं जो तुम्हें लेने आता है।
अचानक एक काला साया आता है!
परछाई साये से लड़ती है।
परछाई गिर जाती है।
लियो अपनी टॉर्च जलाता है।
साया ग़ायब हो जाता है।
लियो परछाई को गले लगाता है।
लियो: अब से हम दोनों साथ लड़ेंगे।`, `It was 2 o'clock at night.
Leo woke up.
His shadow was not on the wall.
(Camera slowly zooms in)
Leo looks out of the window.
His shadow was walking alone on the street.
Leo sneaks after it.
(Camera follows from behind)
The shadow goes to the graveyard.
Hundreds of shadows stood there.
Leo: What are you all doing here?
Shadow: We stop the darkness that comes to take you.
Suddenly a black ghost comes!
The shadow fights the ghost.
The shadow falls down.
Leo lights his torch.
The ghost vanishes.
Leo hugs the shadow.
Leo: From now on we fight together.`),
T('survive', 'नदी पर 7 दिन', '7 days on the river', `स्क्रीन पर टेक्स्ट: दिन 1
लियो और छोटू बेड़े पर नदी में निकले।
लियो चप्पू चलाता है।
(ड्रोन शॉट)
छोटू: भैया, घर कितनी दूर है?
लियो: जहाँ यह नदी ख़त्म होती है।
स्क्रीन पर टेक्स्ट: दिन 3
खाना ख़त्म हो गया।
लियो नदी से मछली पकड़ता है।
अचानक एक मगरमच्छ आता है!
छोटू डर जाता है।
लियो चप्पू चलाता है।
मगरमच्छ पीछे रह गया।
स्क्रीन पर टेक्स्ट: दिन 5
बारिश और तूफ़ान आ गया।
(कैमरा हिलता है)
छोटू नदी में गिर जाता है।
लियो तैरकर छोटू को बचाता है।
स्क्रीन पर टेक्स्ट: दिन 7
नदी समुद्र में मिल गई।
समुद्र किनारे माँ खड़ी थी।
माँ दोनों को गले लगाती है।
माँ: मैं सात दिन से यहीं खड़ी थी।`, `Text on screen: DAY 1
Leo and Chotu set off down the river on a raft.
Leo paddles.
(Drone shot)
Chotu: How far is home?
Leo: Where this river ends.
Text on screen: DAY 3
The food was gone.
Leo catches a fish from the river.
Suddenly a crocodile comes!
Chotu is scared.
Leo paddles.
The crocodile fell behind.
Text on screen: DAY 5
Rain and a storm came.
(Camera shakes)
Chotu falls into the river.
Leo swims and saves Chotu.
Text on screen: DAY 7
The river met the sea.
Mom stood on the beach.
Mom hugs them both.
Mom: I have been standing here for seven days.`),
T('world', 'यादें ख़रीदने वाली दुकान', 'The shop that buys memories', `इस शहर में एक दुकान है जो यादें ख़रीदती है।
एक ख़ुशी की याद के लाख रुपये मिलते हैं।
लियो की माँ बीमार थी।
लियो दुकान में जाता है।
दुकानदार: कौन सी याद बेचोगे?
लियो: वह दिन, जब पापा ने मुझे साइकिल चलाना सिखाया।
लियो को पैसे मिल जाते हैं।
माँ ठीक हो जाती है।
पर लियो अब पापा को पहचानता नहीं था।
पापा उदास हो जाते हैं।
पापा दुकान में जाते हैं।
पापा: मेरी सारी यादें ले लो, बस उसकी एक लौटा दो।
दुकानदार की आँखों में आँसू आ गए।
दुकानदार: सौ साल में पहली बार किसी ने याद वापस माँगी।
पापा लियो को साइकिल पर बैठाते हैं।
लियो साइकिल चलाता है।
(कैमरा उसके साथ-साथ चलता है)
लियो: पापा! छोड़ना मत!`, `In this city there is a shop that buys memories.
One happy memory is worth a fortune.
Leo's mom was sick.
Leo goes into the shop.
Shopkeeper: Which memory will you sell?
Leo: The day Dad taught me to ride a bicycle.
Leo gets the money.
Mom gets well.
But Leo did not know his dad anymore.
Dad is sad.
Dad goes to the shop.
Dad: Take all my memories, just give him back that one.
The shopkeeper had tears in his eyes.
Shopkeeper: For the first time in a hundred years someone wants a memory back.
Dad puts Leo on the bicycle.
Leo rides the bicycle.
(Camera follows alongside)
Leo: Dad! Don't let go!`),
T('world', 'दुनिया का आख़िरी पेड़', 'The last tree in the world', `पूरी दुनिया में सिर्फ़ एक पेड़ बचा था।
उसके चारों तरफ़ ऊँची दीवार थी।
उसे देखने के लिए अमीर लोग करोड़ों देते थे।
लियो एक ग़रीब लड़का था।
लियो दीवार पर चढ़ता है।
पेड़ से एक बीज गिरा।
लियो बीज उठाता है।
पुलिस: रुको! चोर!
लियो भागता है।
लियो रेगिस्तान में पहुँचता है।
लियो ज़मीन खोदता है।
लियो बीज को अपने हिस्से का पानी देता है।
लियो थककर गिर जाता है।
सुबह वहाँ एक छोटा पौधा था।
(कैमरा धीरे-धीरे ज़ूम करता है)
लोग एक-एक करके पानी लेकर आए।
दस साल बाद वहाँ एक पूरा जंगल था।
लियो पेड़ के नीचे बैठता है।
लियो: आख़िरी पेड़ अब पहला पेड़ है।`, `Only one tree was left in the whole world.
A high wall stood around it.
Rich people paid millions to see it.
Leo was a poor boy.
Leo climbs the wall.
A seed fell from the tree.
Leo picks up the seed.
Police: Stop! Thief!
Leo runs.
Leo arrives in the desert.
Leo digs in the ground.
Leo gives the seed his own water.
Leo collapses.
In the morning there was a small plant.
(Camera slowly zooms in)
One by one people came with water.
Ten years later there was a whole forest.
Leo sits under the tree.
Leo: The last tree is now the first tree.`),
T('power', 'उधार की ताक़त', 'Borrowed power', `लियो को एक चमकता पत्थर मिला।
पत्थर: मैं तुम्हें सबसे ताकतवर बना दूँगा। पर हर बार तुम किसी एक को भूल जाओगे।
लियो हँसता है।
लियो: मंज़ूर है!
एक राक्षस शहर पर हमला करता है।
लियो पावर का गोला फेंकता है।
राक्षस गिर जाता है।
सब ताली बजाते हैं।
छोटू: भैया, तुमने कर दिखाया!
लियो: तुम कौन हो?
छोटू रोता है।
लियो हैरान हो जाता है।
अगले दिन ड्रैगन आता है।
माँ: बेटा, पत्थर मत छूना!
लियो माँ को देखता है।
लियो पत्थर को तोड़ देता है।
लियो अपनी असली ताक़त से लड़ता है।
पूरा शहर लियो के साथ खड़ा होता है।
ड्रैगन भाग जाता है।
लियो: ताक़त वह नहीं जो अकेला कर दे।`, `Leo found a glowing stone.
Stone: I will make you the strongest. But every time you will forget one person.
Leo laughs.
Leo: Deal!
A monster attacks the city.
Leo fires an energy ball.
The monster falls down.
Everyone claps.
Chotu: You did it!
Leo: Who are you?
Chotu cries.
Leo is shocked.
The next day a dragon comes.
Mom: Don't touch the stone, my child!
Leo looks at Mom.
Leo smashes the stone.
Leo fights with his own strength.
The whole city stands with Leo.
The dragon runs away.
Leo: Power that leaves you alone is not power.`),
T('horror', 'क्लास नंबर 13', 'Classroom 13', `हमारे स्कूल में 12 क्लासरूम हैं।
पर रात को एक दरवाज़ा और दिखता है।
उस पर लिखा है, 13।
लियो और मिया रात को स्कूल में जाते हैं।
मिया: लियो, यह दरवाज़ा तो सुबह नहीं था।
लियो दरवाज़ा खोलता है।
(कैमरा तेज़ी से ज़ूम करता है)
अंदर एक भूतिया टीचर खड़ी थी।
टीचर: तुम पचास साल लेट हो।
मिया चिल्लाती है।
टीचर: एक सवाल का जवाब दो, तभी जा सकते हो।
टीचर: ऐसी कौन सी चीज़ है जो बाँटने से बढ़ती है?
लियो सोचता है।
लियो: ज्ञान!
टीचर मुस्कुराती है।
टीचर: पचास साल से मैं इसी जवाब का इंतज़ार कर रही थी।
टीचर ग़ायब हो जाती है।
सुबह ब्लैकबोर्ड पर लिखा था, "शुक्रिया"।`, `Our school has 12 classrooms.
But at night one more door appears.
On it is written, 13.
Leo and Mia go to school at night.
Mia: Leo, this door was not here in the morning.
Leo opens the door.
(Camera zooms in fast)
A ghost teacher stood inside.
Teacher: You are fifty years late.
Mia screams.
Teacher: Answer one question, then you may go.
Teacher: What grows when you share it?
Leo thinks.
Leo: Knowledge!
The teacher smiles.
Teacher: I have waited fifty years for this answer.
The teacher vanishes.
In the morning the board said, "Thank you".`),
T('fight', 'सोने का भेड़िया', 'The golden wolf', `बर्फ़ीले जंगल में एक भेड़िया रहता था।
लोग कहते थे उसके बाल सोने के हैं।
शिकारी उसे पकड़ने आता है।
शिकारी: आज मैं अमीर बन जाऊँगा!
लियो पेड़ के पीछे छिपकर देखता है।
भेड़िया जाल में फँस गया।
लियो चुपके से रस्सी खोलता है।
भेड़िया: तुमने मुझे क्यों बचाया?
लियो: क्योंकि तुम अकेले थे, मेरी तरह।
शिकारी लियो पर हमला करता है।
भेड़िया दहाड़ता है।
(लो एंगल)
शिकारी डरकर भाग जाता है।
तूफ़ान आ गया।
लियो ठंड से काँपता है।
भेड़िया लियो के पास बैठ जाता है।
सुबह लियो के हाथ में सोने का एक बाल था।
लियो: मुझे सोना नहीं, दोस्त चाहिए था।`, `A wolf lived in the snowy forest.
People said his fur was made of gold.
A hunter comes to catch him.
Hunter: Today I will be rich!
Leo hides behind a tree and watches.
The wolf was caught in a net.
Leo sneaks up and opens the rope.
Wolf: Why did you save me?
Leo: Because you were alone, like me.
The hunter attacks Leo.
The wolf roars.
(Low angle)
The hunter runs away in fear.
A storm came.
Leo shivers with cold.
The wolf sits down next to Leo.
In the morning Leo had one golden hair in his hand.
Leo: I never wanted gold. I wanted a friend.`),
T('world', 'नीचे मत देखना', "Don't look down", `हम सब बादलों के ऊपर रस्सी के पुलों पर रहते हैं।
यहाँ एक ही नियम है, नीचे मत देखना।
जो नीचे देखता है, वह ग़ायब हो जाता है।
लियो रोज़ पुल पर संतुलन बनाकर चलता है।
एक दिन मिया का हाथ छूट गया।
मिया: लियो! बचाओ!
लियो नीचे देखता है।
(कैमरा ऊपर से नीचे देखता है)
नीचे मौत नहीं थी।
नीचे हरे खेत और नदियाँ थीं।
लियो: उन्होंने हमसे झूठ बोला था!
लियो और मिया नीचे उतरते हैं।
लियो घास को छूता है।
मिया हँसती है।
ऊपर राजा चिल्लाता है।
राजा: वापस आओ! यह मना है!
पर एक-एक करके सब नीचे आने लगे।
सब नदी के किनारे नाचते हैं।`, `We all live above the clouds on rope bridges.
There is only one rule here, don't look down.
Whoever looks down disappears.
Every day Leo balances across the bridge.
One day Mia lost her grip.
Mia: Leo! Help!
Leo looks down.
(Camera tilts down)
There was no death below.
There were green fields and rivers.
Leo: They lied to us!
Leo and Mia climb down.
Leo touches the grass.
Mia laughs.
Above, the king shouts.
King: Come back! It is forbidden!
But one by one everybody came down.
Everyone dances by the river.`),
T('world', 'जिसने सूरज चुराया', 'The boy who stole the sun', `एक सुबह सूरज नहीं निकला।
पूरे गाँव में अँधेरा था।
दादाजी: सूरज को किसी ने चुरा लिया है।
लियो मशाल लेकर निकलता है।
लियो ज्वालामुखी के पास पहुँचता है।
वहाँ एक छोटा राक्षस बैठा रो रहा था।
उसके हाथ में सूरज चमक रहा था।
लियो: तुमने सूरज क्यों चुराया?
राक्षस: मुझे अँधेरे से डर लगता है।
लियो मुस्कुराता है।
लियो उसे अपनी मशाल देता है।
लियो: यह लो, अब तुम्हें कभी अँधेरा नहीं मिलेगा।
राक्षस सूरज को आसमान में फेंकता है।
(कैमरा नीचे से ऊपर देखता है)
सुबह हो गई।
गाँव वाले नाचते हैं।
राक्षस भी सबके साथ नाचता है।`, `One morning the sun did not rise.
The whole village was dark.
Grandpa: Somebody has stolen the sun.
Leo sets off with a torch.
Leo arrives at the volcano.
A little monster sat there and cried.
The sun glowed in his hands.
Leo: Why did you steal the sun?
Monster: I am afraid of the dark.
Leo smiles.
Leo gives him his torch.
Leo: Take this, now you will never be in the dark.
The monster throws the sun into the sky.
(Camera tilts up)
It was morning.
The villagers dance.
The monster dances with everybody.`),
T('sport', 'पाँचवाँ खिलाड़ी', 'The fifth player', `हमारी टीम में सिर्फ़ चार खिलाड़ी थे।
मैच में पाँच चाहिए थे।
कोच: हम हार मान लेते हैं।
तभी एक लड़का मैदान में आता है।
लड़का: क्या मैं खेल सकता हूँ?
लियो: हाँ! जल्दी आओ!
लड़का बिजली की तरह भागता है।
(कैमरा उसके साथ-साथ चलता है)
लड़का गोल मारता है।
सब चिल्लाते हैं।
लियो भी गोल मारता है।
हम जीत गए!
लियो: तुम्हारा नाम क्या है?
लड़का मुस्कुराता है।
लड़का ग़ायब हो जाता है।
लियो दीवार पर एक पुरानी तस्वीर देखता है।
(कैमरा धीरे-धीरे ज़ूम करता है)
कोच: वह मेरा भाई था। उसका आख़िरी मैच अधूरा रह गया था।
लियो आसमान को सलाम करता है।`, `Our team had only four players.
A match needs five.
Coach: We have to give up.
Then a boy comes onto the field.
Boy: Can I play?
Leo: Yes! Come quickly!
The boy runs like lightning.
(Camera follows alongside)
The boy scores a goal.
Everyone shouts.
Leo scores a goal too.
We won!
Leo: What is your name?
The boy smiles.
The boy vanishes.
Leo looks at an old picture on the wall.
(Camera slowly zooms in)
Coach: That was my brother. He never finished his last match.
Leo salutes the sky.`),
T('rich', 'एक रुपये का राजा', 'The one-coin king', `राजा ने ऐलान किया, जो एक रुपये से पूरा महल भर देगा, वही अगला राजा बनेगा।
अमीर लड़का एक रुपये की घास लाता है।
महल का एक कोना भी नहीं भरा।
सब हँसते हैं।
दूसरा लड़का एक रुपये की मिट्टी लाता है।
राजा सिर हिलाता है।
लियो एक ग़रीब लड़का था।
लियो रात को महल में आता है।
राजा: तुम्हारे हाथ तो ख़ाली हैं!
लियो एक मोमबत्ती जलाता है।
(कैमरा चारों तरफ़ घूमता है)
पूरा महल रोशनी से भर गया।
राजा: और बाकी पैसे?
लियो: बाकी आठ आने मैंने एक भूखे बच्चे को दे दिए।
राजा अपना मुकुट उतारता है।
राजा: महल रोशनी से भरा, और दिल दया से।
सब लियो के आगे सिर झुकाते हैं।`, `The king announced, whoever fills the whole palace with one coin will be the next king.
A rich boy brings grass for one coin.
It did not even fill a corner.
Everyone laughs.
Another boy brings soil for one coin.
The king shakes his head.
Leo was a poor boy.
Leo comes to the palace at night.
King: But your hands are empty!
Leo lights a candle.
(Camera orbits around)
The whole palace was filled with light.
King: And the rest of the money?
Leo: I gave the rest to a hungry child.
The king takes off his crown.
King: The palace is full of light, and your heart is full of kindness.
Everyone bows to Leo.`),
T('horror', 'वह स्टेशन जहाँ ट्रेन नहीं आती', 'The station without trains', `रात 11 बजे लियो रेलवे स्टेशन पर अकेला था।
बोर्ड पर लिखा था, आख़िरी ट्रेन 1987।
लियो बेंच पर बैठता है।
एक बूढ़ा आदमी उसके पास बैठता है।
बूढ़ा आदमी: किसका इंतज़ार कर रहे हो?
लियो: घर जाने वाली ट्रेन का।
बूढ़ा आदमी: मैं भी।
(कैमरा धीरे-धीरे पीछे हटता है)
अचानक ट्रेन की सीटी बजी!
धुएँ में से एक पुरानी ट्रेन आई।
ट्रेन में सब लोग चुप बैठे थे।
लियो ट्रेन में चढ़ने लगता है।
बूढ़ा आदमी लियो को पकड़ता है।
बूढ़ा आदमी: यह तुम्हारी ट्रेन नहीं है, बेटा।
बूढ़ा आदमी ट्रेन में चढ़ जाता है।
ट्रेन ग़ायब हो जाती है।
लियो अकेला खड़ा रह गया।
फ़ोन बजा।
माँ: बेटा, जहाँ हो वहीं रुको, मैं आ रही हूँ।`, `At 11 at night Leo was alone at the railway station.
The board said, last train 1987.
Leo sits on the bench.
An old man sits down next to him.
Old man: Who are you waiting for?
Leo: The train home.
Old man: So am I.
(Camera slowly zooms out)
Suddenly a train whistled!
An old train came out of the smoke.
Everybody on the train sat in silence.
Leo starts to climb onto the train.
The old man grabs Leo.
Old man: This is not your train, my child.
The old man climbs onto the train.
The train vanishes.
Leo stood there alone.
The phone rang.
Mom: Stay where you are, my child, I am coming.`),
T('family', 'बारिश जो सिर्फ़ मुझ पर गिरती है', 'The rain that falls only on me', `लियो जहाँ भी जाता है, उस पर बारिश होती है।
बाकी सब धूप में रहते हैं।
कोई उसके पास नहीं आता।
लियो छाता लेकर अकेला बैठता है।
ज़ारा: क्या मैं तुम्हारे छाते में आ सकती हूँ?
लियो: तुम भीग जाओगी।
ज़ारा: मुझे बारिश पसंद है।
लियो पहली बार हँसता है।
एक दिन शहर में भयानक आग लग गई।
सब लोग भागते हैं।
लोग: बचाओ! पानी कहाँ है?
लियो आग की तरफ़ दौड़ता है।
(कैमरा उसके पीछे-पीछे चलता है)
बारिश लियो के साथ-साथ आई।
आग बुझ गई।
सब लोग ताली बजाते हैं।
ज़ारा: तुम्हारी मुसीबत ही तुम्हारी ताक़त थी।
उस दिन पहली बार लियो के ऊपर इंद्रधनुष निकला।`, `Wherever Leo goes, it rains on him.
Everybody else is in the sun.
Nobody comes near him.
Leo sits alone with an umbrella.
Zara: May I come under your umbrella?
Leo: You will get wet.
Zara: I like the rain.
Leo laughs for the first time.
One day a terrible fire broke out in the city.
Everybody runs.
People: Help! Where is the water?
Leo runs towards the fire.
(Camera follows from behind)
The rain came along with Leo.
The fire went out.
Everyone claps.
Zara: Your trouble was your power.
That day a rainbow stood over Leo for the first time.`),
T('power', 'दुनिया का सबसे डरपोक हीरो', 'The most cowardly hero', `लियो को हर चीज़ से डर लगता था।
लियो चूहे से भी डरकर भागता है।
सब उसका मज़ाक उड़ाते हैं।
पर लियो के पास एक राज़ था।
वह जितना डरता, उतना तेज़ भागता।
एक दिन गुंडे बैंक लूटते हैं।
गुंडा: कोई नहीं हिलेगा!
लियो डर से काँपता है।
लियो बिजली की तरह भागता है।
(कैमरा तेज़ी से घूमता है)
लियो सब बंदूकें छीन लेता है।
गुंडे हैरान रह जाते हैं।
पुलिस गुंडों को पकड़ लेती है।
पुलिस: तुम्हें डर नहीं लगा?
लियो: बहुत लगा! इसीलिए तो जीता!
सब हँसते हैं।
लियो: बहादुर वह नहीं जो डरता नहीं। बहादुर वह है जो डरकर भी आगे जाता है।`, `Leo was afraid of everything.
Leo even runs away from a mouse.
Everyone laughs at him.
But Leo had a secret.
The more he was scared, the faster he ran.
One day gangsters rob a bank.
Gangster: Nobody moves!
Leo shivers with fear.
Leo runs like lightning.
(Camera whip pan)
Leo snatches all the guns.
The gangsters are shocked.
The police catch the gangsters.
Police: Were you not afraid?
Leo: Very! That is why I won!
Everyone laughs.
Leo: Brave is not who has no fear. Brave is who goes on anyway.`),
T('family', 'माँ की आवाज़ वाला तोता', "The parrot with Mom's voice", `लियो के पास एक तोता था।
वह तोता माँ की आवाज़ में बोलता था।
तोता: बेटा, खाना खा लिया?
लियो मुस्कुराता है।
माँ को गए एक साल हो चुका था।
एक रात तोता पिंजरे से उड़ गया।
लियो रोता है।
लियो जंगल में उसे ढूँढता है।
(ड्रोन शॉट)
लियो रास्ता भूल गया।
चारों तरफ़ अँधेरा था।
तभी एक आवाज़ आई।
तोता: बेटा, इधर आओ।
लियो आवाज़ के पीछे चलता है।
(कैमरा उसके पीछे-पीछे चलता है)
तोता उसे घर के दरवाज़े तक ले आया।
तोता: अब सो जाओ, मैं यहीं हूँ।
लियो आसमान की तरफ़ देखता है।
एक तारा ज़ोर से चमका।`, `Leo had a parrot.
The parrot spoke with his mom's voice.
Parrot: Did you eat, my child?
Leo smiles.
Mom had been gone for a year.
One night the parrot flew out of its cage.
Leo cries.
Leo searches for it in the forest.
(Drone shot)
Leo lost his way.
It was dark everywhere.
Then a voice came.
Parrot: Come this way, my child.
Leo follows the voice.
(Camera follows from behind)
The parrot led him to the door of his house.
Parrot: Sleep now, I am right here.
Leo looks up at the sky.
One star shone very bright.`),
T('survive', 'सौ दरवाज़े', 'One hundred doors', `लियो की आँख एक सफ़ेद कमरे में खुली।
सामने 100 दरवाज़े थे।
आवाज़: सिर्फ़ एक दरवाज़ा घर जाता है।
लियो पहला दरवाज़ा खोलता है।
अंदर एक शेर दहाड़ता है!
लियो दरवाज़ा बंद कर देता है।
लियो दूसरा दरवाज़ा खोलता है।
अंदर समुद्र था।
लियो तैरकर वापस आता है।
तीसरे दरवाज़े में सोने का ढेर था।
लियो सोना देखता है।
लियो: यह घर नहीं है।
लियो थककर बैठ जाता है।
लियो आँखें बंद करता है।
उसे माँ के खाने की ख़ुशबू आई।
(कैमरा धीरे-धीरे ज़ूम करता है)
लियो बिना देखे एक दरवाज़े की तरफ़ चलता है।
लियो दरवाज़ा खोलता है।
माँ: आ गए? खाना ठंडा हो रहा था।
लियो माँ को गले लगाता है।`, `Leo opened his eyes in a white room.
There were 100 doors in front of him.
Voice: Only one door leads home.
Leo opens the first door.
Inside a lion roars!
Leo closes the door.
Leo opens the second door.
Inside was the sea.
Leo swims back.
Behind the third door lay a heap of gold.
Leo looks at the gold.
Leo: This is not home.
Leo sits down, exhausted.
Leo closes his eyes.
He smelled his mom's food.
(Camera slowly zooms in)
Leo walks to a door without looking.
Leo opens the door.
Mom: There you are. The food was getting cold.
Leo hugs Mom.`),
T('survive', 'बर्फ़ के नीचे का गाँव', 'The village under the ice', `उत्तरी ध्रुव पर लियो अकेला चल रहा था।
बर्फ़ीला तूफ़ान आ गया।
(कैमरा हिलता है)
बर्फ़ टूट गई और लियो नीचे गिर गया।
लियो बर्फ़ की गुफ़ा में उठता है।
दूर एक रोशनी थी।
वहाँ एक पूरा गाँव था!
बर्फ़ के लोग लियो को घूरते हैं।
बूढ़ा आदमी: ऊपर की दुनिया कैसी है?
लियो: वहाँ सूरज है, फूल हैं, समुद्र है।
सब लोग हैरान हो जाते हैं।
बूढ़ा आदमी: हम हज़ार साल से डरकर यहीं छिपे हैं।
लियो: चलो, मैं तुम्हें सूरज दिखाता हूँ।
लियो गैंती से बर्फ़ तोड़ता है।
(कैमरा नीचे से ऊपर जाता है)
धूप की पहली किरण अंदर आई।
एक छोटी लड़की धूप को छूती है।
सब लोग नाचते हैं।`, `Leo was walking alone at the north pole.
A snowstorm came.
(Camera shakes)
The ice broke and Leo fell down.
Leo gets up in an ice cave.
There was a light far away.
There was a whole village!
The ice people stare at Leo.
Old man: What is the world above like?
Leo: There is the sun, there are flowers, there is the sea.
Everyone is surprised.
Old man: We have been hiding here in fear for a thousand years.
Leo: Come, I will show you the sun.
Leo breaks the ice with a pickaxe.
(Camera rises up)
The first ray of sunlight came in.
A little girl touches the sunlight.
Everyone dances.`),
T('fight', 'मगरमच्छ का वादा', "The crocodile's promise", `नदी के उस पार लियो का स्कूल था।
पर नदी में एक मगरमच्छ रहता था।
लियो रोज़ बेड़े पर नदी पार करता था।
एक दिन बेड़ा टूट गया।
लियो नदी में गिर जाता है।
मगरमच्छ लियो की तरफ़ आता है।
(कैमरा तेज़ी से ज़ूम करता है)
लियो: मुझे मत खाओ! मुझे स्कूल जाना है!
मगरमच्छ: मुझे भी पढ़ना सिखाओगे?
लियो हैरान रह जाता है।
लियो रोज़ नदी किनारे किताब पढ़ता है।
मगरमच्छ ध्यान से सुनता है।
एक रात बाढ़ आ गई।
गाँव वाले: बचाओ!
मगरमच्छ एक-एक करके सबको पीठ पर बैठाकर बचाता है।
(ड्रोन शॉट)
लियो: यह तुमने कहाँ से सीखा?
मगरमच्छ: तीसरे पाठ से। दोस्त वही जो मुसीबत में काम आए।
सब गाँव वाले ताली बजाते हैं।`, `Leo's school was on the other side of the river.
But a crocodile lived in the river.
Every day Leo crossed the river on a raft.
One day the raft broke.
Leo falls into the river.
The crocodile comes towards Leo.
(Camera zooms in fast)
Leo: Don't eat me! I have to go to school!
Crocodile: Will you teach me to read too?
Leo is surprised.
Every day Leo reads a book by the river.
The crocodile listens carefully.
One night the flood came.
Villagers: Help!
The crocodile carries everybody to safety on its back.
(Drone shot)
Leo: Where did you learn that?
Crocodile: From lesson three. A friend is who helps in trouble.
All the villagers clap.`)];
