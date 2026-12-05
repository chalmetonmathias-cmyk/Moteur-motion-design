/**
 * L'Énigme Vraie — Dossier n°13 : le lac Nyos, le lac qui tue (≈ 64 s), en « dessin animé 3D ».
 *
 * Verdict : le lac tueur → PROUVÉ ; une malédiction → LÉGENDE ;
 * le déclencheur de l'éruption → DÉBATTU.
 *
 * Décor commun (`nyos`) : un lac de cratère, son anneau de collines, la vallée
 * qui descend vers un village de cases et ses troupeaux. Chaque scène l'éclaire
 * (jour/nuit) et l'anime à sa façon (vague, eau rouge, nuage de gaz, lumières
 * qui s'éteignent).
 */
import type { LayerInput, Object3DInput, SceneInput } from '../../../src/types/storyboard.ts';
import { CX, W, X, atelier, episode, header, kf, stampAt, type Segment } from '../charte.ts';
import {
  FT, HABILLAGE_TOON, PT, arbreRond3D, brume3D, bulle, cartouche, case3D, cielNuit, colline3D, eau3D, flash, kf3, monde3D,
  nocturne, personnage3D, secousse, seeded, sol3D, titreToon, vache3D, verdictToon, type Plan,
} from '../toon.ts';

export const ID = '13_lac-nyos';

/* ───────────── Narration (≈ 2,5 mots/s avec la voix ElevenLabs à 1.15) ───────────── */
export const NARRATION: Segment[] = [
  { id: 'accroche', start: 0, end: 7.6, text: '21 août 1986, Cameroun. En une nuit, un lac tranquille tue plus de mille sept cents personnes… *dans leur sommeil*.' },
  { id: 'lac', start: 7.6, end: 14.4, text: 'Le lac Nyos dort dans le cratère d’un ancien volcan. Tout autour, des villages et leurs *troupeaux*.' },
  { id: 'grondement', start: 14.4, end: 21.8, text: 'Ce soir-là, un *grondement* sort du lac. L’eau se soulève en une vague géante, puis vire au rouge.' },
  { id: 'nuage', start: 21.8, end: 28.8, text: 'Le vrai tueur est invisible : un nuage de *gaz carbonique*, plus lourd que l’air, qui dévale les vallées.' },
  { id: 'villages', start: 28.8, end: 36.4, text: 'Jusqu’à vingt-cinq kilomètres, tout ce qui respire s’éteint. Les rares survivants se réveillent des heures plus tard, *dans le silence*.' },
  { id: 'explication', start: 36.4, end: 45.8, text: 'Sous le lac, le magma libère du gaz qui s’accumule au fond, comme dans une *bouteille de soda*. Cette nuit-là, tout remonte d’un coup.' },
  { id: 'aujourdhui', start: 45.8, end: 53.4, text: 'Depuis, des tuyaux dégazent le lac en douceur. Mais le lac Kivu, entre Rwanda et Congo, en cache *bien plus*.' },
  { id: 'verdict', start: 53.4, end: 63.4, text: 'Le lac tueur : *prouvé*. Une malédiction : *légende*. Ce qui a déclenché l’éruption : encore *débattu*. Et toi, tu vivrais près de ce lac ?' },
];

const A = atelier(NARRATION, 64.8, { habillage: HABILLAGE_TOON });
export const applyVoice = A.applyVoice;
const { seg, at, sceneFor } = A;
const CUES = A.cues;
const cue = (id: string, tLocal: number, type: 'stamp' | 'hit' | 'riser') => CUES.push({ t: +(seg(id).start + tLocal).toFixed(3), type });
const dureeScene = (id: string) => seg(id).end - seg(id).start + X;

/* ───────────── Le décor : cratère, vallée, village ───────────── */

const LAC_R = 7.5;
/** Place du village ; les cases l'entourent en laissant un couloir libre vers le sud-ouest (côté caméra). */
const PLACE = { x: 1, z: 28 };
const polaire = (deg: number, r: number) => ({ x: +(PLACE.x + r * Math.sin((deg * Math.PI) / 180)).toFixed(2), z: +(PLACE.z + r * Math.cos((deg * Math.PI) / 180)).toFixed(2) });
const CASES = [[25, 5.6], [70, 5.4], [115, 5.8], [160, 5.5], [205, 5.6], [250, 5.4], [45, 9.6], [135, 9.8], [225, 9.4]].map(([deg, r]) => ({ ...polaire(deg!, r!), rot: deg! + 180 }));
const VACHES = [[95, 12.5, 30], [150, 13, -40], [210, 12, 80], [265, 12.5, 150], [-30, 14.5, 200], [-80, 13.5, 120]].map(([deg, r, rot]) => ({ ...polaire(deg!, r!), rot: rot! }));
/** Positions au sol des caméras rapprochées (pas d'arbre à moins de 7 m). */
const CAMS = [{ x: -10, z: 42.4 }, { x: -5.4, z: 40.1 }, { x: -3.2, z: 33 }, { x: -2.6, z: 47.6 }];

