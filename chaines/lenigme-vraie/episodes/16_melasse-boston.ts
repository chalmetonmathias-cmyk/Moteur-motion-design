/**
 * L'Énigme Vraie — Dossier n°16 : la vague de mélasse de Boston (≈ 63 s), en « dessin animé 3D ».
 *
 * Verdict : la vague de mélasse → PROUVÉ ; le redoux comme déclencheur → DÉBATTU ;
 * l'odeur qui flotte encore → LÉGENDE.
 *
 * Décor : le port du North End en janvier 1919 (pavés, neige), la cuve géante de
 * la Purity Distilling, le métro aérien d'Atlantic Avenue, les immeubles de brique.
 */
import type { LayerInput, Object3DInput, SceneInput } from '../../../src/types/storyboard.ts';
import { CX, H, W, X, atelier, episode, gradient, header, kf, stampAt, type AudioCueType, type Segment } from '../charte.ts';
import {
  FT, HABILLAGE_TOON, PT, bulle, cartouche, flash, kf3, marche, mer3D, monde3D, nocturne, personnage3D, secousse,
  titreToon, verdictToon, type Look, type Plan,
} from '../toon.ts';

export const ID = '16_melasse-boston';

/* ───────────── Narration ───────────── */
export const NARRATION: Segment[] = [
  { id: 'accroche', start: 0, end: 6.6, text: 'Boston, 1919. Une vague de huit mètres dévale les rues du port. Pas de l’eau… de la *mélasse*.' },
  { id: 'cuve', start: 6.6, end: 15, text: 'Sur le port trône une cuve géante : quinze mètres de haut, près de neuf millions de litres de mélasse… pour fabriquer de l’*alcool*.' },
  { id: 'fuites', start: 15, end: 23.6, text: 'Dès le début, elle fuit. Les enfants du quartier remplissent leurs tasses. La société, elle, la repeint en *marron* pour cacher les coulures.' },
  { id: 'explosion', start: 23.6, end: 29.8, text: 'Le 15 janvier, à midi et demi, les rivets claquent comme une mitrailleuse. La cuve *éclate*.' },
  { id: 'vague', start: 29.8, end: 36.6, text: 'Le flot écrase des maisons, tord le métro aérien et emporte chevaux et passants. *Vingt et un morts*.' },
  { id: 'piege', start: 36.6, end: 42.6, text: 'Le soir, le froid épaissit la mélasse : les secouristes avancent comme dans de la *colle*.' },
  { id: 'proces', start: 42.6, end: 50.2, text: 'La société accuse une bombe d’anarchistes. Mais après trois ans d’enquête : cuve trop fine, jamais testée. *Coupable*.' },
  { id: 'verdict', start: 50.2, end: 59.6, text: 'La vague de mélasse : *prouvé*. Le redoux comme déclencheur : *débattu*. L’odeur qui flotte encore : *légende*. Et toi, tu y crois ?' },
];

const A = atelier(NARRATION, 61, { habillage: HABILLAGE_TOON });
export const applyVoice = A.applyVoice;
const { seg, at, sceneFor } = A;
const CUES = A.cues;
const cue = (id: string, tLocal: number, type: AudioCueType) => CUES.push({ t: +(seg(id).start + tLocal).toFixed(3), type });
const dureeScene = (id: string) => seg(id).end - seg(id).start + X;

/* ───────────── Palette & personnages ───────────── */

const MEL = '#4a2410';
const ACIER = '#8f969c';
const BRIQUES = ['#a8503a', '#b8643f', '#8e4434', '#c47a4a', '#9a5a44'];
const PASSANTS: Look[] = [
  { haut: '#4a4a55', bas: '#2a2a33', coiffe: 'chapeau', coiffeCouleur: '#2a2230', barbe: false },
  { haut: '#7a5a3a', bas: '#3a3030', coiffe: 'feutre', coiffeCouleur: '#4a3a2a', barbe: '#5a3a20' },
  { haut: '#3f5a7a', bas: '#3f5a7a', robe: true, coiffe: 'bonnet', coiffeCouleur: '#8a2a3a', barbe: false },
  { haut: '#6a3a3a', bas: '#2a2a33', coiffe: 'bonnet', coiffeCouleur: '#3a4a6a', barbe: false },
  { haut: '#5a6a4a', bas: '#3a3a2a', coiffe: 'chapeau', coiffeCouleur: '#3a3020', barbe: '#7a5236' },
];
const ENFANTS: Look[] = [
  { haut: '#c0392b', bas: '#3a3a4a', coiffe: 'bonnet', coiffeCouleur: '#2a3a5a', barbe: false, taille: 0.6 },
  { haut: '#2f7a5a', bas: '#4a3a2a', coiffe: 'cheveux', cheveux: '#c08a3a', barbe: false, taille: 0.58 },
  { haut: '#d9a632', bas: '#3a3a4a', coiffe: 'bonnet', coiffeCouleur: '#c0392b', barbe: false, taille: 0.55 },
];
const MARIN: Look = { haut: '#f4f4f0', bas: '#1f2f5a', coiffe: 'bonnet', coiffeCouleur: '#ffffff', barbe: false };
const JUGE: Look = { peau: '#f0c8a6', haut: '#1c1c24', bas: '#1c1c24', robe: true, coiffe: 'cheveux', cheveux: '#e8e4dc', barbe: '#e8e4dc' };
const AVOCAT: Look = { haut: '#3a3a48', bas: '#2a2a33', coiffe: 'cheveux', cheveux: '#3a2a1a', barbe: false };

/* ───────────── Décor ───────────── */

const TANK = { x: -6, z: -10, R: 7, H: 11 };
const Z_METRO = 4;
/** Côté « port » de la cuve (vers le sud-est) : champ dégagé pour les caméras. */
const A_PORT = 140;
const autour = (r: number, da = 0) => {
  const a = ((A_PORT + da) * Math.PI) / 180;
  return { x: +(TANK.x + r * Math.sin(a)).toFixed(3), z: +(TANK.z + r * Math.cos(a)).toFixed(3) };
};

