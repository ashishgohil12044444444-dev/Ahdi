# 2D Animation Shorts — पूरा Analysis + 10 Characters

दो reference videos देखे गए:

| | Video 1 – "Why Millions Cheer A Real Killer" | Video 2 – "How He Won the Impossible Medal Twice" |
|---|---|---|
| लंबाई | 105.5 सेकंड | 85.4 सेकंड |
| Resolution | 480×854 (9:16) | 720×1280 (9:16) |
| FPS | 24 | 23.98 |
| Bitrate | ~1 Mbps (download में compress हुआ) | ~1.1 Mbps |
| Narration | 288 शब्द ≈ **165 शब्द/मिनट** | 234 शब्द ≈ **166 शब्द/मिनट** |
| Genre | Wild-West बदले की सच्ची कहानी (Pistol Pete) | सच्चा hero, principal + डूबते आदमी को बचाना |

> Method: दोनों videos के हर सेकंड का contact sheet, कई हिस्सों का **frame-by-frame** (24 fps के हर frame) strip,
> Whisper से word-timing वाला transcript, और optical-flow से हर shot की camera movement नापी गई।

---

## 1. कहानी कैसे बनाई गई है (Story Formula)

दोनों videos बिल्कुल एक ही ढांचे पर चलते हैं:

| हिस्सा | समय | Video 1 | Video 2 |
|---|---|---|---|
| **Hook** (सबसे चौंकाने वाला पल, पहली line में) | 0–3 s | "Six men ride up to the farm and shoot a man dead." | "He walks straight toward a gunman while everyone else runs the other way." |
| **Stakes / नंबर** | 3–20 s | "His **eight**-year-old son watches" | "a **16**-year-old … holding **15** kids … already shot **two**" |
| **वादा / मकसद** | | बूढ़े पड़ोसी की कसम: "avenge your father" | "If you need a hostage, you have the principal now" |
| **Training / बढ़त** | | "practices every day for years", "At 15 … outshoots every one of them" | "For 40 minutes the principal talks" |
| **Escalation (countdown)** | | "Two down, four to go… Three down… Five down. One left." | मांगें → police अंदर → rifle छीनी |
| **Climax** | | Saloon: "Five shots. Three men hit the floor." | "All 15 kids are safe" |
| **Twist / Flashback** | | "he's still standing. All six are dead." | "But it's not the first time…" 28 साल पहले समुद्र वाला बचाव |
| **Reveal + आज से जोड़** | आखिरी 10 s | आज वही आदमी Oklahoma State का mascot "Pistol Pete" | "Only six people have ever won it twice. His name was Dan Stockwell." |

**Writing के नियम जो साफ दिखते हैं:**
- हमेशा **present tense** ("He walks", "The boy turns") — सुनने वाला उसी पल में रहता है।
- वाक्य बहुत छोटे: 2–10 शब्द। कई वाक्य सिर्फ 2–3 शब्द ("Too slow." "Both drop." "The man lives.")।
- **हर वाक्य = एक नया shot।** Narration ही shot list है।
- संख्याएँ बार-बार (8 साल, 15 साल, 6 आदमी, 40 मिनट, 15 बच्चे, 28 साल) — दिमाग में चिपकती हैं।
- किरदार की एक-एक line की dialogue ("Go home kid!", "You came all this way to die, kid?") अलग आवाज़ में।
- नाम आखिर में reveal — पूरी video में "the kid", "the principal"; नाम/पहचान आखिरी punch है।
- Ending में "today/आज" वाला connection → share करने का मन होता है।

---

## 2. Camera कैसे हिलता है (frame-by-frame देखा गया)

**सबसे ज़रूरी खोज:** ज़्यादातर "cuts" असल में cut नहीं हैं। Video 1 में हर 1–3 सेकंड पर नया दृश्य आता है,
लेकिन hard-cut detector को पूरी 105 s में सिर्फ ~11 hard cuts मिले। बाकी transitions **camera move के अंदर** छुपे हैं।

