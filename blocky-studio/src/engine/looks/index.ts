// Look presets: sky + fog + light rig + post chain. One look per shot. Values are tuned by the comparison loop.
import * as THREE from "three";
import { Registry } from "../core/registry";
import type { PostParams } from "../post/pipeline";
import { buildSky, type SkyParams } from "./sky";

export type LookPreset = {
  sky: SkyParams;
  fog: { color: string; density: number };
  lights: {
    hemi: { sky: string; ground: string; intensity: number };
    /** direction the key light comes FROM */
    key: { color: string; intensity: number; from: [number, number, number]; shadow?: boolean };
  };
  post: PostParams;
};
export const looks = new Registry<LookPreset>("look");

/** DAY_COOL as calibrated on reference frame f00490 (overcast-cool variant: soft key, strong sky fill). */
looks.add("DAY_COOL", {
  sky: { top: "#cfdef7", horizon: "#c2d2ec", gradientHeight: 0.35, haze: "#c2d2ec", hazeHeight: 0.02, cloudLight: "#ffffff", cloudDark: "#c0c8d8", cloudCover: 0, cloudScale: 1, cloudSeed: 0 },
  fog: { color: "#c0cae4", density: 0.0045 },
  lights: { hemi: { sky: "#f1eef6", ground: "#9a959e", intensity: 1.42 }, key: { color: "#ffffff", intensity: 0.86, from: [-0.3, 1, 0.8], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.25, radius: 0.6, threshold: 0.9 }, grade: { saturation: 1, contrast: 1, lift: [0, 0, 0], gain: [1, 1, 1], gamma: 1, vignette: 0 } },
});