/** Immeuble de brique (fenêtres sur la façade +z, corniche) ; origine au sol. */
function immeuble(id: string, x: number, z: number, w: number, h: number, d: number, k: number, rotY = 0): Object3DInput {
  const ch: Object3DInput[] = [
    { id: `${id}-murs`, geometry: { type: 'box', width: w, height: h, depth: d }, color: BRIQUES[k % BRIQUES.length]!, y: h / 2 },
    { id: `${id}-corniche`, geometry: { type: 'box', width: w + 0.4, height: 0.4, depth: d + 0.4 }, color: '#e8dcc4', y: h - 0.2 },
  ];
  const cols = Math.max(1, Math.floor(w / 2)), etages = Math.max(1, Math.floor((h - 1) / 3));
  for (let e = 0; e < etages; e++)
    for (let c = 0; c < cols; c++)
      ch.push({ id: `${id}-f-${e}-${c}`, geometry: { type: 'box', width: 0.75, height: 1.15, depth: 0.05 }, color: (e + c + k) % 4 ? '#2f3a4a' : '#ffd77a', x: +(-w / 2 + (c + 0.5) * (w / cols)).toFixed(2), y: 1.9 + e * 3, z: d / 2 + 0.03, depthBias: -0.3, outline: false });
  return { id, x, z, rotateY: rotY, shadow: true, children: ch };
}

/** Métro aérien (tablier + piliers) le long de x ; `tordu` : piliers qui plient à l'instant t. */
function metro(o: { tordu?: number; train?: { t0: number; t1: number; x0: number; x1: number } } = {}): Object3DInput[] {
  const out: Object3DInput[] = [
    { id: 'tablier', geometry: { type: 'box', width: 140, height: 0.9, depth: 3.2 }, color: '#3e5a4c', y: 6.4, z: Z_METRO },
    { id: 'garde-corps', geometry: { type: 'box', width: 140, height: 0.5, depth: 0.15 }, color: '#2f4a3c', y: 7.1, z: Z_METRO + 1.5, outline: false },
  ];
  for (let k = -8; k <= 8; k++) {
    const x = k * 8;
    const plie = o.tordu !== undefined && (k === -1 || k === 0);
    out.push({
      id: `pilier-${k}`, x, z: Z_METRO,
      ...(plie ? { keyframes: [kf3(o.tordu! - 0.01, { rotateX: 0 }), kf3(o.tordu! + 0.5, { rotateX: k ? 14 : 22, easing: 'ease-out' })] } : {}),
      children: [{ id: `pilier-${k}-fut`, geometry: { type: 'box', width: 0.5, height: 6, depth: 0.5 }, color: '#355046', y: 3 }],
    });
  }
  if (o.train) {
    const t = o.train;
    out.push({
      id: 'train', y: 6.85, z: Z_METRO, x: t.x0,
      keyframes: [kf3(t.t0, { x: t.x0 }), kf3(t.t1, { x: t.x1, easing: 'ease-out' })],
      children: [0, 1].map((c): Object3DInput => ({
        id: `wagon-${c}`, x: -c * 9.4,
        children: [
          { id: `wagon-${c}-caisse`, geometry: { type: 'box', width: 9, height: 2.6, depth: 2.6 }, color: '#8a2a2a', y: 1.3 },
          { id: `wagon-${c}-toit`, geometry: { type: 'box', width: 9.2, height: 0.3, depth: 2.8 }, color: '#4a1a1a', y: 2.7 },
          ...[-3, -1, 1, 3].map((wx, j): Object3DInput => ({ id: `wagon-${c}-vitre-${j}`, geometry: { type: 'box', width: 1.2, height: 0.9, depth: 0.05 }, color: '#ffd77a', x: wx, y: 1.6, z: 1.33, depthBias: -0.3, outline: false })),
        ],
      })),
    });
  }
  return out;
}

/** Douelle de la cuve (plaque d'acier) ; pivot au pied, face extérieure vers +z local. */
function cuve(o: { peinte?: number | 'oui' | 'non'; eclat?: number; fuites?: number } = {}): Object3DInput[] {
  const { R, H: HT } = TANK;
  const n = 16;
  const out: Object3DInput[] = [];
  const peinte = o.peinte ?? 'oui';
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) / n) * Math.PI * 2;
    // Plaque découpée en 4 tronçons : leur centre de tri reste proche des décors plaqués (rivets, coulures, peinture).
    const larg = ((2 * Math.PI * R) / n) * 1.03, NS = 4, hs = HT / NS;
    const ch: Object3DInput[] = Array.from({ length: NS }, (_, j): Object3DInput => ({ id: `douelle-${k}-acier-${j}`, geometry: { type: 'box', width: larg, height: hs, depth: 0.3 }, color: ACIER, y: hs * (j + 0.5) }));
    if (o.fuites !== undefined) {
      // Coulures de mélasse : traînées qui s'allongent vers le bas.
      for (let c = 0; c < 2; c++) {
        const t = o.fuites + ((k + c * 2) % 5) * 0.35;
        ch.push({ id: `douelle-${k}-coulure-${c}`, x: +((((k * 0.37 + c * 0.5) % 1) - 0.5) * larg * 0.8).toFixed(2), y: 2.4 + ((k + c) % 3) * 2.6, z: 0.19, keyframes: [kf3(t - 0.01, { scaleY: 0 }), kf3(t + 1.6, { scaleY: 1, easing: 'ease-out' })], children: [
          { id: `douelle-${k}-coulure-${c}-trainee`, geometry: { type: 'box', width: 0.42, height: 2, depth: 0.05 }, color: MEL, y: -1, depthBias: -0.25, outline: false },
          { id: `douelle-${k}-coulure-${c}-goutte`, geometry: { type: 'sphere', radius: 0.26, detail: 0 }, color: MEL, y: -2, z: 0.05, depthBias: -0.3, outline: false },
        ] });
      }
    }
    if (peinte !== 'non') {
      for (let j = 0; j < NS; j++) {
        const tp = peinte === 'oui' ? undefined : peinte + k * 0.05 + j * 0.12;
        ch.push({ id: `douelle-${k}-peinture-${j}`, geometry: { type: 'box', width: larg, height: hs, depth: 0.08 }, color: '#5e3a22', y: hs * (j + 0.5), z: 0.24, depthBias: -0.45, ...(tp !== undefined ? { keyframes: [kf3(tp - 0.01, { opacity: 0, scaleY: 0.01 }), kf3(tp, { opacity: 1 }), kf3(tp + 0.3, { scaleY: 1, easing: 'ease-out' })] } : {}) });
      }
    }
    // Rangées de rivets (bandes sombres), par-dessus la peinture.
    for (const ry of [2.2, 4.6, 7, 9.4]) ch.push({ id: `douelle-${k}-rivets-${ry}`, geometry: { type: 'box', width: larg, height: 0.14, depth: 0.05 }, color: '#4a3a30', y: ry, z: 0.3, depthBias: -0.6, outline: false });
    const x = +(TANK.x + R * Math.sin(a)).toFixed(3), z = +(TANK.z + R * Math.cos(a)).toFixed(3);
    const deg = +((a * 180) / Math.PI).toFixed(1);
    const vol = o.eclat !== undefined
      ? { keyframes: [kf3(o.eclat + (k % 4) * 0.04, { rotateX: 0, x, z, y: 0 }), kf3(o.eclat + 0.9 + (k % 3) * 0.15, { rotateX: 84 + (k % 3) * 4, x: +(x + Math.sin(a) * 4).toFixed(2), z: +(z + Math.cos(a) * 4).toFixed(2), easing: 'ease-in' })] }
      : {};
    out.push({ id: `douelle-${k}`, x, z, rotateY: deg, ...vol, children: ch });
  }
  // Toit conique.
  out.push({
    id: 'toit-cuve', geometry: { type: 'cylinder', radiusTop: 0.6, radiusBottom: R + 0.3, height: 1.6, segments: 16 }, color: peinte === 'non' ? '#7d848a' : '#5e3a22', x: TANK.x, y: HT + 0.8, z: TANK.z,
    ...(o.eclat !== undefined ? { keyframes: [kf3(o.eclat, { y: HT + 0.8, rotate: 0 }), kf3(o.eclat + 0.6, { y: HT + 9, rotate: 25, easing: 'ease-out' }), kf3(o.eclat + 1.5, { y: 0.8, rotate: 40, x: TANK.x + 9, easing: 'ease-in' })] } : {}),
  });
  if (o.eclat !== undefined) {
    const te = o.eclat;
    // La colonne de mélasse s'affaisse…
    out.push({ id: 'colonne', x: TANK.x, z: TANK.z, keyframes: [kf3(te - 0.01, { opacity: 0 }), kf3(te + 0.05, { opacity: 1, scaleY: 1, scale: 1 }), kf3(te + 1.1, { scaleY: 0.25, scale: 1.6, easing: 'ease-in' }), kf3(te + 1.4, { opacity: 0 })], children: [{ id: 'colonne-mel', geometry: { type: 'cylinder', radiusTop: R - 0.3, radiusBottom: R - 0.2, height: HT - 0.6, segments: 16 }, color: MEL, y: (HT - 0.6) / 2 }] });
    // … et se répand au sol (dessinée comme un sol).
    out.push(nappe('nappe-cuve', TANK.x, TANK.z, te + 0.3, te + 2.2, 34));
  }
  return out;
}