interface OptionsNyos {
  nuit?: boolean;
  /** Portes éclairées ; extinction[i] = instant où la case i s'éteint. */
  lumieres?: number[] | boolean;
  /** Instants où les vaches se couchent. */
  chutes?: number[];
  /** Nappe de gaz : départ, durée du trajet lac → village, nombre de bouffées, dissipation. */
  gaz?: { t0: number; trajet: number; n?: number; dissipe?: number };
  /** Éruption : grondement (bulles), vague, eau rouge. */
  eruption?: { bulles: number; vague: number; rouge: number };
  /** Rouge d'emblée (après l'éruption). */
  eauRouge?: boolean;
  /** Tuyau de dégazage au milieu du lac. */
  tuyau?: boolean;
  /** Berger (jour) qui marche entre t0 et t1. */
  berger?: { t0: number; t1: number };
  /** Survivant allongé au milieu de la place, qui se redresse à cet instant. */
  survivant?: number;
}

function nyos(o: OptionsNyos = {}): Object3DInput[] {
  const rnd = seeded(31);
  const decor: Object3DInput[] = [sol3D('sol', 4, { size: 130, height: 0.25 }), eau3D('lac', 0, 0, LAC_R)];
  if (o.eruption || o.eauRouge)
    decor.push(eau3D('lac-rouge', 0, 0, LAC_R, {
      teinte: '#c4553a',
      y: 0.44,
      depthBias: -81,
      ...(o.eruption ? { keyframes: [kf3(o.eruption.rouge - 0.01, { scale: 0.01, opacity: 0 }), kf3(o.eruption.rouge, { opacity: 1 }), kf3(o.eruption.rouge + 1.4, { scale: 1, easing: 'ease-out' })] } : {}),
    }));
  // Anneau de collines (ouvert au sud, vers la vallée et le village).
  for (let k = 0; k < 13; k++) {
    const a = ((38 + k * 23.7) * Math.PI) / 180;
    const R = 11.5 + (k % 2) * 1.8;
    decor.push(colline3D(`crete-${k}`, +(R * Math.sin(a)).toFixed(2), +(R * Math.cos(a)).toFixed(2), 3.2 + (k % 3) * 0.7, 3 + (k % 3) * 1.3, { teinte: k % 2 ? PT.grassDark : '#5fae4e', rotateY: k * 17 }));
  }
  // Flancs de la vallée.
  for (const [k, [x, z, r, h]] of ([[-7.5, 13, 3.2, 2.6], [-9, 18.5, 3, 2.2], [7.5, 13.5, 3.3, 2.8], [9, 19, 2.8, 2]] as const).entries())
    decor.push(colline3D(`flanc-${k}`, x, z, r, h, { teinte: '#5fae4e', rotateY: k * 31 }));
  // Arbres : hors du village, de la vallée et du champ des caméras.
  for (let k = 0, n = 0; n < 30 && k < 200; k++) {
    const x = +(-17 + rnd() * 34).toFixed(2), z = +(14 + rnd() * 30).toFixed(2), h = +(2.2 + rnd() * 1.6).toFixed(2);
    if (Math.hypot(x - PLACE.x, z - PLACE.z) < 11 || (Math.abs(x) < 6 && z < 22) || CAMS.some((c) => Math.hypot(x - c.x, z - c.z) < 7)) continue;
    decor.push(arbreRond3D(`arbre-${n}`, x, z, h, { teinte: n % 3 ? '#3fa34d' : '#2f8a45' }));
    n++;
  }
  // Village.
  CASES.forEach(({ x, z, rot }, k) => {
    const ext = Array.isArray(o.lumieres) ? o.lumieres[k] : undefined;
    decor.push(case3D(`case-${k}`, x, z, { rotateY: rot, lumiere: !!o.lumieres, ...(ext !== undefined ? { extinction: ext } : {}) }));
  });
  VACHES.forEach(({ x, z, rot }, k) => decor.push(vache3D(`vache-${k}`, x, z, { rotateY: rot, robe: k % 2 ? '#f3efe6' : '#c98a5a', ...(o.chutes?.[k] !== undefined ? { chute: o.chutes[k] } : {}) })));

  if (o.berger) {
    const { t0, t1 } = o.berger;
    const pas = Math.max(1, Math.round((t1 - t0) / 0.45));
    const cycle = (sign: number) => [kf3(t0, { rotateX: 0 }), ...Array.from({ length: pas }, (_, k) => kf3(t0 + (k + 0.5) * ((t1 - t0) / pas), { rotateX: (k % 2 ? -1 : 1) * sign * 26, easing: 'ease-in-out' })), kf3(t1 + 0.2, { rotateX: 0 })];
    const de = { x: -7.5, z: 31 }, a = { x: -4, z: 34.5 };
    decor.push(personnage3D('berger', {
      x: de.x, z: de.z, rotateY: 45,
      keyframes: [kf3(t0, { x: de.x, z: de.z }), kf3(t1, { x: a.x, z: a.z, easing: 'linear' })],
      look: { peau: '#8d5a3b', haut: '#f2a33a', bas: '#5b4a3a', coiffe: 'bonnet', coiffeCouleur: '#3a7d44', barbe: false },
      jambes: { g: { keyframes: cycle(1) }, d: { keyframes: cycle(-1) } },
      bras: { g: { keyframes: cycle(-0.8) }, d: { keyframes: [kf3(0, { rotateX: -40 })] } },
    }));
    // Deux vaches qu'il mène.
    decor.push(vache3D('vache-menee-0', de.x - 2, de.z - 2.5, { rotateY: 45, keyframes: [kf3(t0, { x: de.x - 2, z: de.z - 2.5 }), kf3(t1, { x: a.x - 2, z: a.z - 2.5, easing: 'linear' })] }));
    decor.push(vache3D('vache-menee-1', de.x - 0.2, de.z - 3.6, { rotateY: 45, robe: '#c98a5a', keyframes: [kf3(t0, { x: de.x - 0.2, z: de.z - 3.6 }), kf3(t1, { x: a.x - 0.2, z: a.z - 3.6, easing: 'linear' })] }));
  }

  if (o.survivant !== undefined) {
    const t = o.survivant;
    decor.push(personnage3D('survivant', {
      x: PLACE.x, z: PLACE.z, rotateY: -30,
      look: { peau: '#7a4a2e', haut: '#4f86c6', bas: '#3a3a4a', coiffe: 'aucune', barbe: false },
      keyframes: [kf3(t, { rotateX: -86, y: 0.25 }), kf3(t + 0.5, { rotateX: -70, y: 0.2, easing: 'ease-in-out' }), kf3(t + 1.5, { rotateX: 0, y: 0, easing: 'ease-out' })],
      tete: { keyframes: [kf3(t + 1, { rotateY: 0 }), kf3(t + 1.8, { rotateY: 40, easing: 'ease-in-out' }), kf3(t + 2.8, { rotateY: -40, easing: 'ease-in-out' })] },
    }));
  }

  const objets = o.nuit ? nocturne(decor) : decor;

  if (o.eruption) {
    const { bulles, vague } = o.eruption;
    // Bulles qui crèvent la surface.
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4, r = 1 + (k % 5) * 1.1;
      const t = bulles + (k % 7) * 0.18;
      objets.push({ id: `bulle-${k}`, geometry: { type: 'sphere', radius: 0.35 + (k % 3) * 0.15, detail: 1 }, color: '#bfe6ff', depthBias: -2, x: +(Math.cos(a) * r).toFixed(2), z: +(Math.sin(a) * r).toFixed(2), y: 0.3, keyframes: [kf3(t, { scale: 0, y: 0.3 }), kf3(t + 0.3, { scale: 1, y: 0.9, easing: 'ease-out' }), kf3(t + 0.55, { scale: 0, y: 1.3, easing: 'ease-in' })] });
    }
    // Bosse d'eau qui jaillit puis s'effondre ; vague qui déborde sur les rives.
    objets.push({ id: 'dome', geometry: { type: 'sphere', radius: 1, detail: 2 }, color: '#4fb6e6', depthBias: -1, y: 0.4, keyframes: [kf3(vague - 0.4, { scale: 0, scaleY: 0.6 }), kf3(vague, { scale: 5, easing: 'ease-out' }), kf3(vague + 0.8, { scale: 4.5, scaleY: 0.06, easing: 'ease-in' }), kf3(vague + 1, { scale: 0 })] });
    objets.push({ id: 'vague', geometry: { type: 'cylinder', radiusTop: 1, radiusBottom: 1, height: 0.7, segments: 28 }, color: '#7fd4f5', y: 0.5, keyframes: [kf3(vague + 0.5, { scale: 0.01, scaleY: 1, opacity: 1 }), kf3(vague + 1.6, { scale: LAC_R + 2.5, easing: 'ease-out' }), kf3(vague + 2.2, { scaleY: 0.05, opacity: 0, easing: 'ease-in' })] });
  }

  if (o.gaz) {
    // La nappe sort du lac par le sud, suit la vallée puis s'étale sur la place du village.
    const { t0, trajet, n = 30, dissipe } = o.gaz;
    for (let k = 0; k < n; k++) {
      const d = t0 + (k / n) * trajet * 0.8;
      const x0 = +((k % 5) * 1.2 - 2.4).toFixed(2);
      const s = 0.85 + (k % 4) * 0.18;
      const ang = k * 2.4, r = 0.8 + (k % 7) * 0.95;
      const fin = { x: +(PLACE.x + Math.sin(ang) * r).toFixed(2), z: +(PLACE.z - 1 + Math.cos(ang) * r * 0.8).toFixed(2) };
      objets.push(brume3D(`gaz-${k}`, {
        teinte: o.nuit ? '#a9d8c6' : '#e6f6ef',
        depthBias: -0.4,
        x: x0, y: 0.5, z: 5,
        keyframes: [
          kf3(d, { scale: 0, x: x0, z: 5 }),
          kf3(d + 0.4, { scale: s * 0.7, easing: 'ease-out' }),
          kf3(d + trajet * 0.55, { x: x0 * 0.8, z: 15 + (k % 3), scale: s, easing: 'linear' }),
          kf3(d + trajet, { x: fin.x, z: fin.z, y: 0.7, scale: s * 1.2, easing: 'ease-out' }),
          ...(dissipe !== undefined ? [kf3(dissipe + (k % 5) * 0.12, { scale: s * 1.2 }), kf3(dissipe + 0.8 + (k % 5) * 0.12, { scale: 0, easing: 'ease-in' })] : []),
        ],
      }));
    }
  }

  if (o.tuyau) {
    objets.push(
      { id: 'radeau', geometry: { type: 'box', width: 2.2, height: 0.3, depth: 2.2 }, color: '#f2f2f2', y: 0.5, depthBias: -0.2 },
      { id: 'tuyau', geometry: { type: 'cylinder', radiusTop: 0.22, radiusBottom: 0.22, height: 1.4, segments: 8 }, color: '#e2513b', y: 1.2 },
      { id: 'jet', geometry: { type: 'cylinder', radiusTop: 0.5, radiusBottom: 0.2, height: 7, segments: 10 }, color: '#eaf7ff', emissive: true, outline: false, y: 5.3, keyframes: Array.from({ length: 16 }, (_, k) => kf3(k * 0.5, { scaleY: k % 2 ? 1 : 0.9, easing: 'ease-in-out' })) },
      ...Array.from({ length: 8 }, (_, k): Object3DInput => {
        const a = (k / 8) * Math.PI * 2;
        return { id: `gerbe-${k}`, geometry: { type: 'sphere', radius: 0.55, detail: 1 }, color: '#eaf7ff', x: +(Math.cos(a) * 1.3).toFixed(2), y: 8.4, z: +(Math.sin(a) * 1.3).toFixed(2), keyframes: Array.from({ length: 9 }, (_, j) => kf3(j * 0.9 + k * 0.11, { y: j % 2 ? 6.4 : 8.6, x: +(Math.cos(a) * (j % 2 ? 2.3 : 1.2)).toFixed(2), z: +(Math.sin(a) * (j % 2 ? 2.3 : 1.2)).toFixed(2), easing: 'ease-in-out' })) };
      }),
    );
  }
  return objets;
}

