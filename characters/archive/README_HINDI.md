# अंधेरे का आर्काइव — Part 1: Character Assets

Style: डार्क 2D — मोटा काला outline, neon cyan rim-light + orange key-light, हल्की film grain.
सारे characters code (SVG) से बने हैं, original design हैं।

## फ़ाइलें (`png/`)
सबका canvas एक जैसा है (Rudra / Mirror-Man / Signal-Girl: 1080×1920, Shunya: 1080×1080), इसलिए layers बिना alignment के सीधे stack होते हैं।

| Character | Full (green #00FF00) | Transparent | Rig layers |
|---|---|---|---|
| **आयरन रुद्र** | `rudra_full.png` | `rudra_full_alpha.png` | `rudra_layer_*.png` — coat_back → legs → body → coat_front → arm_hang → arm_scan → scanband → head → hair → eyes_* → jaw_* (इसी order में नीचे से ऊपर) |
| **शून्य** (सेल #00) | `shunya_1_sleeping … 5_grin.png` | `*_alpha.png` | `shunya_layer_base.png` + `shunya_layer_eyes_{closed,half,open,narrow}.png` + `shunya_layer_mouth_{line,flat,smirk,grin}.png` |
| **मिरर-मैन** (#09) | `mirror_man.png`, `mirror_man_broken_mask.png` | `*_alpha.png` | `mirror_man_layer_falling_shards.png` (slow-mo में गिरते टुकड़े) |
| **सिग्नल-गर्ल** (#17) | `signal_girl.png` | `signal_girl_alpha.png`, `signal_girl_no_waves_alpha.png` | `signal_girl_layer_signal_waves.png` (pulse/loop करें) |

Rudra swaps:
- **Eyes:** `stern` (default), `angry`, `wide` (11-सेकंड वाला reveal), `blink`
- **Jaw (lip-sync):** `closed`, `talk`, `grit`
- **Scan-band:** `scanband` (cyan scan), `scanband_ok` (green beep), `scanband_alert` (red)

Rig layers में grain नहीं है। Grain पूरे frame पर editor में एक बार डालें, ताकि वह हर layer पर अलग-अलग न नाचे।

`sheets/model_sheet.png` में चारों characters हैं, और `sheets/rudra_rig_sheet.png` में Rudra के सारे layers।

## Script के shots के लिए कौन-सा asset

| समय | Shot | Asset |
|---|---|---|
| 0:25–0:55 | Corridor tracking | Rudra full; `coat_front` layer पर हल्का sway loop, हर कदम पर `scanband` glow pulse |
| 0:55–1:45 | OTS, सेल #00 का काँच | Rudra: `scanband` → `scanband_ok`. शून्य: `1_sleeping` → `2_waking` → `3_stare` (आँखें धीरे खुलती हैं), "फिर आ गए, रुद्र?" पर `4_smirk` |
| 1:45–3:55 | Mirror-Man panels | `mirror_man.png` (prism वाले हाथ पर glow pulse); Rudra की lines पर `jaw_talk` / `jaw_closed` |
| 3:55–5:15 | टूटा mask close-up | `mirror_man_broken_mask.png` + `falling_shards` layer को नीचे slow-mo में ले जाएँ |
| 5:15–8:30 | Signal-Girl | `signal_girl_no_waves_alpha.png` + `signal_waves` layer scale/opacity loop; "TRAITOR" वाले हिस्से में Rudra पर `scanband_alert` |
| 8:30–9:20 | Slow push-in, काँच के पास | शून्य `5_grin`; "…और तुम पैदा हुए" पर Rudra `eyes_wide` + `jaw_closed` |
| 9:20–10:00 | Cut to black | शून्य `1_sleeping` (आँखें बंद), फिर "ARCHIVE SEALED" |

## दोबारा बनाना / बदलना
```bash
cd characters/archive
python3 archive_chars.py          # svg/
node render_dir.js svg png        # png/
python3 make_sheets.py && node render_dir.js sheets sheets
```
रंग बदलने हों तो `archive_chars.py` के ऊपर `CYAN`, `ORANGE`, `RED` बदलें। Expression के नाम `EYES_R`, `JAWS_R` और `S_EXPR` में हैं।

## Video: Part 1 (`video/`)
Animated video, 2:42, 1920×1080, 24 fps, Hindi आवाज़ + subtitles + background score + sound effects। पूरा code से बनता है:

```bash
cd characters/archive/video
pip install piper-tts faster-whisper   # free, local Hindi TTS (hi_IN pratham / rohan voices)
python3 voices.py <folder-with-piper-voices>   # audio/lines/*.wav + lines.json (lip-sync envelopes)
python3 bgs.py && node ../render_dir.js video/assets_svg video/assets
python3 sound.py                                # audio/mix.wav: score + SFX + voices, ducked
python3 render_video.py --workers 4             # andhere_ka_archive_part1.mp4
```
- `lines.py`: script के dialogues (speaker: VO / RUDRA / SHUNYA). Line बदलें, फिर voices.py दोबारा चलाएँ; timing अपने-आप adjust हो जाती है।
- `timeline.py`: shot list (कौन-सा shot, कौन-सी lines, pause)।
- `render_video.py`: हर shot का animation (`sh_<shot>` function); `--preview 12.5,40` से single frames देख सकते हैं।
- **Gemini आवाज़ (बेहतर):** `GEMINI_API_KEY` environment variable में key हो (या `x-goog-api-key` header वाला network secret), तो `python3 gemini_voices.py` चलाएँ (voices.py की जगह), फिर `python3 sound.py && python3 render_video.py --workers 4`।
- आवाज़ें TTS हैं (robotic लग सकती हैं)। असली voice actor की recording `audio/lines/NN.wav` में रखकर `sound.py` + `render_video.py` चलाएँ, lip-sync उसी से बनेगा।