/** NIGHT_EMBER as calibrated on reference frame f01779 (62.5 composite): warm key from the camera side, maroon sky, no tone curve. */
looks.add("NIGHT_EMBER", {"sky": {"top": "#241312", "horizon": "#6a372c", "gradientHeight": 0.5, "haze": "#70392c", "hazeHeight": 0.03, "cloudLight": "#6a372c", "cloudDark": "#2a1614", "cloudCover": 0.2, "cloudScale": 1, "cloudSeed": 3}, "fog": {"color": "#5a2a1e", "density": 0.004}, "lights": {"hemi": {"sky": "#8a5a50", "ground": "#2a1410", "intensity": 1.1}, "key": {"color": "#ffc49a", "intensity": 3.3, "from": [-0.35, 0.6, 0.8], "shadow": true}}, "post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.6, "radius": 0.85, "threshold": 0.9}, "ao": {"radius": 1.5, "intensity": 1}, "grade": {"saturation": 1.05, "contrast": 1.0, "lift": [0, 0, 0], "gain": [1.05, 0.97, 0.9], "gamma": 1, "vignette": 0}}});

/** DAY_SUN: hard-sun daylight as calibrated on the aerial reference frame f00050 (strong key, very thin haze). */
looks.add("DAY_SUN", {"sky": {"top": "#9a9db4", "horizon": "#a7afc9", "gradientHeight": 0.25, "haze": "#d5dff1", "hazeHeight": 0.035, "cloudLight": "#c4c8d6", "cloudDark": "#8c8fa6", "cloudCover": 0.55, "cloudScale": 1.2, "cloudSeed": 3}, "fog": {"color": "#c5cee0", "density": 8e-05}, "lights": {"hemi": {"sky": "#dfe6ff", "ground": "#9a948c", "intensity": 0.9}, "key": {"color": "#fff4e6", "intensity": 3, "from": [-0.8, 0.75, 0.35], "shadow": true}}, "post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.15, "radius": 0.6, "threshold": 0.95}, "grade": {"saturation": 1, "contrast": 1, "lift": [0, 0, 0], "gain": [1, 1, 1], "gamma": 1, "vignette": 0}}});

/** Starting values taken from the measured look data (reconstruction/data/lighting/looks.json). NOT yet calibrated
 *  against a reference frame: the two looks that were calibrated both needed large corrections from such values. */
looks.add("RAIN_OVERCAST", {"sky": {"top": "#868fa0", "horizon": "#9aa1b3", "gradientHeight": 0.5, "haze": "#9aa1b3", "hazeHeight": 0.03, "cloudLight": "#ffffff", "cloudDark": "#9aa1b3", "cloudCover": 0.0, "cloudScale": 1, "cloudSeed": 2}, "fog": {"color": "#8a93a4", "density": 0.02}, "lights": {"hemi": {"sky": "#aab4c6", "ground": "#70757f", "intensity": 1.6}, "key": {"color": "#dfe6f2", "intensity": 0.6, "from": [0.2, 1, 0.5], "shadow": false}}, "post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.1, "radius": 0.5, "threshold": 1.0}, "ao": {"radius": 1.0, "intensity": 0.8}, "grade": {"saturation": 0.85, "contrast": 0.8, "lift": [0, 0, 0], "gain": [1, 1, 1], "gamma": 1, "vignette": 0}}});
looks.add("FIRE_WARM", {"sky": {"top": "#e8a590", "horizon": "#f2c8a8", "gradientHeight": 0.5, "haze": "#f2c8a8", "hazeHeight": 0.03, "cloudLight": "#ffffff", "cloudDark": "#f2c8a8", "cloudCover": 0.2, "cloudScale": 1, "cloudSeed": 2}, "fog": {"color": "#c98a78", "density": 0.004}, "lights": {"hemi": {"sky": "#e8a590", "ground": "#5a2a26", "intensity": 0.55}, "key": {"color": "#ffd9b8", "intensity": 1.7, "from": [0.4, 0.77, 0.5], "shadow": true}}, "post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.45, "radius": 0.7, "threshold": 0.9}, "ao": {"radius": 1.5, "intensity": 1}, "grade": {"saturation": 1.15, "contrast": 1.0, "lift": [0, 0, 0], "gain": [1.12, 1.0, 0.88], "gamma": 1, "vignette": 0}}});
looks.add("PEACH_HIGHKEY", {"sky": {"top": "#f4c2a2", "horizon": "#fdeedd", "gradientHeight": 0.5, "haze": "#fdeedd", "hazeHeight": 0.03, "cloudLight": "#ffffff", "cloudDark": "#fbe2c5", "cloudCover": 0.15, "cloudScale": 1, "cloudSeed": 2}, "fog": {"color": "#f8dcc8", "density": 0.003}, "lights": {"hemi": {"sky": "#fff2e6", "ground": "#b89a8c", "intensity": 2.2}, "key": {"color": "#ffe2c4", "intensity": 3.0, "from": [-0.6, 0.5, 0.5], "shadow": true}}, "post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.4, "radius": 0.9, "threshold": 0.92}, "ao": {"radius": 1.5, "intensity": 1}, "grade": {"saturation": 0.92, "contrast": 1.0, "lift": [0, 0, 0], "gain": [1.04, 1.0, 0.95], "gamma": 1, "vignette": 0}}});
looks.add("DUSK_MAGENTA", {"sky": {"top": "#b784a3", "horizon": "#cd91aa", "gradientHeight": 0.5, "haze": "#cd91aa", "hazeHeight": 0.03, "cloudLight": "#ffffff", "cloudDark": "#cd91aa", "cloudCover": 0.15, "cloudScale": 1, "cloudSeed": 2}, "fog": {"color": "#b88aa2", "density": 0.003}, "lights": {"hemi": {"sky": "#b98aa8", "ground": "#3a1c22", "intensity": 0.8}, "key": {"color": "#ffb49a", "intensity": 1.2, "from": [0.6, 0.21, 0.6], "shadow": true}}, "post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.3, "radius": 0.6, "threshold": 1.0}, "ao": {"radius": 1.5, "intensity": 1}, "grade": {"saturation": 1.1, "contrast": 1.0, "lift": [0, 0, 0], "gain": [1.0, 0.95, 0.98], "gamma": 1, "vignette": 0}}});
looks.add("INTERIOR_NEUTRAL", {"sky": {"top": "#cfd9e6", "horizon": "#e6ecf2", "gradientHeight": 0.5, "haze": "#e6ecf2", "hazeHeight": 0.03, "cloudLight": "#ffffff", "cloudDark": "#e6ecf2", "cloudCover": 0.0, "cloudScale": 1, "cloudSeed": 2}, "fog": {"color": "#d8d0c8", "density": 0.0005}, "lights": {"hemi": {"sky": "#cfc6bc", "ground": "#6b5a4c", "intensity": 0.9}, "key": {"color": "#fff0dc", "intensity": 2.5, "from": [-0.8, 0.64, 0.25], "shadow": true}}, "post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.25, "radius": 0.6, "threshold": 1.0}, "ao": {"radius": 1.2, "intensity": 1.2}, "grade": {"saturation": 1.0, "contrast": 1.0, "lift": [0, 0, 0], "gain": [1.05, 1.0, 0.92], "gamma": 1, "vignette": 0}}});

/** "Rocky": a school day indoors: warm sun through the windows (from -X), bright sky fill */
looks.add("SCHOOL_DAY", { sky: { top: "#8fb8e8", horizon: "#d8e6f4", gradientHeight: 0.35, haze: "#e8eef4", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#c8d4e4", cloudCover: 0.3, cloudScale: 1.2, cloudSeed: 4 },
  fog: { color: "#dce4ec", density: 0.0018 },
  lights: { hemi: { sky: "#f4f2ec", ground: "#a89c8a", intensity: 1.55 }, key: { color: "#ffe6c4", intensity: 2.6, from: [-1, 0.55, 0.25], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.22, radius: 0.6, threshold: 0.92 }, ao: { radius: 1.4, intensity: 0.9 }, grade: { saturation: 1.05, contrast: 1.02, lift: [0, 0, 0], gain: [1.02, 1, 0.97], gamma: 1, vignette: 0.15 } } });
/** "Rocky": a sunny morning outside the school */
looks.add("SCHOOL_MORNING", { sky: { top: "#6fa4e0", horizon: "#cfe2f2", gradientHeight: 0.3, haze: "#e6eef4", hazeHeight: 0.035, cloudLight: "#ffffff", cloudDark: "#b8c8dc", cloudCover: 0.35, cloudScale: 1.3, cloudSeed: 7 },
  fog: { color: "#d4e0ec", density: 0.0012 },
  lights: { hemi: { sky: "#e8eefa", ground: "#9a8e78", intensity: 1.2 }, key: { color: "#fff0d8", intensity: 2.8, from: [-0.7, 0.6, 0.6], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.2, radius: 0.6, threshold: 0.93 }, ao: { radius: 1.5, intensity: 0.9 }, grade: { saturation: 1.08, contrast: 1.03, lift: [0, 0, 0], gain: [1.02, 1, 0.96], gamma: 1, vignette: 0.12 } } });

/** "Rocky": a bedroom at night: deep blue fill, a weak moonlight key; the lamp and the hall light do the rest */
looks.add("NIGHT_ROOM", { sky: { top: "#050a1a", horizon: "#16224a", gradientHeight: 0.4, haze: "#16224a", hazeHeight: 0.03, cloudLight: "#2a3a6a", cloudDark: "#0a1020", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#0a1024", density: 0.002 },
  lights: { hemi: { sky: "#5a6ab0", ground: "#22223a", intensity: 0.95 }, key: { color: "#8aa4e8", intensity: 0.35, from: [0.2, 0.8, -0.6], shadow: false } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.5, radius: 0.8, threshold: 0.82 }, ao: { radius: 1.4, intensity: 1 }, grade: { saturation: 0.95, contrast: 1.05, lift: [0.01, 0.012, 0.03], gain: [0.95, 0.98, 1.08], gamma: 1, vignette: 0.3 } } });
/** "Rocky": dawn on the rooftop: a low golden sun, warm haze */
looks.add("DAWN_GOLD", { sky: { top: "#5a7ab8", horizon: "#f4b070", gradientHeight: 0.45, haze: "#f8c890", hazeHeight: 0.06, cloudLight: "#ffd8a8", cloudDark: "#b87a6a", cloudCover: 0.35, cloudScale: 1.4, cloudSeed: 5 },
  fog: { color: "#e8b890", density: 0.0035 },
  lights: { hemi: { sky: "#f0c8a8", ground: "#6a4a3a", intensity: 1.0 }, key: { color: "#ffb870", intensity: 3.0, from: [-0.8, 0.28, -0.5], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.4, radius: 0.8, threshold: 0.85 }, ao: { radius: 1.5, intensity: 1 }, grade: { saturation: 1.12, contrast: 1.04, lift: [0.01, 0, 0], gain: [1.06, 0.98, 0.9], gamma: 1, vignette: 0.18 } } });
/** "Rocky": the washroom: cold, greenish, hard light */
looks.add("WASHROOM_COLD", { sky: { top: "#9ab0b8", horizon: "#c8d4d8", gradientHeight: 0.4, haze: "#c8d4d8", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#c8d4d8", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#a8b8bc", density: 0.002 },
  lights: { hemi: { sky: "#dcecf0", ground: "#6a7a78", intensity: 0.85 }, key: { color: "#e0f0f4", intensity: 0.8, from: [0.3, 1, -0.4], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.3, radius: 0.7, threshold: 0.88 }, ao: { radius: 1.4, intensity: 1.1 }, grade: { saturation: 0.82, contrast: 1.08, lift: [0, 0.01, 0.01], gain: [0.94, 1.0, 1.0], gamma: 1, vignette: 0.28 } } });
/** "Rocky": the college at mid-morning: crisp and bright */
looks.add("COLLEGE_DAY", { sky: { top: "#4a8ae0", horizon: "#c8e0f4", gradientHeight: 0.3, haze: "#e0ecf4", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#b8c8dc", cloudCover: 0.4, cloudScale: 1.3, cloudSeed: 9 },
  fog: { color: "#d0dcea", density: 0.001 },
  lights: { hemi: { sky: "#eef2fa", ground: "#8a8478", intensity: 1.25 }, key: { color: "#fff6e8", intensity: 2.9, from: [0.6, 0.75, 0.5], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.2, radius: 0.6, threshold: 0.93 }, ao: { radius: 1.5, intensity: 0.9 }, grade: { saturation: 1.1, contrast: 1.05, lift: [0, 0, 0], gain: [1, 1, 1], gamma: 1, vignette: 0.1 } } });

/** "Aetheris": the sky city in clear gold-white light */
looks.add("AETHER_DAY", { sky: { top: "#3a78d0", horizon: "#e8dcc8", gradientHeight: 0.38, haze: "#fff2dc", hazeHeight: 0.05, cloudLight: "#ffffff", cloudDark: "#d8c8c0", cloudCover: 0.3, cloudScale: 1.5, cloudSeed: 12 },
  fog: { color: "#efe6da", density: 0.0011 },
  lights: { hemi: { sky: "#f4f0ff", ground: "#a89a88", intensity: 1.2 }, key: { color: "#fff2dc", intensity: 3.1, from: [0.5, 0.8, 0.55], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.3, radius: 0.7, threshold: 0.92 }, ao: { radius: 1.5, intensity: 0.9 }, grade: { saturation: 1.08, contrast: 1.04, lift: [0, 0, 0.01], gain: [1.03, 1.0, 0.97], gamma: 1, vignette: 0.12 } } });
/** "Aetheris": dawn over the clouds, warm and hazy */
looks.add("AETHER_DAWN", { sky: { top: "#4a5a9a", horizon: "#ffb880", gradientHeight: 0.5, haze: "#ffd0a0", hazeHeight: 0.08, cloudLight: "#ffe0c0", cloudDark: "#b0789a", cloudCover: 0.4, cloudScale: 1.4, cloudSeed: 4 },
  fog: { color: "#f0c8a8", density: 0.0012 },
  lights: { hemi: { sky: "#ffd8c0", ground: "#6a5a6a", intensity: 1.05 }, key: { color: "#ffc080", intensity: 3.0, from: [-0.7, 0.35, -0.6], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.45, radius: 0.8, threshold: 0.84 }, ao: { radius: 1.5, intensity: 1 }, grade: { saturation: 1.12, contrast: 1.05, lift: [0.01, 0, 0.01], gain: [1.06, 0.98, 0.94], gamma: 1, vignette: 0.18 } } });
/** "Aetheris": the Under-Silt: dim, ash-grey, rust and lantern orange, thick haze */
looks.add("SILT_GLOOM", { sky: { top: "#1a1816", horizon: "#4a3a30", gradientHeight: 0.4, haze: "#5a4a3e", hazeHeight: 0.1, cloudLight: "#6a5a50", cloudDark: "#2a2420", cloudCover: 0, cloudScale: 1, cloudSeed: 2 },
  fog: { color: "#3e3630", density: 0.010 },
  lights: { hemi: { sky: "#8a8a92", ground: "#4a382c", intensity: 0.85 }, key: { color: "#b8bcc8", intensity: 1.1, from: [0.25, 1, 0.2], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.55, radius: 0.8, threshold: 0.8 }, ao: { radius: 1.5, intensity: 1.2 }, grade: { saturation: 0.82, contrast: 1.1, lift: [0.015, 0.01, 0.005], gain: [1.04, 0.98, 0.92], gamma: 1, vignette: 0.32 } } });
/** "Aetheris": night in the Under-Silt: cold blue dark, lanterns the only warm light */
looks.add("SILT_NIGHT", { sky: { top: "#0a0c14", horizon: "#1e2230", gradientHeight: 0.4, haze: "#242838", hazeHeight: 0.08, cloudLight: "#30344a", cloudDark: "#10121a", cloudCover: 0, cloudScale: 1, cloudSeed: 2 },
  fog: { color: "#161a24", density: 0.012 },
  lights: { hemi: { sky: "#5a6a8a", ground: "#22222a", intensity: 0.7 }, key: { color: "#8a9ac8", intensity: 0.9, from: [-0.3, 1, 0.3], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.65, radius: 0.85, threshold: 0.75 }, ao: { radius: 1.5, intensity: 1.2 }, grade: { saturation: 0.9, contrast: 1.12, lift: [0, 0.005, 0.02], gain: [0.96, 0.98, 1.06], gamma: 1, vignette: 0.36 } } });

/** "Aetheris": the High Arbiter's hall at night: warm gold lamplight on marble, cold blue from the windows */
looks.add("ARBITER_HALL", { sky: { top: "#0a0c18", horizon: "#1a2038", gradientHeight: 0.4, haze: "#202840", hazeHeight: 0.08, cloudLight: "#30344a", cloudDark: "#10121a", cloudCover: 0, cloudScale: 1, cloudSeed: 2 },
  fog: { color: "#20180e", density: 0.004 },
  lights: { hemi: { sky: "#ffe4c0", ground: "#5a4632", intensity: 0.9 }, key: { color: "#a8b8e8", intensity: 1.0, from: [-0.6, 0.8, 0.4], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.5, radius: 0.8, threshold: 0.82 }, ao: { radius: 1.5, intensity: 1.1 }, grade: { saturation: 1.05, contrast: 1.08, lift: [0.01, 0.005, 0], gain: [1.05, 1.0, 0.94], gamma: 1, vignette: 0.3 } } });
/** "Aetheris": night on the edge of Sector Nine: rain, a deep blue sky, the gold rings of the city far overhead */
looks.add("EDGE_NIGHT", { sky: { top: "#05070f", horizon: "#1a2034", gradientHeight: 0.45, haze: "#262c44", hazeHeight: 0.1, cloudLight: "#30344a", cloudDark: "#0c0e16", cloudCover: 0.25, cloudScale: 1.2, cloudSeed: 6 },
  fog: { color: "#121624", density: 0.0016 },
  lights: { hemi: { sky: "#5a6a9a", ground: "#1a1a22", intensity: 0.75 }, key: { color: "#9aaad8", intensity: 0.9, from: [-0.2, 0.9, -0.5], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.7, radius: 0.85, threshold: 0.72 }, ao: { radius: 1.5, intensity: 1.1 }, grade: { saturation: 0.95, contrast: 1.12, lift: [0, 0.005, 0.02], gain: [0.95, 0.98, 1.08], gamma: 1, vignette: 0.38 } } });

/** add sky, fog and lights to a scene. The shadow box is fitted once around `focus` (never per frame). */
/** "Triple Zero": a bright city afternoon, flat and colourful, light shadows */
looks.add("HB_DAY", { sky: { top: "#4a90e8", horizon: "#cfe4f6", gradientHeight: 0.32, haze: "#e6f0f8", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#c0d0e4", cloudCover: 0.35, cloudScale: 1.3, cloudSeed: 11 },
  fog: { color: "#d4e2f0", density: 0.0016 },
  lights: { hemi: { sky: "#f2f6ff", ground: "#a09888", intensity: 1.55 }, key: { color: "#fff4e2", intensity: 2.5, from: [0.55, 0.8, 0.6], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.25, radius: 0.6, threshold: 0.92 }, ao: { radius: 1.2, intensity: 0.5 }, grade: { saturation: 1.14, contrast: 1.04, lift: [0, 0, 0], gain: [1.02, 1.0, 0.98], gamma: 1, vignette: 0.08 } } });
/** "Triple Zero": the Puppeteer's purple dark over the street */
looks.add("HB_PURPLE", { sky: { top: "#1a0a2e", horizon: "#5a2a7a", gradientHeight: 0.45, haze: "#7a3a9a", hazeHeight: 0.1, cloudLight: "#8a4aaa", cloudDark: "#2a1040", cloudCover: 0.6, cloudScale: 1.1, cloudSeed: 8 },
  fog: { color: "#4a2464", density: 0.006 },
  lights: { hemi: { sky: "#b08ad8", ground: "#3a2040", intensity: 1.25 }, key: { color: "#d8b8ff", intensity: 1.4, from: [-0.4, 0.8, 0.5], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.6, radius: 0.8, threshold: 0.8 }, ao: { radius: 1.2, intensity: 0.6 }, grade: { saturation: 1.1, contrast: 1.08, lift: [0.01, 0, 0.02], gain: [1.0, 0.94, 1.08], gamma: 1, vignette: 0.28 } } });
/** "Triple Zero": the diner, warm lamplight and daylight through the front windows */
looks.add("HB_DINER", { sky: { top: "#8ab8e8", horizon: "#e0ecf4", gradientHeight: 0.4, haze: "#e8eef4", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#d0dce8", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#e8dcc8", density: 0.0008 },
  lights: { hemi: { sky: "#fff2e0", ground: "#8a6a50", intensity: 1.45 }, key: { color: "#fff0d8", intensity: 1.8, from: [0.3, 0.7, 0.8], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.3, radius: 0.6, threshold: 0.9 }, ao: { radius: 1.1, intensity: 0.55 }, grade: { saturation: 1.1, contrast: 1.03, lift: [0, 0, 0], gain: [1.04, 1.0, 0.95], gamma: 1, vignette: 0.12 } } });
/** "Triple Zero": the diner with the purple fog pushing in */
looks.add("HB_DINER_PURPLE", { sky: { top: "#2a1040", horizon: "#6a3a8a", gradientHeight: 0.4, haze: "#7a4a9a", hazeHeight: 0.05, cloudLight: "#8a5aaa", cloudDark: "#2a1040", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#3e2050", density: 0.006 },
  lights: { hemi: { sky: "#c8a0e8", ground: "#4a2a40", intensity: 1.2 }, key: { color: "#e0c0ff", intensity: 1.2, from: [0.3, 0.7, 0.8], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.6, radius: 0.8, threshold: 0.8 }, ao: { radius: 1.1, intensity: 0.6 }, grade: { saturation: 1.08, contrast: 1.06, lift: [0.01, 0, 0.02], gain: [1.02, 0.95, 1.06], gamma: 1, vignette: 0.26 } } });
/** "Triple Zero": the light comes back: warm gold, glowing haze */
looks.add("HB_GOLDEN", { sky: { top: "#5a8ad8", horizon: "#ffd8a0", gradientHeight: 0.45, haze: "#ffe4b8", hazeHeight: 0.07, cloudLight: "#fff0d0", cloudDark: "#d8a88a", cloudCover: 0.35, cloudScale: 1.3, cloudSeed: 5 },
  fog: { color: "#f4dcc0", density: 0.0022 },
  lights: { hemi: { sky: "#fff0d8", ground: "#9a8060", intensity: 1.5 }, key: { color: "#ffd8a0", intensity: 2.6, from: [-0.6, 0.55, 0.6], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.45, radius: 0.8, threshold: 0.86 }, ao: { radius: 1.2, intensity: 0.5 }, grade: { saturation: 1.14, contrast: 1.03, lift: [0.01, 0.005, 0], gain: [1.06, 1.0, 0.92], gamma: 1, vignette: 0.12 } } });

/** "The Star": the game server, a bright saturated noon over a sea of clouds */
looks.add("STAR_DAY", { sky: { top: "#3a8ae8", horizon: "#cfe8fb", gradientHeight: 0.42, haze: "#e8f4fc", hazeHeight: 0.06, cloudLight: "#ffffff", cloudDark: "#c8dcf0", cloudCover: 0.35, cloudScale: 1.2, cloudSeed: 4 },
  fog: { color: "#d8ecfa", density: 0.0016 },
  lights: { hemi: { sky: "#eaf4ff", ground: "#8a9a7a", intensity: 1.4 }, key: { color: "#fff4e0", intensity: 2.2, from: [0.45, 0.8, 0.5], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.3, radius: 0.6, threshold: 0.93 }, ao: { radius: 1.2, intensity: 0.5 }, grade: { saturation: 1.18, contrast: 1.04, lift: [0, 0, 0.01], gain: [1.02, 1.0, 1.0], gamma: 1, vignette: 0.1 } } });
/** "The Star": the bedroom at night: moonlight through the blinds, the LED strip, the screen */
looks.add("STAR_ROOM", { sky: { top: "#04060e", horizon: "#0a1024", gradientHeight: 0.4, haze: "#0a1024", hazeHeight: 0.05, cloudLight: "#1a2040", cloudDark: "#04060e", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#0a0e1e", density: 0.002 },
  lights: { hemi: { sky: "#6a78b8", ground: "#2a2030", intensity: 0.85 }, key: { color: "#8aa8ff", intensity: 0.5, from: [-0.8, 0.6, 0.15], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.7, radius: 0.7, threshold: 0.72 }, ao: { radius: 1.0, intensity: 0.6 }, grade: { saturation: 1.1, contrast: 1.08, lift: [0.005, 0.005, 0.02], gain: [0.98, 0.98, 1.06], gamma: 1, vignette: 0.3 } } });
/** "The Star": the same room once the lamp dies and the Star turns red */
looks.add("STAR_ROOM_RED", { sky: { top: "#04060e", horizon: "#0a1024", gradientHeight: 0.4, haze: "#0a1024", hazeHeight: 0.05, cloudLight: "#1a2040", cloudDark: "#04060e", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#12040a", density: 0.004 },
  lights: { hemi: { sky: "#5a4a7a", ground: "#2a1018", intensity: 0.35 }, key: { color: "#7a90e0", intensity: 0.35, from: [-0.8, 0.6, 0.15], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.85, radius: 0.8, threshold: 0.68 }, ao: { radius: 1.0, intensity: 0.65 }, grade: { saturation: 1.12, contrast: 1.12, lift: [0.015, 0, 0.005], gain: [1.06, 0.92, 0.95], gamma: 1, vignette: 0.42 } } });

/** "Unseen": a station platform late at night: cold tube light from above, a dark sky, low haze. Little bloom, muted colour */
looks.add("UN_NIGHT", { sky: { top: "#04060a", horizon: "#121822", gradientHeight: 0.4, haze: "#161c26", hazeHeight: 0.08, cloudLight: "#20242e", cloudDark: "#06080c", cloudCover: 0.3, cloudScale: 1.2, cloudSeed: 3 },
  fog: { color: "#141a22", density: 0.0055 },
  lights: { hemi: { sky: "#8a96aa", ground: "#2a2a2e", intensity: 0.48 }, key: { color: "#d4def0", intensity: 0.7, from: [0.12, 1, 0.42], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.16, radius: 0.5, threshold: 0.95 }, ao: { radius: 1.3, intensity: 0.9 }, grade: { saturation: 0.82, contrast: 1.06, lift: [0.008, 0.012, 0.02], gain: [0.96, 1.0, 1.04], gamma: 1, vignette: 0.3 } } });
looks.add("UN_DARK", { sky: { top: "#04060a", horizon: "#121822", gradientHeight: 0.4, haze: "#161c26", hazeHeight: 0.08, cloudLight: "#20242e", cloudDark: "#06080c", cloudCover: 0.3, cloudScale: 1.2, cloudSeed: 3 },
  fog: { color: "#141a22", density: 0.0055 },
  lights: { hemi: { sky: "#8a96aa", ground: "#2a2a2e", intensity: 0.3 }, key: { color: "#d4def0", intensity: 0.42, from: [0.12, 1, 0.42], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.16, radius: 0.5, threshold: 0.95 }, ao: { radius: 1.3, intensity: 0.9 }, grade: { saturation: 0.82, contrast: 1.06, lift: [0.008, 0.012, 0.02], gain: [0.96, 1.0, 1.04], gamma: 1, vignette: 0.36 } } });
/** "Unseen": the same platform, a warmer amber rim from a lamp behind (a memory) */
looks.add("UN_AMBER", { sky: { top: "#06050a", horizon: "#1a1612", gradientHeight: 0.4, haze: "#1e1a16", hazeHeight: 0.08, cloudLight: "#2a2420", cloudDark: "#08070a", cloudCover: 0.3, cloudScale: 1.2, cloudSeed: 3 },
  fog: { color: "#1c1814", density: 0.0055 },
  lights: { hemi: { sky: "#a89884", ground: "#2a241e", intensity: 0.55 }, key: { color: "#ffc88e", intensity: 1.1, from: [-0.45, 0.55, -0.7], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.18, radius: 0.55, threshold: 0.94 }, ao: { radius: 1.3, intensity: 0.9 }, grade: { saturation: 0.86, contrast: 1.05, lift: [0.014, 0.01, 0.004], gain: [1.06, 0.99, 0.9], gamma: 1, vignette: 0.32 } } });
/** "Unseen": the ticket hall: cool blue-grey, soft overhead panels */
looks.add("UN_HALL", { sky: { top: "#0a0e14", horizon: "#1a2230", gradientHeight: 0.4, haze: "#1e2632", hazeHeight: 0.05, cloudLight: "#2a3240", cloudDark: "#0a0e14", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#222a34", density: 0.0035 },
  lights: { hemi: { sky: "#aab6ca", ground: "#3a3a40", intensity: 0.72 }, key: { color: "#dfe6f2", intensity: 0.55, from: [0.2, 1, 0.3], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.14, radius: 0.5, threshold: 0.95 }, ao: { radius: 1.3, intensity: 0.9 }, grade: { saturation: 0.8, contrast: 1.04, lift: [0.006, 0.01, 0.02], gain: [0.95, 0.99, 1.05], gamma: 1, vignette: 0.24 } } });
/** "Unseen": the footbridge under a flat overcast sky: muted daylight */
looks.add("UN_OVERCAST", { sky: { top: "#7e8690", horizon: "#b4bac2", gradientHeight: 0.5, haze: "#c0c4ca", hazeHeight: 0.06, cloudLight: "#c8ccd2", cloudDark: "#7a8088", cloudCover: 0.85, cloudScale: 1.4, cloudSeed: 9 },
  fog: { color: "#a4aab2", density: 0.0032 },
  lights: { hemi: { sky: "#c8ced6", ground: "#6a6660", intensity: 1.2 }, key: { color: "#eef0f2", intensity: 0.75, from: [0.35, 1, 0.45], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.08, radius: 0.5, threshold: 0.97 }, ao: { radius: 1.4, intensity: 0.9 }, grade: { saturation: 0.74, contrast: 1.03, lift: [0.01, 0.012, 0.016], gain: [0.98, 1.0, 1.02], gamma: 1, vignette: 0.18 } } });
/** "Unseen": the platform in fog: low contrast, everything far is gone */
looks.add("UN_FOG", { sky: { top: "#20262e", horizon: "#3a424c", gradientHeight: 0.5, haze: "#3e4650", hazeHeight: 0.2, cloudLight: "#3e4650", cloudDark: "#20262e", cloudCover: 0, cloudScale: 1, cloudSeed: 2 },
  fog: { color: "#353d47", density: 0.018 },
  lights: { hemi: { sky: "#8a96a6", ground: "#2e3036", intensity: 0.6 }, key: { color: "#c8d2e0", intensity: 0.5, from: [0.1, 1, 0.3], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.12, radius: 0.6, threshold: 0.95 }, ao: { radius: 1.3, intensity: 0.8 }, grade: { saturation: 0.66, contrast: 0.94, lift: [0.025, 0.03, 0.036], gain: [0.96, 0.99, 1.02], gamma: 1, vignette: 0.34 } } });

export const applyLook = (scene: THREE.Scene, look: LookPreset, focus = new THREE.Vector3(0, 2, 0), shadowExtent = 14) => {
  scene.add(buildSky(look.sky));
  scene.fog = new THREE.FogExp2(look.fog.color, look.fog.density);
  const l = look.lights;
  scene.add(new THREE.HemisphereLight(l.hemi.sky, l.hemi.ground, l.hemi.intensity));
  const key = new THREE.DirectionalLight(l.key.color, l.key.intensity);
  key.position.copy(focus).addScaledVector(new THREE.Vector3(...l.key.from).normalize(), shadowExtent * 3);
  key.target.position.copy(focus);
  if (l.key.shadow !== false) {
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    Object.assign(key.shadow.camera, { left: -shadowExtent, right: shadowExtent, top: shadowExtent, bottom: -shadowExtent, near: 1, far: shadowExtent * 6 });
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = shadowExtent * 0.002;
    key.shadow.radius = 4;
  }
  scene.add(key, key.target);
  return key;
};

/** soft dark blob under a character: the reference shows ground at luma ~9 directly under the feet */
export const contactShadow = (size = 3.2, opacity = 0.75) => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, `rgba(0,0,0,${opacity})`);
  grd.addColorStop(0.55, `rgba(0,0,0,${opacity * 0.45})`);
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 0.62), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.02;
  m.renderOrder = 1;
  return m;
};
/** "Everybody Falls": a plain sunny day, soft shadows, almost no bloom (no glare, no glow) */
looks.add("FL_DAY", { sky: { top: "#5a9ae0", horizon: "#cfe2f2", gradientHeight: 0.34, haze: "#e2ecf4", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#c4d2e2", cloudCover: 0.3, cloudScale: 1.3, cloudSeed: 7 },
  fog: { color: "#d2e0ec", density: 0.0018 },
  lights: { hemi: { sky: "#eef2fa", ground: "#9a9282", intensity: 1.3 }, key: { color: "#fff2dc", intensity: 2.05, from: [0.5, 0.78, 0.62], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.12, radius: 0.5, threshold: 0.96 }, ao: { radius: 1.2, intensity: 0.55 }, grade: { saturation: 1.08, contrast: 1.05, lift: [0, 0, 0], gain: [1.0, 0.99, 0.97], gamma: 1, vignette: 0.12 } } });
/** "Everybody Falls": indoors by day: window light from behind/left, warm fill */
looks.add("FL_HOME", { sky: { top: "#8ab8e8", horizon: "#e0ecf4", gradientHeight: 0.4, haze: "#e8eef4", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#d0dce8", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#e8dcc8", density: 0.0006 },
  lights: { hemi: { sky: "#fff0dc", ground: "#7a6050", intensity: 1.25 }, key: { color: "#fff0d8", intensity: 1.45, from: [-0.35, 0.75, -0.55], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.12, radius: 0.5, threshold: 0.95 }, ao: { radius: 1.1, intensity: 0.6 }, grade: { saturation: 1.06, contrast: 1.05, lift: [0, 0, 0], gain: [1.02, 1.0, 0.96], gamma: 1, vignette: 0.16 } } });
/** "Everybody Falls": the bathroom: cool white tiles, soft overhead light */
looks.add("FL_BATH", { sky: { top: "#a8c8e8", horizon: "#e8f0f4", gradientHeight: 0.4, haze: "#eef4f6", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#d8e4ec", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#e4ecee", density: 0.0008 },
  lights: { hemi: { sky: "#f4f8fa", ground: "#8a9498", intensity: 1.2 }, key: { color: "#fff8ee", intensity: 1.3, from: [0.3, 0.9, 0.45], shadow: true } },
  post: { toneMapping: "none", exposure: 1, bloom: { strength: 0.1, radius: 0.5, threshold: 0.96 }, ao: { radius: 1.0, intensity: 0.6 }, grade: { saturation: 1.04, contrast: 1.05, lift: [0, 0, 0.005], gain: [0.99, 1.0, 1.01], gamma: 1, vignette: 0.15 } } });
// ---- the grandma story. Plain daylight like the reference: bright, soft shadows, no heavy grading.
const GM_POST = (sat = 1.06, gain: [number, number, number] = [1, 0.99, 0.97], vig = 0.1) => ({ toneMapping: "none", exposure: 1, bloom: { strength: 0.1, radius: 0.5, threshold: 0.96 }, ao: { radius: 1.2, intensity: 0.5 }, grade: { saturation: sat, contrast: 1.04, lift: [0, 0, 0] as [number, number, number], gain, gamma: 1, vignette: vig } });
/** a clear mountain morning: blue sky, puffy clouds, warm sun from the side */
looks.add("GM_DAY", { sky: { top: "#4a8ae0", horizon: "#d2e6f6", gradientHeight: 0.32, haze: "#e4eef6", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#c8d6e6", cloudCover: 0.32, cloudScale: 1.4, cloudSeed: 11 },
  fog: { color: "#d8e6f2", density: 0.0012 }, lights: { hemi: { sky: "#eef4fc", ground: "#8a927a", intensity: 1.3 }, key: { color: "#fff2dc", intensity: 2.0, from: [0.55, 0.75, 0.55], shadow: true } }, post: GM_POST() });
/** a summer lunch outside: warmer, the sun higher */
looks.add("GM_SUMMER", { sky: { top: "#3a86e8", horizon: "#e2eef8", gradientHeight: 0.3, haze: "#f0f2ee", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#d4dce6", cloudCover: 0.18, cloudScale: 1.4, cloudSeed: 4 },
  fog: { color: "#e2ecf2", density: 0.0011 }, lights: { hemi: { sky: "#f4f6f8", ground: "#9a9270", intensity: 1.35 }, key: { color: "#fff0d0", intensity: 2.15, from: [0.3, 0.88, 0.4], shadow: true } }, post: GM_POST(1.1, [1.02, 1.0, 0.95]) });
/** autumn morning in the courtyard: lower, golden sun */
looks.add("GM_AUTUMN", { sky: { top: "#5a8ad0", horizon: "#f0e2c8", gradientHeight: 0.36, haze: "#f2e8d8", hazeHeight: 0.04, cloudLight: "#fff8ee", cloudDark: "#d8c8b8", cloudCover: 0.35, cloudScale: 1.3, cloudSeed: 6 },
  fog: { color: "#e8e0d0", density: 0.0014 }, lights: { hemi: { sky: "#f4ece0", ground: "#8a7a5a", intensity: 1.25 }, key: { color: "#ffe2b8", intensity: 1.9, from: [0.7, 0.55, 0.45], shadow: true } }, post: GM_POST(1.08, [1.03, 0.99, 0.93]) });
/** a storm coming: grey sky, flat light */
looks.add("GM_STORM", { sky: { top: "#4a525e", horizon: "#8a929a", gradientHeight: 0.4, haze: "#7a828a", hazeHeight: 0.05, cloudLight: "#9aa2aa", cloudDark: "#3a424a", cloudCover: 0.85, cloudScale: 1.1, cloudSeed: 9 },
  fog: { color: "#7a828a", density: 0.0025 }, lights: { hemi: { sky: "#b8c2cc", ground: "#5a5a52", intensity: 1.15 }, key: { color: "#dce4ee", intensity: 0.9, from: [0.3, 0.85, 0.4], shadow: true } }, post: GM_POST(0.92, [0.97, 0.99, 1.02], 0.16) });
/** indoors by day at Jeanne's: window light, warm fill */
looks.add("GM_HOME", { sky: { top: "#8ab8e8", horizon: "#e0ecf4", gradientHeight: 0.4, haze: "#e8eef4", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#d0dce8", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#e8dcc8", density: 0.0006 }, lights: { hemi: { sky: "#fff2e0", ground: "#7a6050", intensity: 1.3 }, key: { color: "#fff0d8", intensity: 1.4, from: [0.4, 0.8, 0.5], shadow: true } }, post: GM_POST(1.06, [1.02, 1.0, 0.96], 0.14) });
/** the maternity room: cool and clean */
looks.add("GM_HOSP", { sky: { top: "#a8c8e8", horizon: "#e8f0f4", gradientHeight: 0.4, haze: "#eef4f6", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#d8e4ec", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#e4ecee", density: 0.0008 }, lights: { hemi: { sky: "#f4f8fa", ground: "#8a9498", intensity: 1.3 }, key: { color: "#fff8ee", intensity: 1.25, from: [0.4, 0.85, 0.55], shadow: true } }, post: GM_POST(1.02, [0.99, 1.0, 1.01], 0.12) });
/** the cellar: one warm bulb, dim but readable */
looks.add("GM_CELLAR", { sky: { top: "#2a2420", horizon: "#3a322a", gradientHeight: 0.4, haze: "#3a322a", hazeHeight: 0.03, cloudLight: "#4a423a", cloudDark: "#2a2420", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#2a2420", density: 0.004 }, lights: { hemi: { sky: "#e8c8a0", ground: "#5a4a3a", intensity: 0.95 }, key: { color: "#ffd8a8", intensity: 0.9, from: [0.2, 0.9, 0.3], shadow: true } }, post: GM_POST(1.0, [1.04, 0.98, 0.9], 0.2) });
/** the school gym: bright overhead light */
looks.add("GM_GYM", { sky: { top: "#8ab8e8", horizon: "#e0ecf4", gradientHeight: 0.4, haze: "#e8eef4", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#d0dce8", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#e8e4dc", density: 0.0005 }, lights: { hemi: { sky: "#f8f6f0", ground: "#8a7a62", intensity: 1.35 }, key: { color: "#fffaf0", intensity: 1.3, from: [0.2, 0.92, 0.3], shadow: true } }, post: GM_POST(1.05, [1.0, 1.0, 0.98], 0.1) });
/** the ski resort: snow glare, deep blue sky */
looks.add("GM_SNOW", { sky: { top: "#2a6ad8", horizon: "#d8e8f8", gradientHeight: 0.3, haze: "#eef4fa", hazeHeight: 0.03, cloudLight: "#ffffff", cloudDark: "#c8d8e8", cloudCover: 0.22, cloudScale: 1.5, cloudSeed: 13 },
  fog: { color: "#e2ecf6", density: 0.0012 }, lights: { hemi: { sky: "#f2f6fc", ground: "#c8d0d8", intensity: 1.25 }, key: { color: "#fff6e8", intensity: 1.9, from: [0.5, 0.72, 0.5], shadow: true } }, post: GM_POST(1.05, [0.99, 1.0, 1.02], 0.1) });
/** an old photo come to life: warm sepia, soft */
looks.add("GM_SEPIA", { sky: { top: "#c8a878", horizon: "#e8d8b8", gradientHeight: 0.4, haze: "#e0d0b0", hazeHeight: 0.04, cloudLight: "#f4e8d0", cloudDark: "#c8b090", cloudCover: 0.3, cloudScale: 1.3, cloudSeed: 3 },
  fog: { color: "#d8c8a8", density: 0.0022 }, lights: { hemi: { sky: "#f4e8d0", ground: "#8a7050", intensity: 1.25 }, key: { color: "#ffe8c0", intensity: 1.6, from: [0.5, 0.7, 0.5], shadow: true } }, post: { ...GM_POST(0.35, [1.08, 0.98, 0.82], 0.32) } });
/** evening dinner inside: lamp light */
looks.add("GM_EVE", { sky: { top: "#2a3a6a", horizon: "#e8a070", gradientHeight: 0.4, haze: "#c88a6a", hazeHeight: 0.04, cloudLight: "#f4c8a0", cloudDark: "#6a5a7a", cloudCover: 0.2, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#3a2e2a", density: 0.0008 }, lights: { hemi: { sky: "#ffd8b0", ground: "#5a4030", intensity: 1.1 }, key: { color: "#ffd0a0", intensity: 1.2, from: [0.3, 0.85, 0.4], shadow: true } }, post: GM_POST(1.05, [1.06, 0.98, 0.9], 0.18) });
/** the grandma story, second cut: the light of the earlier films (Aetheris) on every grandma look but the sepia flashback: a lower,
 *  stronger sun with real shadows, less flat sky fill, deeper contact shadows, more contrast, a warmer grade and a soft vignette.
 *  Bloom stays low (no glow). */
for (const id of ["GM_DAY", "GM_SUMMER", "GM_AUTUMN", "GM_STORM", "GM_HOME", "GM_HOSP", "GM_CELLAR", "GM_GYM", "GM_SNOW", "GM_EVE"]) {
  const l = looks.get(id), [x, y, z] = l.lights.key.from;
  l.lights.hemi.intensity *= 0.78; l.lights.key.intensity *= 1.25; l.lights.key.from = [x * 1.3, y * 0.72, z * 1.3];
  const g = l.post.grade;
  l.post = { ...l.post, bloom: { strength: 0.22, radius: 0.6, threshold: 0.92 }, ao: { radius: 1.5, intensity: 1.0 },
    grade: { ...g, contrast: 1.1, saturation: g.saturation * 1.03, lift: [0.006, 0.002, 0.012], gain: [g.gain[0] * 1.03, g.gain[1], g.gain[2] * 0.96], vignette: g.vignette + 0.12 } };
}
/** "Trust Nobody": the one-million game hall: warm, low house light, a strong key from above-front with real shadows, contrast,
 *  a warm grade and a soft vignette (the Aetheris look), bloom kept low so only the screen and the lamps glow a little */
const MG_SKY = { top: "#0c0608", horizon: "#1a0e0c", gradientHeight: 0.4, haze: "#1e1210", hazeHeight: 0.04, cloudLight: "#2a1a14", cloudDark: "#0c0608", cloudCover: 0, cloudScale: 1, cloudSeed: 1 };
const MG_POST = (vig: number, sat = 1.06, gain: [number, number, number] = [1.06, 1.0, 0.92]) => ({ toneMapping: "none", exposure: 1, bloom: { strength: 0.22, radius: 0.6, threshold: 0.9 }, ao: { radius: 1.5, intensity: 1.0 },
  grade: { saturation: sat, contrast: 1.1, lift: [0.008, 0.003, 0.004] as [number, number, number], gain, gamma: 1, vignette: vig } });
looks.add("MG_HALL", { sky: MG_SKY, fog: { color: "#1a0e0c", density: 0.006 },
  lights: { hemi: { sky: "#ffe0c0", ground: "#4a3028", intensity: 0.62 }, key: { color: "#ffe2bc", intensity: 1.5, from: [0.35, 0.85, 0.55], shadow: true } }, post: MG_POST(0.32) });
/** tension: the same hall a step darker and colder in the shadows */
looks.add("MG_TENSE", { sky: MG_SKY, fog: { color: "#140a0a", density: 0.008 },
  lights: { hemi: { sky: "#e8c8b0", ground: "#3a2422", intensity: 0.58 }, key: { color: "#ffd8b0", intensity: 1.45, from: [-0.3, 0.9, 0.45], shadow: true } }, post: MG_POST(0.4, 1.0, [1.04, 0.97, 0.94]) });
/** the last seconds: red screen light, deep shadow */
looks.add("MG_RED", { sky: MG_SKY, fog: { color: "#160606", density: 0.009 },
  lights: { hemi: { sky: "#ffb0a0", ground: "#3a1a1a", intensity: 0.4 }, key: { color: "#ffb8a0", intensity: 1.2, from: [0.1, 0.8, -0.6], shadow: true } }, post: MG_POST(0.45, 1.02, [1.08, 0.94, 0.92]) });
/** alone: the hall's lamps off, one spotlight on the host */
looks.add("MG_DARK", { sky: MG_SKY, fog: { color: "#080406", density: 0.012 },
  lights: { hemi: { sky: "#b8a8b8", ground: "#1a1216", intensity: 0.3 }, key: { color: "#ffd8a8", intensity: 0.7, from: [0.2, 1, 0.3], shadow: true } }, post: MG_POST(0.55, 0.92, [1.02, 0.98, 0.96]) });

/** "I Chose the Poorest One": Choosing Day, a warm clear morning: a low-ish sun from the right, real shadows, a soft warm grade */
const PA_POST = (vig: number, sat = 1.06, gain: [number, number, number] = [1.04, 1.0, 0.95], bloom = 0.16) => ({ toneMapping: "none", exposure: 1, bloom: { strength: bloom, radius: 0.55, threshold: 0.92 }, ao: { radius: 1.4, intensity: 0.8 },
  grade: { saturation: sat, contrast: 1.05, lift: [0.005, 0, 0] as [number, number, number], gain, gamma: 1, vignette: vig } });
looks.add("PA_DAY", { sky: { top: "#4a8ad8", horizon: "#e6e4d6", gradientHeight: 0.36, haze: "#f2ead8", hazeHeight: 0.04, cloudLight: "#ffffff", cloudDark: "#cfd6e2", cloudCover: 0.28, cloudScale: 1.4, cloudSeed: 5 },
  fog: { color: "#e4e2d8", density: 0.0016 },
  lights: { hemi: { sky: "#eef0f8", ground: "#9a8e7a", intensity: 1.15 }, key: { color: "#fff0d8", intensity: 2.6, from: [0.62, 0.62, 0.48], shadow: true } }, post: PA_POST(0.14) });
/** the walk home: sunset behind the hills, a long orange key from the left, blue in the shadows */
looks.add("PA_DUSK", { sky: { top: "#2a3a6a", horizon: "#f0a070", gradientHeight: 0.5, haze: "#e89a78", hazeHeight: 0.07, cloudLight: "#ffc8a0", cloudDark: "#7a6a8a", cloudCover: 0.35, cloudScale: 1.3, cloudSeed: 8 },
  fog: { color: "#a88a8a", density: 0.0026 },
  lights: { hemi: { sky: "#8a9ac8", ground: "#4a3a34", intensity: 0.85 }, key: { color: "#ffb478", intensity: 1.8, from: [0.72, 0.34, 0.6], shadow: true } }, post: PA_POST(0.22, 1.08, [1.06, 0.98, 0.94], 0.22) });
/** the one room by the one lamp: warm, low, deep shadow, the window cold */
looks.add("PA_LAMP", { sky: { top: "#1a2244", horizon: "#3a3a5a", gradientHeight: 0.4, haze: "#3a3a52", hazeHeight: 0.05, cloudLight: "#4a4a62", cloudDark: "#1a1a2a", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#2a1e18", density: 0.004 },
  lights: { hemi: { sky: "#ffd8b0", ground: "#4a3428", intensity: 0.7 }, key: { color: "#ffd4a4", intensity: 1.25, from: [0.45, 0.75, 0.48], shadow: true } }, post: PA_POST(0.26, 0.98, [1.04, 0.99, 0.93], 0.18) });
/** the toy room: honey-gold lamplight from above, shelves glowing warm */
looks.add("PA_TOYS", { sky: { top: "#1a2244", horizon: "#3a3a5a", gradientHeight: 0.4, haze: "#3a3a52", hazeHeight: 0.05, cloudLight: "#4a4a62", cloudDark: "#1a1a2a", cloudCover: 0, cloudScale: 1, cloudSeed: 1 },
  fog: { color: "#3a2a1a", density: 0.003 },
  lights: { hemi: { sky: "#fff0dc", ground: "#5a4436", intensity: 0.9 }, key: { color: "#ffe6c4", intensity: 1.35, from: [0.25, 0.92, 0.3], shadow: true } }, post: PA_POST(0.22, 0.97, [1.03, 1.0, 0.95], 0.18) });