उदाहरण (Video 1, 3.0 s → 5.5 s, 60 frames देखे):
1. Frame 0–10: पिता खड़ा, गोली लगती है, पीछे गिरता है।
2. Frame 11–24: camera आगे **dolly** करता है, गिरे हुए शरीर के ऊपर से निकलता है।
3. Frame 24–40: बिना cut के porch तक पहुंचता है जहाँ बेटा खड़ा है।
4. Frame 40–60: धीमा **push-in** बच्चे के डरे चेहरे पर, हाथ मुंह पर।
→ यह एक ही लगातार "one-take" है जो तीन वाक्यों को cover करता है।

Optical-flow से नापी गई camera भाषा:

| Move | कहाँ इस्तेमाल | असर |
|---|---|---|
| **धीमा push-in (zoom in)** | लगभग 70% shots का default | तनाव धीरे-धीरे बढ़ता है, still image भी ज़िंदा लगती है |
| **Pull-out** | Time-jump / नतीजा दिखाना (ghoda दौड़ता, स्कूल के बाहर बच्चे) | राहत / दुनिया बड़ी दिखाना |
| **Dolly-through transition** | एक दृश्य से दूसरे में बिना cut | लगातार बहाव, retention ऊपर |
| **Low angle** | Colonel, killer, बड़ा principal | ताकत / खतरा |
| **POV gun-to-lens** | बच्चा revolver सीधे camera की ओर | सबसे strong thumbnail-जैसा frame |
| **Over-the-shoulder + foreground blur** | बूढ़े आदमी की कसम, gunman vs principal | Depth, असली lens जैसा rack-focus |
| **Extreme close-up (आंखें)** | "Now he goes hunting", "to find" | फैसले वाला पल |
| **Top-down** | Funeral, कब्र | बदलाव / ठहराव |
| **Wide silhouette sunset** | "He rides for days" | समय बीतना |
| **Micro-shake / flash** | गोली चलने पर, पानी के अंदर | Action का झटका |

Character animation (frame-by-frame): सब कुछ 24 fps पर full motion है (traditional 2D की तरह "on 2s" नहीं) —
होंठ हर शब्द पर हिलते हैं (lip-sync), आंखें झपकती हैं, सांस से कंधे हिलते हैं, कपड़े/बाल हल्के हिलते हैं।

---

## 3. Visual Style और Quality