/** Calque 3D du décor avec plans de caméra (keyframes). */
const vue = (id: string, o: OptionsNyos, plan: Plan, cles: LayerInput['keyframes'] = []) => monde3D(id, nyos(o), plan, cles ?? [], { nuit: o.nuit, fog: o.nuit ? { color: '#1d2350', near: 28, far: 100 } : { color: PT.horizon, near: 35, far: 120 } });

/* ───────────── Scènes ───────────── */

function sceneAccroche(): SceneInput {
  const s = 'accroche';
  const tTue = at(s, 'tue');
  const tSommeil = at(s, 'sommeil');
  const fin = dureeScene(s);
  cue(s, tSommeil, 'stamp');
  const HAUT: Plan = { targetX: 0, targetY: 0, targetZ: 10, orbit: 14, tilt: 52, distance: 62 };
  const VILLAGE: Plan = { targetX: 1, targetY: 1.2, targetZ: 27, orbit: -10, tilt: 18, distance: 22 };
  return sceneFor(s, [
    ...cielNuit('nuit', { lune: { x: 800, y: 470 } }),
    vue('nyos-nuit', { nuit: true, lumieres: CASES.map((_, k) => tTue + 1.4 + k * 0.28), gaz: { t0: tTue - 0.6, trajet: 2.6, n: 24 } }, HAUT, [
      kf(0, HAUT),
      kf(tTue + 0.4, { ...VILLAGE, easing: 'ease-in-out' }),
      kf(fin, { orbit: -4, distance: 20, easing: 'linear' }),
    ]),
    {
      type: 'group',
      id: 'titres',
      keyframes: [kf(tTue, { opacity: 1, y: 0 }), kf(tTue + 0.4, { opacity: 0, y: -60, easing: 'ease-in' })],
      layers: [
        titreToon('date', '21 AOÛT 1986', 560, 140, 0.1),
        titreToon('pays', 'CAMEROUN', 700, 74, Math.max(0.4, at(s, 'cameroun') - 0.25), { color: PT.white }),
      ],
    },
    stampAt('bilan', '1 746 morts', tSommeil, CX, 640, '#e63946', { size: 84, rotate: -7 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneLac(): SceneInput {
  const s = 'lac';
  const tAutour = at(s, 'tout');
  const fin = dureeScene(s);
  const CRATERE: Plan = { targetX: 0, targetY: 0, targetZ: 2, orbit: -25, tilt: 40, distance: 40 };
  const PRES: Plan = { targetX: -4.5, targetY: 1, targetZ: 32, orbit: -30, tilt: 22, distance: 13 };
  return sceneFor(s, [
    vue('nyos-jour', { berger: { t0: tAutour - 0.3, t1: fin } }, CRATERE, [
      kf(0, CRATERE),
      kf(tAutour - 0.5, { orbit: -5, tilt: 34, distance: 36, easing: 'ease-in-out' }),
      kf(tAutour + 1.3, { ...PRES, easing: 'ease-in-out' }),
      kf(fin, { orbit: -20, distance: 12, easing: 'linear' }),
    ]),
    cartouche('nom-lac', 'LAC NYOS', CX, 520, 0.3, tAutour - 0.2, { size: 70 }),
    cartouche('ancien-volcan', 'UN ANCIEN VOLCAN', CX, 640, Math.max(0.6, at(s, 'cratère') - 0.1), tAutour - 0.2, { size: 46, color: '#ffffff' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneGrondement(): SceneInput {
  const s = 'grondement';
  const tGr = at(s, 'grondement');
  const tVague = at(s, 'soulève');
  const tRouge = at(s, 'rouge');
  const fin = dureeScene(s);
  cue(s, tGr, 'riser');
  cue(s, tVague, 'hit');
  const BORD: Plan = { targetX: 0, targetY: 1.5, targetZ: 0, orbit: 18, tilt: 14, distance: 25 };
  return sceneFor(s, [
    ...cielNuit('nuit-2', { lune: { x: 230, y: 430 }, seed: 9 }),
    vue('nyos-eruption', { nuit: true, lumieres: true, eruption: { bulles: tGr - 0.1, vague: tVague + 0.2, rouge: tRouge - 0.2 } }, BORD, [
      kf(0, { ...BORD, distance: 28 }),
      kf(tGr, { distance: 25, easing: 'ease-in-out' }),
      ...secousse(tGr + 0.05, 18, 1.4),
      ...secousse(tVague + 0.25, 18, 2.6),
      kf(tRouge, { tilt: 30, distance: 24, orbit: 10, easing: 'ease-in-out' }),
      kf(fin, { orbit: 4, tilt: 38, distance: 26, easing: 'linear' }),
    ]),
    bulle('boum', 'BRRRRMMM…', CX, 560, tGr - 0.05, tVague, { size: 70, width: 600 }),
    flash('eclat', tVague + 0.3, 0.35, '#d8f1ff'),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneNuage(): SceneInput {
  const s = 'nuage';
  const tGaz = at(s, 'gaz');
  const fin = dureeScene(s);
  // Vue de côté sur la vallée : le nuage coule du lac (à droite) vers le village (à gauche).
  const COTE: Plan = { targetX: 0, targetY: 0.5, targetZ: 7, orbit: 80, tilt: 26, distance: 32 };
  return sceneFor(s, [
    ...cielNuit('nuit-3', { lune: { x: 860, y: 420 }, seed: 13 }),
    vue('nyos-nuage', { nuit: true, lumieres: true, eauRouge: true, gaz: { t0: 0.2, trajet: fin - 0.6, n: 34 } }, COTE, [
      kf(0, COTE),
      kf(fin, { targetZ: 25, orbit: 74, distance: 30, easing: 'ease-in-out' }),
    ]),
    cartouche('co2', 'GAZ CARBONIQUE (CO2)', CX, 560, tGaz - 0.1, fin, { size: 54, color: '#bfe3d6' }),
    cartouche('lourd', 'PLUS LOURD QUE L’AIR ↓', CX, 680, Math.max(0.5, at(s, 'lourd') - 0.1), fin, { size: 42, color: '#ffffff' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneVillages(): SceneInput {
  const s = 'villages';
  const tRespire = at(s, 'respire');
  const tSurv = at(s, 'survivants');
  const tSilence = at(s, 'silence');
  const fin = dureeScene(s);
  const RUE: Plan = { targetX: 1, targetY: 0.8, targetZ: 28, orbit: -28, tilt: 24, distance: 17 };
  const aube: LayerInput = {
    type: 'path',
    id: 'aube',
    shape: { type: 'rect', x: 0, y: 0, width: W, height: 1920 },
    fill: { type: 'linear', angle: 180, stops: [['#6a8fd6', 0], ['#f7b7a3', 0.42], ['#ffd9a0', 0.6], [PT.grass, 0.61], [PT.grassDark, 1]] },
    keyframes: [kf(tSurv - 0.6, { opacity: 0 }), kf(tSurv + 0.4, { opacity: 1, easing: 'ease-in-out' })],
  };
  return sceneFor(s, [
    ...cielNuit('nuit-4', { lune: false, seed: 17 }),
    aube,
    vue('nyos-village', {
      nuit: true,
      eauRouge: true,
      lumieres: CASES.map((_, k) => 0.4 + k * 0.32),
      chutes: VACHES.map((_, k) => 0.7 + k * 0.35),
      gaz: { t0: -2.2, trajet: 2.4, n: 30, dissipe: tSurv - 0.6 },
      survivant: tSurv + 0.2,
    }, RUE, [
      kf(0, RUE),
      kf(tRespire + 0.5, { orbit: -16, distance: 16, easing: 'ease-in-out' }),
      kf(tSurv, { targetX: 1, targetY: 0.5, targetZ: 28, orbit: -40, tilt: 30, distance: 7.5, easing: 'ease-in-out' }),
      kf(fin, { orbit: -28, distance: 8.5, easing: 'linear' }),
    ]),
    cartouche('distance', 'JUSQU’À 25 KM', CX, 560, 0.2, tSurv - 0.4, { size: 62 }),
    cartouche('heures', 'DES HEURES PLUS TARD…', CX, 470, tSurv - 0.1, tSilence + 0.8, { size: 52, color: '#ffffff' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneExplication(): SceneInput {
  const s = 'explication';
  const tMagma = at(s, 'magma');
  const tFond = at(s, 'fond');
  const tSoda = at(s, 'soda');
  const tCoup = at(s, 'coup');
  const fin = dureeScene(s);
  cue(s, tCoup, 'hit');
  // Coupe du lac : terre, eau claire en haut, eau chargée de gaz au fond, magma dessous.
  const terre = '#9b6a43';
  const bloc: Object3DInput[] = [
    { id: 'herbe', geometry: { type: 'box', width: 2.2, height: 0.3, depth: 5 }, color: PT.grass, x: -4.6, y: 0.15 },
    { id: 'herbe-2', geometry: { type: 'box', width: 2.2, height: 0.3, depth: 5 }, color: PT.grass, x: 4.6, y: 0.15 },
    { id: 'terre-g', geometry: { type: 'box', width: 2.2, height: 5.6, depth: 5 }, color: terre, x: -4.6, y: -2.8 },
    { id: 'terre-d', geometry: { type: 'box', width: 2.2, height: 5.6, depth: 5 }, color: terre, x: 4.6, y: -2.8 },
    { id: 'terre-bas', geometry: { type: 'box', width: 11.4, height: 2.4, depth: 5 }, color: '#7d5233', y: -6.8 },
    { id: 'eau-claire', geometry: { type: 'box', width: 7, height: 2.2, depth: 5 }, color: '#5cc3ee', y: -1.1 },
    { id: 'eau-gaz', geometry: { type: 'box', width: 7, height: 3.4, depth: 5 }, color: '#2b4f9a', y: -3.9, keyframes: [kf3(tFond - 0.6, { scaleY: 0.25, y: -5.2 }), kf3(tFond + 1.2, { scaleY: 1, y: -3.9, easing: 'ease-in-out' })] },
    { id: 'magma', geometry: { type: 'rock', radius: 1.8, detail: 1, roughness: 0.3, seed: 3 }, color: '#ff7a3d', emissive: true, y: -9.6, scaleX: 1.8, keyframes: Array.from({ length: 10 }, (_, k) => kf3(k * 1, { scale: k % 2 ? 1 : 1.06, easing: 'ease-in-out' })) },
  ];
  // Bulles de gaz : du magma vers le fond du lac (bouclées), puis toutes remontent d'un coup.
  for (let k = 0; k < 18; k++) {
    const x = +(-2.8 + (k % 6) * 1.1).toFixed(2), z = 2.6;
    const t = tMagma - 0.3 + (k % 9) * 0.35;
    bloc.push({
      id: `gaz-bulle-${k}`, geometry: { type: 'sphere', radius: 0.32, detail: 0 }, color: '#e6f6ef', outline: false, depthBias: -20, x, z, y: -8.5,
      keyframes: [kf3(t, { y: -8.5, scale: 0 }), kf3(t + 0.2, { scale: 1 }), kf3(t + 1.4, { y: -4 - (k % 3) * 0.6, easing: 'ease-out' }), kf3(tCoup - 0.05, { y: -3.6 - (k % 3) * 0.5 }), kf3(tCoup + 0.7, { y: 3 + (k % 4) * 1.2, scale: 1.8, easing: 'ease-in' }), kf3(tCoup + 1.1, { scale: 0 })],
    });
  }
  // La bouteille de soda (à droite du bloc, la caméra s'y déplace).
  const BX = 11;
  const verre = '#6fd08c';
  bloc.push(
    { id: 'bouteille', geometry: { type: 'cylinder', radiusTop: 1, radiusBottom: 1, height: 4, segments: 14 }, color: verre, x: BX, y: -2.5, keyframes: [kf3(tSoda + 0.4, { rotate: 0 }), ...[0, 1, 2, 3, 4, 5].map((k) => kf3(tSoda + 0.6 + k * 0.08, { rotate: k % 2 ? -6 : 6, easing: 'linear' })), kf3(tCoup, { rotate: 0 })] },
    { id: 'epaule', geometry: { type: 'cylinder', radiusTop: 0.38, radiusBottom: 1, height: 0.9, segments: 14 }, color: verre, x: BX, y: -0.05 },
    { id: 'goulot', geometry: { type: 'cylinder', radiusTop: 0.36, radiusBottom: 0.38, height: 1.1, segments: 12 }, color: verre, x: BX, y: 0.95 },
    { id: 'capsule', geometry: { type: 'cylinder', radiusTop: 0.44, radiusBottom: 0.44, height: 0.28, segments: 12 }, color: '#e63946', x: BX, y: 1.62, keyframes: [kf3(tCoup, { x: BX, y: 1.62, rotateX: 0 }), kf3(tCoup + 0.6, { y: 8, x: BX + 2, rotateX: 400, easing: 'ease-out' })] },
    { id: 'etiquette', geometry: { type: 'cylinder', radiusTop: 1.03, radiusBottom: 1.03, height: 1.3, segments: 14 }, color: PT.yellow, x: BX, y: -2.4, depthBias: -0.05 },
    ...Array.from({ length: 10 }, (_, k): Object3DInput => ({
      id: `mousse-${k}`, geometry: { type: 'sphere', radius: 0.6, detail: 1 }, color: '#fffbe8', x: BX, y: 1.2,
      keyframes: [kf3(tCoup, { scale: 0, y: 1.7, x: BX }), kf3(tCoup + 0.5 + (k % 4) * 0.08, { scale: 1 + (k % 3) * 0.35, y: 3.4 + k * 0.7, x: BX + ((k % 5) - 2) * 0.5, easing: 'ease-out' })],
    })),
  );
  const COUPE: Plan = { targetX: 0, targetY: -3.8, targetZ: 0, orbit: 0, tilt: 8, distance: 36 };
  return sceneFor(s, [
    monde3D('coupe', bloc, COUPE, [
      kf(0, { ...COUPE, distance: 38 }),
      kf(tSoda - 0.3, { distance: 35, orbit: 8, easing: 'ease-in-out' }),
      kf(tSoda + 0.4, { targetX: BX, targetY: -1, orbit: 0, distance: 15, easing: 'ease-in-out' }),
      kf(tCoup - 0.1, { distance: 14, easing: 'linear' }),
      kf(tCoup + 0.3, { targetY: 1, distance: 18, easing: 'ease-out' }),
      kf(fin, { distance: 19 }),
    ], { fog: false }),
    cartouche('etiquette-magma', 'MAGMA', CX, 1240, Math.max(0.3, tMagma - 0.1), tSoda, { size: 50, color: '#ffad3b' }),
    cartouche('etiquette-gaz', 'EAU CHARGÉE DE GAZ', CX, 560, tFond - 0.1, tSoda, { size: 46, color: '#bcd6ff' }),
    bulle('pschitt', 'PSCHHHHT !', CX, 520, tCoup + 0.05, fin, { size: 76, width: 620 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/** Le lac Kivu : un grand lac bordé de villes. */
function kivu(): Object3DInput[] {
  const rnd = seeded(77);
  const objets: Object3DInput[] = [sol3D('sol-kivu', 9, { size: 160, height: 0.25 }), eau3D('kivu', 0, 0, 24, { teinte: '#3fa7d6' })];
  for (let k = 0; k < 64; k++) {
    const a = (k / 64) * Math.PI * 2 + rnd() * 0.05;
    const r = 26 + rnd() * 5;
    const h = 0.8 + rnd() * 1.8;
    objets.push({ id: `maison-${k}`, geometry: { type: 'box', width: 1.4, height: h, depth: 1.4 }, color: ['#f6e7c1', '#e2513b', '#ffd23f', '#9fd8ff'][k % 4]!, x: +(Math.sin(a) * r).toFixed(2), y: h / 2, z: +(Math.cos(a) * r).toFixed(2), rotateY: Math.round(rnd() * 90), shadow: true });
  }
  for (let k = 0; k < 10; k++) objets.push(colline3D(`kivu-colline-${k}`, +(Math.sin(k * 0.63) * 40).toFixed(1), +(Math.cos(k * 0.63) * 40).toFixed(1), 6, 5 + (k % 3) * 2, { teinte: k % 2 ? PT.grassDark : '#5fae4e' }));
  return objets;
}

function sceneAujourdhui(): SceneInput {
  const s = 'aujourdhui';
  const tKivu = at(s, 'kivu');
  const tPlus = at(s, 'plus');
  const fin = dureeScene(s);
  cue(s, tPlus, 'stamp');
  const TUYAU: Plan = { targetX: 0, targetY: 2.5, targetZ: 0, orbit: -30, tilt: 16, distance: 24 };
  const KIVU: Plan = { targetX: 0, targetY: 0, targetZ: 0, orbit: 20, tilt: 48, distance: 85 };
  return sceneFor(s, [
    { ...monde3D('nyos-tuyau', nyos({ tuyau: true }), TUYAU, [kf(0, TUYAU), kf(tKivu, { orbit: -10, distance: 22, easing: 'ease-in-out' })]), end: tKivu + 0.35 },
    { ...monde3D('lac-kivu', kivu(), KIVU, [kf(0, KIVU), kf(fin - tKivu + 0.3, { orbit: 34, distance: 75, easing: 'ease-in-out' })], { fog: { color: PT.horizon, near: 60, far: 170 } }), start: tKivu, keyframes: [] },
    { type: 'path', id: 'raccord', shape: { type: 'rect', x: 0, y: 0, width: W, height: 1920 }, fill: '#ffffff', keyframes: [kf(tKivu - 0.15, { opacity: 0 }), kf(tKivu, { opacity: 1, easing: 'ease-in' }), kf(tKivu + 0.35, { opacity: 0, easing: 'ease-out' })] },
    cartouche('degazage', 'DÉGAZAGE DEPUIS 2001', CX, 560, 0.3, tKivu - 0.2, { size: 54 }),
    cartouche('kivu-nom', 'LAC KIVU', CX, 540, tKivu + 0.2, fin, { size: 72 }),
    cartouche('kivu-hab', '2 MILLIONS D’HABITANTS AUTOUR', CX, 660, tKivu + 0.6, fin, { size: 40, color: '#ffffff' }),
    stampAt('kivu-gaz', 'Bien plus de gaz', tPlus, CX, 860, '#e63946', { size: 70, rotate: -6 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneVerdict(): SceneInput {
  const s = 'verdict';
  const ORBITE: Plan = { targetX: 0, targetY: 0, targetZ: 6, orbit: 0, tilt: 30, distance: 46 };
  return verdictToon(A, s, [
    { label: 'Le lac tueur', stamp: 'PROUVÉ', word: 'prouvé' },
    { label: 'Une malédiction', stamp: 'LÉGENDE', word: 'légende' },
    { label: 'Le déclencheur de l’éruption', stamp: 'DÉBATTU', word: 'débattu' },
  ], [vue('nyos-verdict', { tuyau: true }, ORBITE, [kf(0, ORBITE), kf(A.total - seg(s).start, { orbit: 40, easing: 'linear' })])]);
}

/* ───────────── Storyboard ───────────── */

export function build() {
  CUES.length = 0;
  const scenes = [sceneAccroche(), sceneLac(), sceneGrondement(), sceneNuage(), sceneVillages(), sceneExplication(), sceneAujourdhui(), sceneVerdict()];
  const storyboard = episode('L’Énigme Vraie — 13 · Le lac Nyos', scenes, [...header('DOSSIER N°13 · LE LAC NYOS', A.total), ...A.captions()], { fonts: [FT.title], grain: 0.03 });
  return { storyboard, narration: NARRATION, cues: A.sortedCues(), total: A.total };
}

export const fiche = () => `# 13 — Le lac Nyos, le lac qui tue (dessin animé 3D)

- **Titre (couverture)** : Ce lac a tué 1 746 personnes en une nuit
- **Durée** : ${A.total} s (> 60 s : éligible Creator Rewards)
- **Verdict** : le lac tueur → PROUVÉ · une malédiction → LÉGENDE · le déclencheur de l'éruption → DÉBATTU
- **Production** : moteur de motion design, calque 3D « dessin animé » (scene3d) + voix ElevenLabs + musique originale

## Script (voix)

${NARRATION.map((s) => `**[${s.start.toFixed(1)}–${s.end.toFixed(1)} s]** ${s.text.replace(/\*/g, '')}`).join('\n\n')}

## Description

\`\`\`
21 août 1986 : un lac du Cameroun tue plus de 1 700 personnes en une nuit, sans un cri. Ce qui est prouvé, ce qui est légende. 🔎 Sources en commentaire épinglé.
#histoirevraie #mystere #lacnyos #cameroun #catastrophe #science #enigme #apprendresurtiktok #faitsreels
\`\`\`

## Commentaire à épingler

\`\`\`
📚 Sources : Kling et al., « The 1986 Lake Nyos gas disaster in Cameroon, West Africa », Science 236 (1987) ; Halbwachs et al., « Degassing the "killer lakes" Nyos and Monoun, Cameroon », Eos 85 (2004) ; Schmid et al., Geochemistry, Geophysics, Geosystems 6 (2005), sur le gaz du lac Kivu. Tu vivrais au bord ? 👇
\`\`\`

## Points vérifiés

- 21 août 1986, en soirée (vers 21 h 30), lac Nyos, région du Nord-Ouest du Cameroun : lac de cratère volcanique (maar), profond d'environ 200 m.
- Bilan officiel : 1 746 morts et environ 3 500 têtes de bétail ; victimes jusqu'à environ 25 km du lac, surtout dans les vallées en contrebas.
- Éruption limnique : le gaz carbonique d'origine magmatique, dissous sous pression dans les eaux profondes, s'est libéré brutalement ; vague jusqu'à environ 25 m sur la rive sud ; eaux devenues rouge-brun (fer des eaux profondes oxydé).
- Le CO₂ est plus lourd que l'air : le nuage a suivi les vallées vers les villages. Des survivants sont restés inconscients plusieurs heures.
- Déclencheur discuté (glissement de terrain, pluie froide, vent, petite activité volcanique) : non tranché → DÉBATTU.
- Dégazage par colonnes (tuyaux) depuis 2001 (projet franco-camerounais), renforcé en 2011.
- Lac Kivu (Rwanda / RD Congo) : contient bien plus de gaz dissous (CO₂ et méthane) que Nyos ; environ 2 millions d'habitants sur ses rives.
- Prudence : la « malédiction » renvoie aux croyances et rumeurs locales ; aucune n'est retenue par les enquêtes scientifiques → LÉGENDE.

## Miniature

Image extraite vers 7 s (village de cases sous la lune, nuit, tampon « 1 746 morts ») : \`miniature.jpg\`.
`;