/** Nappe de mélasse au sol, qui s'étend de 0 à `r` entre t0 et t1. */
const nappe = (id: string, x: number, z: number, t0: number, t1: number, r: number, o: Partial<Object3DInput> = {}): Object3DInput => ({
  id, x, z, ...o,
  keyframes: [kf3(t0 - 0.01, { scale: 0.01 }), kf3(t1, { scale: 1, easing: 'ease-out' })],
  children: [{ id: `${id}-disque`, geometry: { type: 'cylinder', radiusTop: r, radiusBottom: r, height: 0.04, segments: 24 }, color: MEL, y: 0.06, ground: true, outline: false, depthBias: -30 }],
});

/** Mur de mélasse qui avance (selon z) ; `trajet` : [t, z]. */
function vagueMelasse(id: string, o: { x?: number; largeur: number; hauteur: number; trajet: [number, number][]; rotY?: number }): Object3DInput {
  const hgt = o.hauteur, n = Math.max(3, Math.round(o.largeur / (hgt * 0.7)));
  const [t0, z0] = o.trajet[0]!;
  const crete: Object3DInput[] = Array.from({ length: n }, (_, k) => ({
    id: `${id}-crete-${k}`, geometry: { type: 'sphere', radius: hgt * 0.42, detail: 1 }, color: MEL,
    x: +(-o.largeur / 2 + (k + 0.5) * (o.largeur / n)).toFixed(2), y: hgt * (0.55 + (k % 2) * 0.1), z: 0.4, scaleZ: 0.7,
    keyframes: Array.from({ length: 8 }, (_, j) => kf3(t0 + j * 0.35 + k * 0.05, { scaleY: j % 2 ? 1.12 : 0.92, easing: 'ease-in-out' })),
  }));
  const reflets: Object3DInput[] = Array.from({ length: n }, (_, k) => ({
    id: `${id}-reflet-${k}`, geometry: { type: 'sphere', radius: hgt * 0.1, detail: 0 }, color: '#c98a4a', emissive: true, outline: false,
    x: +(-o.largeur / 2 + (k + 0.5) * (o.largeur / n) - hgt * 0.12).toFixed(2), y: hgt * (0.82 + (k % 2) * 0.1), z: hgt * 0.25, scaleX: 1.6, scaleY: 0.6, depthBias: -0.5,
  }));
  return {
    id, x: o.x ?? 0, z: z0, rotateY: o.rotY ?? 0,
    keyframes: [kf3(t0 - 0.01, { scale: 0.01 }), kf3(t0, { scale: 1 }), ...o.trajet.map(([t, z]) => kf3(t, { z, easing: 'linear' }))],
    children: [
      { id: `${id}-corps`, geometry: { type: 'box', width: o.largeur, height: hgt * 0.75, depth: 5 }, color: MEL, y: hgt * 0.37, z: -2.2 },
      ...crete, ...reflets,
    ],
  };
}

/** Le quartier : port, quai, métro aérien, immeubles, cuve. */
function northEnd(o: { cuve?: Parameters<typeof cuve>[0] | false; metro?: Parameters<typeof metro>[0]; neige?: boolean } = {}): Object3DInput[] {
  const out: Object3DInput[] = [
    mer3D('port', { y: -0.8, teinte: '#3f7fa8' }),
    { id: 'quai', geometry: { type: 'terrain', width: 160, depth: 62, segments: 24, height: 0, seed: 2 }, color: '#bdb6aa', z: 9, ground: true, outline: false, depthBias: 30 },
    { id: 'quai-bord', geometry: { type: 'box', width: 160, height: 0.8, depth: 0.6 }, color: '#8a8580', y: -0.4, z: -22, ground: true, depthBias: 20 },
    { id: 'rue', geometry: { type: 'box', width: 160, height: 0.04, depth: 16 }, color: '#9c948a', y: 0.02, z: 13, ground: true, outline: false, depthBias: -10 },
    ...metro(o.metro),
    // Rangée d'immeubles face au port (de l'autre côté de la rue).
    ...[-34, -24, -15, -6, 3, 12, 21, 31].map((x, k) => immeuble(`imm-${k}`, x, 27, 8 + (k % 3), 9 + (k % 4) * 3, 6, k, 180)),
    // Côté port : caserne de pompiers, hangar, entrepôts.
    immeuble('caserne', 12, -9, 9, 8, 7, 0, 0),
    { id: 'hangar', geometry: { type: 'box', width: 14, height: 5, depth: 9 }, color: '#7a6a5a', x: -26, y: 2.5, z: -10, shadow: true },
    { id: 'hangar-toit', geometry: { type: 'prism', points: [-7.6, 0, 7.6, 0, 0, 2.4], depth: 9.4 }, color: '#5a4a3a', x: -26, y: 5, z: -10 },
    immeuble('entrepot', 28, -12, 12, 10, 8, 3, 0),
  ];
  if (o.cuve !== false) out.push(...cuve(o.cuve ?? {}));
  if (o.neige !== false) out.push(...Array.from({ length: 10 }, (_, k): Object3DInput => ({ id: `neige-${k}`, geometry: { type: 'sphere', radius: 1, detail: 1 }, color: '#f4f6fa', x: -40 + k * 9 + (k % 3), y: 0, z: k % 2 ? 19 : 9, scaleY: 0.25, scaleX: 1.6, outline: false })));
  return out;
}