- **Line art:** मोटी काली ink line (थोड़ी कांपती हुई, हाथ से बनी जैसी), हर shape का outline।
- **Skin:** पूरी तरह **गुलाबी/salmon** (#F4A3AE के आसपास) — असली skin tone नहीं, style का signature।
- **Shading:** एक ही flat छाया tone, hard edge (cel shading), रोशनी ज़्यादातर एक तरफ से।
- **Texture:** कपड़ों पर छोटी-छोटी hatch lines, चेहरे पर freckles, गालों पर लाल blush ovals, बूढ़ों पर झुर्रियों की लाइनें।
- **आंखें:** बड़ी सफेद आंख + मोटी ऊपरी पलक; बूढ़ों में छोटी काली बिंदी, जवानों में नीली iris।
- **Color grading:** गर्म sunset orange/pink बनाम ठंडी नीली छाया (complementary)। हर scene का एक mood color।
- **Background:** painterly, गहराई के साथ (depth-of-field blur), characters से कम detail।
- **Captions:** 1–3 शब्द एक बार में, पीला (#F5D020) मोटा rounded sans font + गहरा outline, नीचे से ~20% ऊपर,
  2 frames में fade-in, बोले गए शब्द के साथ बिल्कुल sync।
- **Quality:** Artwork का detail level ऊँचा है (texture, lighting), लेकिन downloaded file low-bitrate है।
  हर shot में किरदार का design ज़रा-सा बदलता है (बाल, कपड़ों के निशान) — यह **AI image + AI image-to-video**
  pipeline का साफ निशान है। ये videos हाथ से code/animate नहीं किए गए; ये AI tools से generate होकर
  edit किए गए हैं (fluid 24fps motion, "उड़ता" camera, consistent painterly lighting इसी के लक्षण हैं)।

### इसी तरह की video बनाने का pipeline
1. Script (ऊपर का formula, 150–290 शब्द, present tense) → हर वाक्य एक shot।
2. Character sheet (नीचे वाले 10 characters reference की तरह) → हर shot में वही character।
3. हर shot का एक still image (style reference के साथ)।
4. Image-to-video, 3–5 s clips, prompt में camera move लिखें: "slow push-in", "dolly over the body to the porch"।
5. Voiceover (~165 शब्द/मिनट, गंभीर documentary आवाज़) + हल्का background score + gunshot/wind SFX।
6. Edit: हर 1.5–3 s पर नया visual, word-by-word पीले captions, आखिर में reveal।

---

## 4. 10 Characters (इसी style में, Green Background)

सारे characters **pure code (SVG)** से बने हैं — कोई AI image नहीं। हर हिस्सा (हाथ, आंख, मुंह, कपड़ा) अलग function है,
इसलिए आगे इन्हें animate करना (आंख झपकाना, मुंह हिलाना, हाथ उठाना) आसान है।

| # | फ़ाइल | किरदार | Pose / Expression |
|---|---|---|---|
| 1 | `01_elias_old_farmer` | बूढ़ा किसान, straw hat, overalls | डरा हुआ, मुंह खुला |
| 2 | `02_tommy_farm_boy` | 9 साल का सुनहरे बालों वाला लड़का, suspenders, नंगे पैर | सहमी आंखें, मुट्ठी बंद |
| 3 | `03_harlan_principal` | भारी-भरकम principal, चश्मा, मूंछ, टाई | दोनों हाथ ऊपर "शांत रहो" |
| 4 | `04_jesse_gunslinger` | जवान cowboy, hat, bandana, gun belt | ठंडी नज़र, हाथ holster पर |
| 5 | `05_bruno_police_officer` | मोटा police officer, cap, badge | कमर पर हाथ, चिल्लाता हुआ |
| 6 | `06_mina_student` | Teen लड़की, काले bob बाल, purple jacket | हैरान, "O" मुंह |
| 7 | `07_silas_black_hat` | Villain, काली टोपी, लंबा coat, पतली मूंछ | smirk, हाथ में revolver |
| 8 | `08_rose_grandmother` | दादी, जूड़ा, चश्मा, शॉल, फूलों वाली dress | मुस्कुराती, हाथ जोड़े |
| 9 | `09_brandt_colonel` | Colonel, बड़ी सफेद मूंछ, epaulettes, sash, medals | Salute |
| 10 | `10_ole_fisherman` | मछुआरा, लाल beanie, दाढ़ी, पीला raincoat | जीत की मुट्ठी, हाथ में मछली |

### Files
- `png/NN_name.png` — 1080×1920 (9:16), **#00FF00 green screen** background
- `png/NN_name_alpha.png` — वही, transparent background (green key की ज़रूरत नहीं)
- `svg/` — vector source (किसी भी size पर बिना blur के)
- `character_sheet.png` — सारे 10 एक साथ

### कोड कैसे काम करता है (कितनी detail में)
- `toolkit.py` — primitives: smooth Bézier curves (Catmull-Rom), limb "tube" geometry, cel-shade (shape को
  clip करके offset copy से छाया), random hatch texture, आंख/भौंह/नाक/मुंह/कान/हाथ/जूते के अलग-अलग प्रकार,
  blush, freckles, झुर्रियाँ, stubble। एक SVG filter पूरी drawing की lines को हल्का कंपाता है (hand-drawn feel)
  और print-जैसा grain डालता है।
- `parts.py` — legs, torso, arm (कंधा→कोहनी→कलाई skeleton से), neck, head, बाल के spikes/fringe, cast shadow।
- `characters.py` + `more_characters.py` — हर character का अपना function (शरीर का आकार, कपड़े, pose, चेहरा, props)।
- `render.js` — headless Chromium से SVG → PNG।

```bash
cd characters
python3 characters.py        # svg/ बनाता है
node render.js               # png/ बनाता है
python3 sheet.py             # character_sheet.png
```

नया expression बनाना हो तो function में सिर्फ एक शब्द बदलें, जैसे `mouth(..., 'scared')` → `'grin'`,
`eye(..., 'dot')` → `'closed'`, या `brow(..., 'worried')` → `'angry'`।