const CIEL_HIVER: [string, number][] = [['#7fa8d6', 0], ['#bcd4ea', 0.5], ['#eef1f2', 1]];
const ciel = (id: string, stops: [string, number][]): LayerInput => ({ type: 'path', id, shape: { type: 'rect', x: 0, y: 0, width: W, height: H }, fill: gradient(180, ...stops) });
const BRUME_HIVER = { color: '#eef1f2', near: 40, far: 150 };

/* ───────────── Scènes ───────────── */

function sceneAccroche(): SceneInput {
  const s = 'accroche';
  const tVague = at(s, 'vague');
  const tRues = at(s, 'rues');
  const tMelasse = at(s, 'mélasse');
  const fin = dureeScene(s);
  cue(s, tMelasse, 'stamp');
  // Des passants traversent la rue ; la vague surgit sous le métro aérien et fonce vers eux.
  const passants = PASSANTS.map((look, k) => {
    const x0 = -14 + k * 5.5, z = 8 + (k % 3) * 1.4;
    const tFuite = tVague + 0.3 + k * 0.08;
    const zMax = Math.min(z + 9, 20);
    return personnage3D(`passant-${k}`, {
      x: x0, z, rotateY: k % 2 ? 90 : -90, look,
      keyframes: [kf3(0, { x: x0, z, rotateY: k % 2 ? 90 : -90 }), kf3(tFuite, { x: x0 + (k % 2 ? 2 : -2), z }), kf3(tFuite + 0.25, { rotateY: 0 }), kf3(fin, { z: zMax, easing: 'linear' })],
      ...marche(0, fin, 0.32, 38),
    });
  });
  const objets: Object3DInput[] = [
    ...northEnd({ cuve: { eclat: Math.max(0.2, tVague - 1.6) } }),
    nappe('nappe-rue', -4, Z_METRO - 4, tVague - 0.4, fin, 30),
    vagueMelasse('vague', { x: -4, largeur: 34, hauteur: 7, trajet: [[tVague - 0.6, -2], [fin, 12]] }),
    ...passants,
  ];
  const RUE: Plan = { targetX: -4, targetY: 3.6, targetZ: 2, orbit: 8, tilt: 9, distance: 17.5 };
  return sceneFor(s, [
    ciel('ciel', CIEL_HIVER),
    monde3D('rue', objets, RUE, [
      kf(0, RUE),
      kf(tVague, { distance: 17, easing: 'ease-in-out' }),
      ...secousse(tVague + 0.2, 8, 1),
      kf(tMelasse - 0.4, { targetZ: 6, targetY: 4, distance: 15, tilt: 14, easing: 'ease-in-out' }),
      kf(fin, { targetZ: 8, distance: 14, tilt: 18 }),
    ], { fog: BRUME_HIVER }),
    {
      type: 'group', id: 'titres',
      keyframes: [kf(tVague - 0.3, { opacity: 1, y: 0 }), kf(tVague + 0.1, { opacity: 0, y: -60, easing: 'ease-in' })],
      layers: [titreToon('annee', '1919', 560, 210, 0.1), titreToon('lieu', 'BOSTON', 710, 80, 0.6, { color: PT.white })],
    },
    cartouche('hauteur', '8 MÈTRES DE HAUT', CX, 540, tVague + 0.2, tMelasse - 0.15, { size: 60 }),
    cartouche('vitesse', '50 KM/H', CX, 650, tRues, tMelasse - 0.15, { size: 46, color: '#ffffff' }),
    stampAt('melasse', 'Mélasse !', tMelasse, CX, 640, '#e63946', { size: 120, rotate: -8 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneCuve(): SceneInput {
  const s = 'cuve';
  const tQuinze = at(s, 'quinze');
  const tMillions = at(s, 'millions');
  const tAlcool = at(s, 'l’alcool');
  const fin = dureeScene(s);
  const ouvrier = personnage3D('ouvrier', { ...autour(TANK.R + 2.2), rotateY: A_PORT, look: { ...PASSANTS[4]!, coiffe: 'bonnet', coiffeCouleur: '#5a3a24' } });
  const objets: Object3DInput[] = [...northEnd({ cuve: { peinte: 'non' } }), ouvrier];
  const p0 = autour(TANK.R + 2);
  const PIED: Plan = { targetX: p0.x, targetY: 1.6, targetZ: p0.z, orbit: A_PORT + 15, tilt: 4, distance: 7 };
  return sceneFor(s, [
    ciel('ciel', CIEL_HIVER),
    monde3D('cuve', objets, PIED, [
      kf(0, PIED),
      kf(tQuinze - 0.2, { targetY: 3, distance: 12, tilt: 10, easing: 'ease-in-out' }),
      kf(tQuinze + 1.2, { targetX: TANK.x, targetY: 7, targetZ: TANK.z, orbit: A_PORT + 5, tilt: 8, distance: 34, easing: 'ease-in-out' }),
      kf(tAlcool - 0.3, { orbit: A_PORT - 5, distance: 38, tilt: 16, easing: 'ease-in-out' }),
      kf(fin, { orbit: A_PORT - 10, distance: 40, tilt: 18 }),
    ], { fog: BRUME_HIVER }),
    cartouche('hauteur', '15 MÈTRES DE HAUT', CX, 540, tQuinze, tMillions - 0.2, { size: 60 }),
    cartouche('litres', '8,7 MILLIONS DE LITRES', CX, 540, tMillions, fin, { size: 54 }),
    cartouche('usage', 'POUR L’ALCOOL… ET LES MUNITIONS', CX, 650, tAlcool, fin, { size: 40, color: '#ffffff' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneFuites(): SceneInput {
  const s = 'fuites';
  const tFuit = at(s, 'fuit');
  const tTasses = at(s, 'tasses');
  const tMarron = at(s, 'marron');
  const fin = dureeScene(s);
  cue(s, tMarron, 'hit');
  // Les enfants recueillent la mélasse qui suinte ; puis la cuve est repeinte en marron.
  const enfants = ENFANTS.map((look, k) => {
    const p = autour(TANK.R + 1.1 + (k % 2) * 0.4, (k - 1) * 9), loin = autour(TANK.R + 6, (k - 1) * 12 + 20);
    return {
      id: `enfant-${k}`, ...p, rotateY: A_PORT + 180 + (k - 1) * 15, shadow: true,
      keyframes: [kf3(tTasses - 1.2 + k * 0.15, loin), kf3(tTasses - 0.2 + k * 0.15, { ...p, easing: 'ease-out' })],
      children: [
        personnage3D(`gamin-${k}`, { look, bras: { d: { rotateX: -70 } }, ...{ jambes: marche(tTasses - 1.2 + k * 0.15, tTasses - 0.2 + k * 0.15, 0.25).jambes } }),
        { id: `tasse-${k}`, geometry: { type: 'cylinder', radiusTop: 0.13, radiusBottom: 0.1, height: 0.18, segments: 8 }, color: '#f4f4f0', x: 0.24, y: 0.85, z: 0.42 },
      ],
    } satisfies Object3DInput;
  });
  const objets: Object3DInput[] = [...northEnd({ cuve: { peinte: tMarron - 0.2, fuites: tFuit - 0.8 } }), ...enfants];
  const pb = autour(TANK.R + 0.5);
  const BASE: Plan = { targetX: pb.x, targetY: 2.6, targetZ: pb.z, orbit: A_PORT + 8, tilt: 6, distance: 11 };
  return sceneFor(s, [
    ciel('ciel', CIEL_HIVER),
    monde3D('fuites', objets, BASE, [
      kf(0, { ...BASE, distance: 13 }),
      kf(tTasses - 0.3, { targetX: pb.x, targetZ: pb.z, targetY: 1.8, distance: 9, tilt: 8, easing: 'ease-in-out' }),
      kf(tMarron - 0.5, { targetX: pb.x, targetZ: pb.z, distance: 8, easing: 'linear' }),
      kf(tMarron + 0.6, { targetX: TANK.x, targetY: 5.5, targetZ: TANK.z, distance: 30, orbit: A_PORT + 12, tilt: 6, easing: 'ease-in-out' }),
      kf(fin, { distance: 31 }),
    ], { fog: BRUME_HIVER }),
    cartouche('fuite', 'ÇA FUIT !', CX, 540, Math.max(0.2, tFuit - 0.2), tTasses - 0.3, { size: 70 }),
    bulle('miam', 'MIAM !', 760, 700, tTasses, tMarron - 0.3, { size: 64, width: 300 }),
    cartouche('peinte', 'REPEINTE EN MARRON', CX, 540, tMarron + 0.1, fin, { size: 56 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneExplosion(): SceneInput {
  const s = 'explosion';
  const tMidi = at(s, 'midi');
  const tRivets = at(s, 'rivets');
  const tEclate = at(s, 'éclate');
  const fin = dureeScene(s);
  cue(s, tRivets, 'tick-start');
  cue(s, tEclate - 0.05, 'tick-stop');
  cue(s, tEclate, 'hit');
  // Rivets qui sautent de la paroi (avant l'éclatement).
  const rivets: Object3DInput[] = Array.from({ length: 22 }, (_, k) => {
    const a = ((A_PORT - 60 + ((k * 37) % 120)) * Math.PI) / 180, y = 2.2 + (k % 4) * 2.4, t = tRivets + (k % 11) * 0.12;
    const x0 = TANK.x + Math.sin(a) * (TANK.R + 0.3), z0 = TANK.z + Math.cos(a) * (TANK.R + 0.3);
    return {
      id: `rivet-${k}`, geometry: { type: 'sphere', radius: 0.22, detail: 0 }, color: '#2a2a30', outline: false, x: x0, y, z: z0,
      keyframes: [kf3(t - 0.01, { scale: 0, x: x0, y, z: z0 }), kf3(t, { scale: 1 }), kf3(t + 0.5, { x: +(x0 + Math.sin(a) * 7).toFixed(2), z: +(z0 + Math.cos(a) * 7).toFixed(2), y: y + 1.5, easing: 'ease-out' }), kf3(t + 0.9, { y: 0.2, easing: 'ease-in' })],
    };
  });
  const objets: Object3DInput[] = [...northEnd({ cuve: { eclat: tEclate } }), ...rivets];
  const LARGE: Plan = { targetX: TANK.x, targetY: 5, targetZ: TANK.z, orbit: A_PORT, tilt: 10, distance: 56 };
  return sceneFor(s, [
    ciel('ciel', CIEL_HIVER),
    monde3D('explosion', objets, LARGE, [
      kf(0, { ...LARGE, distance: 60 }),
      kf(tRivets, { distance: 52, easing: 'ease-in-out' }),
      kf(tEclate - 0.1, { distance: 50, easing: 'linear' }),
      ...secousse(tEclate, A_PORT, 2.4),
      kf(tEclate + 0.6, { distance: 62, targetY: 3, tilt: 16, easing: 'ease-out' }),
      kf(fin, { distance: 66, orbit: A_PORT + 6 }),
    ], { fog: BRUME_HIVER }),
    flash('boum', tEclate, 0.6),
    cartouche('date', '15 JANVIER 1919 · 12 H 40', CX, 540, Math.max(0.2, tMidi - 0.4), tRivets, { size: 48 }),
    bulle('ratata', 'RA-TA-TA-TA-TA !', CX, 560, tRivets + 0.1, tEclate - 0.05, { size: 64, width: 720 }),
    titreToon('crac', 'CRAAAC !', 600, 150, tEclate + 0.05, { color: gradient(180, ['#fff3a0', 0], ['#ff9f1c', 1]) }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/** Cheval attelé à une charrette ; origine au sol, regarde vers +x. */
function attelage(id: string, o: Partial<Object3DInput> = {}): Object3DInput {
  const robe = '#7a4a2a';
  const patte = (k: number, px: number, pz: number): Object3DInput => ({ id: `${id}-patte-${k}`, geometry: { type: 'box', width: 0.22, height: 1.1, depth: 0.22 }, color: '#5a3420', x: px, y: 0.55, z: pz });
  return {
    id, shadow: true, ...o,
    children: [
      { id: `${id}-corps`, geometry: { type: 'box', width: 2, height: 0.9, depth: 0.8 }, color: robe, x: 1.6, y: 1.5 },
      { id: `${id}-cou`, geometry: { type: 'box', width: 0.5, height: 1, depth: 0.45 }, color: robe, x: 2.7, y: 2.1, rotate: -30 },
      { id: `${id}-tete`, geometry: { type: 'box', width: 0.8, height: 0.4, depth: 0.4 }, color: robe, x: 3.15, y: 2.55, rotate: -15 },
      { id: `${id}-criniere`, geometry: { type: 'box', width: 0.15, height: 0.9, depth: 0.2 }, color: '#2a1a10', x: 2.55, y: 2.3, rotate: -30 },
      patte(0, 0.9, 0.25), patte(1, 0.9, -0.25), patte(2, 2.3, 0.25), patte(3, 2.3, -0.25),
      { id: `${id}-charrette`, geometry: { type: 'box', width: 2.4, height: 0.7, depth: 1.6 }, color: '#a8743c', x: -0.9, y: 1.1 },
      { id: `${id}-tonneau`, geometry: { type: 'cylinder', radiusTop: 0.4, radiusBottom: 0.4, height: 0.9, segments: 8 }, color: '#8f5a34', x: -0.9, y: 1.9 },
      ...[0.85, -0.85].map((wz, k): Object3DInput => ({ id: `${id}-roue-${k}`, geometry: { type: 'cylinder', radiusTop: 0.5, radiusBottom: 0.5, height: 0.12, segments: 10 }, color: '#5a3a24', x: -0.9, y: 0.5, z: wz, rotateX: 90 })),
    ],
  };
}

function sceneVague(): SceneInput {
  const s = 'vague';
  const tMaisons = at(s, 'maisons');
  const tMetro = at(s, 'métro');
  const tChevaux = at(s, 'chevaux');
  const tMorts = at(s, 'vingt');
  const fin = dureeScene(s);
  cue(s, tMorts, 'stamp');
  // Vue de côté : la vague passe sous le métro (qui plie), renverse une maison et une charrette.
  const maison: Object3DInput = {
    id: 'maison-bois', x: -17, z: 12, keyframes: [kf3(tMaisons - 0.1, { rotateX: 0, z: 12 }), kf3(tMaisons + 0.7, { rotateX: 22, z: 15, easing: 'ease-out' })], shadow: true,
    children: [
      { id: 'maison-bois-murs', geometry: { type: 'box', width: 5, height: 4.5, depth: 4 }, color: '#d9c9a0', y: 2.25 },
      { id: 'maison-bois-toit', geometry: { type: 'prism', points: [-2.9, 0, 2.9, 0, 0, 2], depth: 4.4 }, color: '#6a4a3a', y: 4.5 },
      ...[-1.4, 1.4].map((fx, k): Object3DInput => ({ id: `maison-bois-f-${k}`, geometry: { type: 'box', width: 0.9, height: 1.1, depth: 0.05 }, color: '#2f3a4a', x: fx, y: 2.8, z: 2.03, depthBias: -0.3, outline: false })),
    ],
  };
  const cheval = attelage('attelage', { x: -12, z: 9, keyframes: [kf3(0, { x: -12, z: 9 }), kf3(tChevaux - 0.6, { x: -8, z: 9, easing: 'linear' }), kf3(tChevaux + 1.2, { x: -6, z: 15, rotate: 35, rotateY: -40, easing: 'ease-out' })] });
  const fuyards = PASSANTS.slice(0, 3).map((look, k) => personnage3D(`fuyard-${k}`, { x: 2 + k * 2.5, z: 8.5, rotateY: 0, look, keyframes: [kf3(0, { z: 8.5 }), kf3(fin, { z: 19, easing: 'linear' })], ...marche(0, fin, 0.3, 40) }));
  const objets: Object3DInput[] = [
    ...northEnd({ cuve: false, metro: { tordu: tMetro, train: { t0: 0, t1: tMetro + 0.6, x0: -40, x1: -9 } } }),
    nappe('nappe-rue', 0, 4, 0, tMaisons, 34),
    vagueMelasse('vague', { x: 0, largeur: 40, hauteur: 6, trajet: [[0, -1], [fin, 10]] }),
    maison, cheval, ...fuyards,
  ];
  // Vue plongeante depuis le port : la vague file vers les façades.
  const COTE: Plan = { targetX: -5, targetY: 2, targetZ: 10, orbit: 172, tilt: 40, distance: 44 };
  return sceneFor(s, [
    ciel('ciel', CIEL_HIVER),
    monde3D('vague', objets, COTE, [
      kf(0, COTE),
      ...secousse(tMetro, 172, 1.6),
      kf(tChevaux, { orbit: 180, distance: 40, targetZ: 11, easing: 'ease-in-out' }),
      kf(fin, { orbit: 186, distance: 39, targetZ: 12 }),
    ], { fog: BRUME_HIVER }),
    cartouche('metro', 'LE MÉTRO AÉRIEN PLIE', CX, 540, tMetro + 0.1, tMorts - 0.2, { size: 54 }),
    stampAt('morts', '21 morts', tMorts, CX, 620, '#e63946', { size: 110, rotate: -7, sub: '150 blessés' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function scenePiege(): SceneInput {
  const s = 'piege';
  const tFroid = at(s, 'froid');
  const tSecouristes = at(s, 'secouristes');
  const tColle = at(s, 'colle');
  const fin = dureeScene(s);
  // Le soir : la nappe de mélasse couvre tout ; les marins avancent au ralenti.
  const marins = [0, 1, 2].map((k) => {
    const x = -3 + k * 2.6, z = 10.5 + (k % 2);
    return {
      id: `marin-${k}`, x, z, rotateY: (k - 1) * 10,
      keyframes: [kf3(0, { z }), kf3(fin, { z: z + 1.6, easing: 'linear' })],
      children: [
        personnage3D(`secouriste-${k}`, { look: MARIN, ...marche(0, fin, 1.1, 18), tete: { keyframes: [kf3(tColle - 0.3, { rotateX: 0 }), kf3(tColle, { rotateX: 25, easing: 'ease-in-out' })] } }),
        // Mélasse jusqu'aux genoux (collerette dessinée devant les jambes).
        { id: `marin-${k}-gaine`, geometry: { type: 'cylinder', radiusTop: 0.55, radiusBottom: 0.7, height: 0.55, segments: 10 }, color: MEL, y: 0.27, depthBias: -0.6 },
      ],
    } satisfies Object3DInput;
  });
  const soir = nocturne([
    ...northEnd({ cuve: false, neige: false }),
    nappe('nappe', -4, 0, -1, 0, 40),
    ...Array.from({ length: 14 }, (_, k): Object3DInput => ({ id: `debris-${k}`, geometry: { type: 'box', width: 1.6 + (k % 3), height: 0.25, depth: 0.4 }, color: '#8f6a45', x: -18 + k * 2.8, y: 0.12, z: 3 + ((k * 7) % 9), rotateY: k * 41 })),
  ], [0.72, 0.7, 0.95]);
  const objets: Object3DInput[] = [...soir, ...marins];
  const SOIR: Plan = { targetX: -0.5, targetY: 1.2, targetZ: 12.5, orbit: 0, tilt: 6, distance: 7 };
  return sceneFor(s, [
    ciel('ciel', [['#2a2a5a', 0], ['#a0587a', 0.45], ['#f0a070', 0.75], ['#ffd0a0', 1]]),
    monde3D('soir', objets, SOIR, [kf(0, { ...SOIR, distance: 9, tilt: 12 }), kf(tSecouristes, { distance: 8, easing: 'ease-in-out' }), kf(fin, { distance: 6.5, easing: 'linear' })], { fog: { color: '#ffd0a0', near: 30, far: 120 } }),
    cartouche('froid', 'FROID → MÉLASSE ÉPAISSE', CX, 540, Math.max(0.2, tFroid), tColle - 0.2, { size: 50 }),
    bulle('colle', 'ON EST COLLÉS !', CX, 560, tColle - 0.1, fin, { size: 66, width: 640 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneProces(): SceneInput {
  const s = 'proces';
  const tBombe = at(s, 'bombe');
  const tEnquete = at(s, 'd’enquête');
  const tFine = at(s, 'fine');
  const tTestee = at(s, 'testée');
  const tCoupable = at(s, 'coupable');
  const fin = dureeScene(s);
  cue(s, tCoupable, 'stamp');
  const bois = '#6a3f22';
  const objets: Object3DInput[] = [
    { id: 'parquet', geometry: { type: 'box', width: 30, height: 0.1, depth: 24 }, color: '#b07a45', y: -0.05, ground: true },
    { id: 'mur-fond', geometry: { type: 'box', width: 30, height: 9, depth: 0.4 }, color: '#e8dcc4', y: 4.5, z: -6 },
    ...[-6, 0, 6].map((x, k): Object3DInput => ({ id: `colonne-${k}`, geometry: { type: 'cylinder', radiusTop: 0.45, radiusBottom: 0.5, height: 9, segments: 10 }, color: '#f4efe2', x, y: 4.5, z: -5.4 })),
    { id: 'drapeau', geometry: { type: 'box', width: 2.2, height: 1.4, depth: 0.05 }, color: '#3f5a9a', x: 3, y: 5.6, z: -5.75, depthBias: -0.3 },
    { id: 'estrade', geometry: { type: 'box', width: 7, height: 1.6, depth: 2 }, color: bois, y: 0.8, z: -3.4 },
    personnage3D('juge', { y: 0.4, z: -4.2, look: JUGE, bras: { d: { keyframes: [kf3(tCoupable - 0.35, { rotateX: -60 }), kf3(tCoupable - 0.15, { rotateX: -150, easing: 'ease-out' }), kf3(tCoupable, { rotateX: -40, easing: 'ease-in' })] } } }),
    personnage3D('avocat', { x: -2.6, z: 1.6, rotateY: -30, look: AVOCAT, bras: { d: { keyframes: [kf3(tBombe - 0.4, { rotateX: 0 }), kf3(tBombe, { rotateX: -110, easing: 'back(2)' }), kf3(tEnquete - 0.2, { rotateX: -110 }), kf3(tEnquete + 0.2, { rotateX: 0, easing: 'ease-in-out' })] } } }),
    personnage3D('expert', { x: 2.8, z: 1.4, rotateY: 25, look: { ...AVOCAT, haut: '#5a4a3a', cheveux: '#9a8a7a', barbe: '#9a8a7a' }, bras: { g: { keyframes: [kf3(tFine - 0.3, { rotateX: 0 }), kf3(tFine, { rotateX: -100, easing: 'back(2)' }), kf3(tCoupable - 0.4, { rotateX: -100 }), kf3(tCoupable, { rotateX: 0 })] } } }),
    { id: 'table', geometry: { type: 'box', width: 3, height: 0.9, depth: 1.2 }, color: bois, x: 2.8, y: 0.45, z: 0 },
    // Maquette de la cuve (une plaque d'acier trop fine).
    { id: 'maquette', geometry: { type: 'cylinder', radiusTop: 0.45, radiusBottom: 0.45, height: 0.7, segments: 12 }, color: '#5e3a22', x: 2.4, y: 1.25, z: 0 },
    { id: 'plaque', geometry: { type: 'box', width: 0.9, height: 0.6, depth: 0.04 }, color: ACIER, x: 3.3, y: 1.2, z: 0.1, rotateY: -20, keyframes: [kf3(tFine - 0.3, { scale: 1 }), kf3(tFine, { scale: 1.5, easing: 'back(2)' })] },
    ...[-4.5, -1.5, 1.5, 4.5].flatMap((x, k): Object3DInput[] => [
      { id: `banc-${k}`, geometry: { type: 'box', width: 2.4, height: 0.5, depth: 0.6 }, color: bois, x, y: 0.25, z: 5 },
      personnage3D(`public-${k}`, { x, z: 4.9, rotateY: 180, assis: true, look: PASSANTS[k]! }),
    ]),
  ];
  const SALLE: Plan = { targetX: 0, targetY: 2, targetZ: -1, orbit: 0, tilt: 8, distance: 12 };
  const BOMBE: Plan = { targetX: -2.6, targetY: 1.8, targetZ: 1.6, orbit: -20, tilt: 4, distance: 5 };
  return sceneFor(s, [
    monde3D('tribunal', objets, SALLE, [
      kf(0, { ...SALLE, distance: 14 }),
      kf(Math.max(0.3, tBombe - 0.5), { ...BOMBE, easing: 'ease-in-out' }),
      kf(tEnquete, { ...SALLE, easing: 'ease-in-out' }),
      kf(tFine - 0.2, { targetX: 2.6, targetY: 1.6, targetZ: 0.5, orbit: 20, tilt: 8, distance: 5.5, easing: 'ease-in-out' }),
      kf(tCoupable - 0.5, { targetX: 0, targetY: 2.6, targetZ: -4, orbit: 0, tilt: 6, distance: 7, easing: 'ease-in-out' }),
      kf(fin, { distance: 6.5 }),
    ], { fog: false }),
    bulle('bombe', '« Une bombe d’anarchistes ! »', CX, 560, tBombe, tEnquete - 0.1, { size: 56, width: 820 }),
    cartouche('enquete', '3 ANS D’ENQUÊTE', CX, 540, tEnquete + 0.05, tFine - 0.2, { size: 64 }),
    cartouche('fine', 'ACIER TROP FIN', CX, 540, tFine, tCoupable - 0.15, { size: 60 }),
    cartouche('testee', 'JAMAIS TESTÉE À L’EAU', CX, 650, tTestee, tCoupable - 0.15, { size: 44, color: '#ffffff' }),
    bulle('toc', 'TOC !', 300, 860, tCoupable, fin, { size: 70, width: 260 }),
    stampAt('coupable', 'Coupable', tCoupable + 0.1, CX, 560, '#e63946', { size: 110, rotate: -7 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneVerdict(): SceneInput {
  const s = 'verdict';
  const dur = A.total - seg(s).start;
  // Le site aujourd'hui : un parc avec un terrain de baseball, au bord du port.
  const parc: Object3DInput[] = [
    ...northEnd({ cuve: false, neige: false }),
    { id: 'pelouse', geometry: { type: 'box', width: 26, height: 0.05, depth: 22 }, color: PT.grass, x: TANK.x, y: 0.03, z: TANK.z, ground: true, depthBias: -20 },
    { id: 'losange', geometry: { type: 'box', width: 9, height: 0.05, depth: 9 }, color: '#d9a066', x: TANK.x, y: 0.06, z: TANK.z, rotateY: 45, ground: true, depthBias: -25, outline: false },
    { id: 'gazon', geometry: { type: 'box', width: 6, height: 0.05, depth: 6 }, color: '#5fae4e', x: TANK.x, y: 0.08, z: TANK.z, rotateY: 45, ground: true, depthBias: -26, outline: false },
  ];
  const ORBITE: Plan = { targetX: TANK.x, targetY: 1, targetZ: TANK.z, orbit: 20, tilt: 32, distance: 46 };
  return verdictToon(A, s, [
    { label: 'La vague de mélasse', stamp: 'PROUVÉ', word: 'prouvé' },
    { label: 'Le redoux déclencheur', stamp: 'DÉBATTU', word: 'débattu' },
    { label: 'L’odeur qui flotte encore', stamp: 'LÉGENDE', word: 'légende' },
  ], [ciel('verdict-ciel', [[PT.skyTop, 0], [PT.skyMid, 0.45], [PT.horizon, 1]]), monde3D('verdict-parc', parc, ORBITE, [kf(0, ORBITE), kf(dur, { orbit: 60, easing: 'linear' })], { fog: { color: PT.horizon, near: 50, far: 160 } })]);
}

/* ───────────── Storyboard ───────────── */

export function build() {
  CUES.length = 0;
  const scenes = [sceneAccroche(), sceneCuve(), sceneFuites(), sceneExplosion(), sceneVague(), scenePiege(), sceneProces(), sceneVerdict()];
  const storyboard = episode('L’Énigme Vraie — 16 · La vague de mélasse de Boston', scenes, [...header('DOSSIER N°16 · LA VAGUE DE MÉLASSE', A.total), ...A.captions()], { fonts: [FT.title], grain: 0.03 });
  return { storyboard, narration: NARRATION, cues: A.sortedCues(), total: A.total };
}

export const fiche = () => `# 16 — La vague de mélasse de Boston (dessin animé 3D)

- **Titre (couverture)** : Une vague de 8 mètres… de mélasse
- **Durée** : ${A.total} s (> 60 s : éligible Creator Rewards)
- **Verdict** : la vague de mélasse → PROUVÉ · le redoux comme déclencheur → DÉBATTU · l'odeur qui flotte encore → LÉGENDE
- **Production** : moteur de motion design, calque 3D « dessin animé » (scene3d) + voix ElevenLabs + musique originale

## Script (voix)

${NARRATION.map((s) => `**[${s.start.toFixed(1)}–${s.end.toFixed(1)} s]** ${s.text.replace(/\*/g, '')}`).join('\n\n')}

## Description

\`\`\`
15 janvier 1919 : à Boston, une cuve géante éclate et une vague de mélasse de 8 mètres balaie le port. 21 morts. Histoire vraie. 🔎 Sources en commentaire épinglé.
#histoirevraie #boston #melasse #molassesflood #histoire #insolite #enigme #apprendresurtiktok #faitsreels
\`\`\`

## Commentaire à épingler

\`\`\`
📚 Sources : S. Puleo, Dark Tide: The Great Boston Molasses Flood of 1919 (2003) ; rapport de l'auditeur H. W. Ogden (1925) ; R. Mayville, « The Great Molasses Flood Revisited » (2014, analyse de la cuve) ; N. Sharp et al., APS Division of Fluid Dynamics (2016, rôle du froid sur la viscosité). Tu y crois, à l'odeur ? 👇
\`\`\`

## Points vérifiés

- 15 janvier 1919, vers 12 h 40, North End de Boston : la cuve de la Purity Distilling Company (filiale de US Industrial Alcohol) se rompt.
- Cuve d'environ 15 m de haut et 27 m de diamètre, contenant ≈ 8,7 millions de litres (2,3 millions de gallons) de mélasse, destinée à la production d'alcool industriel (dont munitions).
- Vague de mélasse jusqu'à ≈ 7,6 m de haut, à ≈ 55 km/h ; elle écrase des bâtiments, frappe les poutres du métro aérien d'Atlantic Avenue.
- Bilan : 21 morts et environ 150 blessés ; de nombreux chevaux tués.
- La cuve fuyait depuis sa construction (1915) ; les habitants récupéraient la mélasse qui suintait ; elle a été peinte en marron pour masquer les coulures.
- Construite à la hâte, jamais remplie d'eau pour un essai ; tôles trop minces pour sa taille (et acier fragile).
- Les secouristes (dont des marins du navire-école USS Nantucket) peinent : la mélasse épaissit en refroidissant le soir.
- La société invoque une bombe anarchiste ; après des années d'audiences, l'auditeur Hugh Ogden la juge responsable (1925) : ≈ 628 000 $ de dédommagements.
- Le redoux du jour (de −17 °C à +5 °C) et une livraison récente de mélasse plus chaude auraient augmenté la pression (fermentation, dilatation) : rôle exact discuté → DÉBATTU.
- « Par temps chaud, le North End sent encore la mélasse » : récit populaire, invérifiable → LÉGENDE.

## Miniature

Image extraite vers 5 s (vague de mélasse sous le métro aérien, tampon « Mélasse ! ») : \`miniature.jpg\`.
`;
