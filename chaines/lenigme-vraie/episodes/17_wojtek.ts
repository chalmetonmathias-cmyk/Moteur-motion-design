/**
 * L'Énigme Vraie — Dossier n°17 : Wojtek, l'ours soldat (≈ 62 s), en « dessin animé 3D ».
 *
 * Verdict : un ours enrôlé dans l'armée → PROUVÉ ; les obus portés au combat → DÉBATTU ;
 * l'espion capturé → LÉGENDE.
 *
 * Décor : l'Iran (1942), le camp de la 22e compagnie d'approvisionnement d'artillerie
 * du 2e corps polonais, le port d'embarquement, le Mont-Cassin (1944), le zoo d'Édimbourg.
 */
import type { LayerInput, Object3DInput, SceneInput } from '../../../src/types/storyboard.ts';
import { CX, H, W, X, atelier, episode, gradient, header, kf, stampAt, type AudioCueType, type Segment } from '../charte.ts';
import {
  FT, HABILLAGE_TOON, PT, brume3D, bulle, cartouche, colline3D, flash, kf3, marche, mer3D, monde3D, personnage3D, secousse,
  sol3D, titreToon, verdictToon, type Look, type Plan,
} from '../toon.ts';

export const ID = '17_wojtek';

/* ───────────── Narration ───────────── */
export const NARRATION: Segment[] = [
  { id: 'accroche', start: 0, end: 6.8, text: '1944, Italie. Au milieu des soldats polonais, un caporal porte des caisses d’obus sous les bombes… et ce caporal est un *ours*.' },
  { id: 'adoption', start: 6.8, end: 13.6, text: 'Deux ans plus tôt, en Iran, des soldats polonais achètent un ourson orphelin à un jeune garçon, contre des conserves. Ils l’appellent *Wojtek*.', voix: 'Deux ans plus tôt, en Iran, des soldats polonais achètent un ourson orphelin à un jeune garçon, contre des conserves. Ils l’appellent *Voïtek*.' },
  { id: 'enfance', start: 13.6, end: 21.4, text: 'Lait au biberon, bière, bagarres pour rire avec la troupe… On raconte même qu’il a coincé un *espion* sous la douche.' },
  { id: 'bateau', start: 21.4, end: 28.6, text: 'Problème : les animaux sont interdits sur les navires pour l’Italie. Alors l’armée l’enrôle : soldat Wojtek, avec *matricule*.', voix: 'Problème : les animaux sont interdits sur les navires pour l’Italie. Alors l’armée l’enrôle : soldat Voïtek, avec *matricule*.' },
  { id: 'cassino', start: 28.6, end: 35.6, text: 'Mai 1944, Mont-Cassin. Selon ses camarades, Wojtek porte des caisses d’obus sans jamais en *lâcher* une.', voix: 'Mai 1944, Mont-Cassin. Selon ses camarades, Voïtek porte des caisses d’obus sans jamais en *lâcher* une.' },
  { id: 'embleme', start: 35.6, end: 41, text: 'Sa compagnie en fait son emblème : un ours qui porte un obus. Et lui, il est promu *caporal*.' },
  { id: 'apres', start: 41, end: 47, text: 'Après la guerre, il finit ses jours au zoo d’Édimbourg. Ses anciens camarades viennent lui parler… en *polonais*.' },
  { id: 'verdict', start: 47, end: 56.4, text: 'Un ours enrôlé dans l’armée : *prouvé*. Les obus portés au combat : *débattu*. L’espion capturé : *légende*. Et toi, tu l’aurais recruté ?' },
];

const A = atelier(NARRATION, 61, { habillage: HABILLAGE_TOON });
export const applyVoice = A.applyVoice;
const { seg, at, sceneFor } = A;
const CUES = A.cues;
const cue = (id: string, tLocal: number, type: AudioCueType) => CUES.push({ t: +(seg(id).start + tLocal).toFixed(3), type });
const dureeScene = (id: string) => seg(id).end - seg(id).start + X;

/* ───────────── Personnages ───────────── */

const FOURRURE = '#7a4a2a', MUSEAU = '#c9a07a';
const SOLDATS: Look[] = [
  { haut: '#7a7a4a', bas: '#6a6a40', coiffe: 'bonnet', coiffeCouleur: '#5a5a38', barbe: false },
  { haut: '#82804e', bas: '#6a6a40', coiffe: 'casque', coiffeCouleur: '#5a5a3a', barbe: '#6a4a2a' },
  { haut: '#76764a', bas: '#64643e', coiffe: 'bonnet', coiffeCouleur: '#8a2a2a', barbe: false },
  { haut: '#7e7c4c', bas: '#6a6a40', coiffe: 'casque', coiffeCouleur: '#5a5a3a', barbe: false },
];
const GARCON: Look = { peau: '#c98a5a', haut: '#e8dcc4', bas: '#6a5a4a', coiffe: 'bonnet', coiffeCouleur: '#3a5a8a', barbe: false, taille: 0.6 };
const OFFICIER: Look = { haut: '#a8946a', bas: '#a8946a', coiffe: 'casque', coiffeCouleur: '#e8dcc4', barbe: '#8a6a4a' };
const VETERANS: Look[] = [
  { haut: '#4a4a55', bas: '#3a3a44', coiffe: 'bonnet', coiffeCouleur: '#8a2a2a', barbe: '#d9d4c8' },
  { haut: '#5a4a3a', bas: '#3a3a44', coiffe: 'chapeau', coiffeCouleur: '#3a3030', barbe: false },
  { haut: '#3f5a4a', bas: '#3a3a44', coiffe: 'bonnet', coiffeCouleur: '#8a2a2a', barbe: '#c9c4b8' },
];

/** Œil (blanc + pupille), comme les personnages. */
const oeil = (id: string, x: number, y: number, z: number, r = 0.07): Object3DInput[] => [
  { id: `${id}-blanc`, geometry: { type: 'sphere', radius: r, detail: 0 }, color: '#ffffff', x, y, z, outline: false, depthBias: -0.25 },
  { id: `${id}-pupille`, geometry: { type: 'sphere', radius: r * 0.55, detail: 0 }, color: PT.ink, x, y, z: z + r * 0.75, outline: false, depthBias: -0.32 },
];

type Membre = Partial<Object3DInput>;

/** Tête d'ours (pivot) ; regarde vers +z. */
const teteOurs = (id: string, o: Membre = {}): Object3DInput => ({
  id: `${id}-tete`, ...o,
  children: [
    { id: `${id}-crane`, geometry: { type: 'sphere', radius: 0.4, detail: 1 }, color: FOURRURE, y: 0.25 },
    { id: `${id}-museau`, geometry: { type: 'sphere', radius: 0.2, detail: 1 }, color: MUSEAU, y: 0.16, z: 0.34, scaleZ: 1.3, depthBias: -0.1 },
    { id: `${id}-truffe`, geometry: { type: 'sphere', radius: 0.08, detail: 0 }, color: PT.ink, y: 0.24, z: 0.58, depthBias: -0.2 },
    ...[-1, 1].map((s): Object3DInput => ({ id: `${id}-oreille-${s}`, geometry: { type: 'sphere', radius: 0.13, detail: 0 }, color: FOURRURE, x: s * 0.28, y: 0.58, z: -0.02 })),
    ...oeil(`${id}-oeil-g`, -0.15, 0.36, 0.3), ...oeil(`${id}-oeil-d`, 0.15, 0.36, 0.3),
  ],
});

/**
 * Ours debout (≈ 2,3 m) ; origine aux pieds, regarde vers +z.
 * Pivots : `${id}-bras-g/d`, `${id}-jambe-g/d`, `${id}-tete`.
 */
function oursDebout(id: string, o: Partial<Object3DInput> & { bras?: { g?: Membre; d?: Membre }; jambes?: { g?: Membre; d?: Membre }; tete?: Membre; calot?: boolean; caisse?: boolean; mains?: { g?: Object3DInput[]; d?: Object3DInput[] } } = {}): Object3DInput {
  const { bras, jambes, tete, calot, caisse, mains, ...rest } = o;
  const jambe = (s: 'g' | 'd', dx: number): Object3DInput => ({ id: `${id}-jambe-${s}`, x: dx, y: 0.7, ...(jambes?.[s] ?? {}), children: [{ id: `${id}-jambe-${s}-os`, geometry: { type: 'box', width: 0.38, height: 0.72, depth: 0.44 }, color: FOURRURE, y: -0.35 }] });
  const brasO = (s: 'g' | 'd', dx: number): Object3DInput => ({
    id: `${id}-bras-${s}`, x: dx, y: 1.85, ...(bras?.[s] ?? {}),
    children: [
      { id: `${id}-bras-${s}-os`, geometry: { type: 'box', width: 0.3, height: 0.8, depth: 0.34 }, color: FOURRURE, y: -0.4 },
      { id: `${id}-patte-${s}`, geometry: { type: 'sphere', radius: 0.2, detail: 0 }, color: '#5a3420', y: -0.85 },
      ...(mains?.[s] ?? []),
    ],
  });
  const t = teteOurs(id, { y: 2.08, ...(tete ?? {}) });
  if (calot) t.children!.push({ id: `${id}-calot`, geometry: { type: 'box', width: 0.42, height: 0.14, depth: 0.3 }, color: '#5a5a38', y: 0.66, rotate: -12 });
  return {
    id, shadow: true, ...rest,
    children: [
      jambe('g', -0.28), jambe('d', 0.28),
      { id: `${id}-corps`, geometry: { type: 'sphere', radius: 0.62, detail: 1 }, color: FOURRURE, y: 1.35, scaleY: 1.3 },
      { id: `${id}-ventre`, geometry: { type: 'sphere', radius: 0.42, detail: 1 }, color: MUSEAU, y: 1.25, z: 0.3, scaleY: 1.25, depthBias: -0.2 },
      brasO('g', -0.6), brasO('d', 0.6), t,
      ...(caisse ? [caisseObus(`${id}-caisse`, { y: 1.25, z: 0.85 })] : []),
    ],
  };
}

/** Ourson à quatre pattes (origine au sol, museau vers +z). */
function ourson(id: string, o: Partial<Object3DInput> & { tete?: Membre; pattes?: number[] } = {}): Object3DInput {
  const { tete, pattes, ...rest } = o;
  const cycle = (k: number) => (pattes && pattes.length === 2 ? { keyframes: Array.from({ length: Math.max(2, Math.round((pattes[1]! - pattes[0]!) / 0.2)) }, (_, j) => kf3(pattes[0]! + j * 0.2, { rotateX: (j + k) % 2 ? 25 : -25, easing: 'ease-in-out' })) } : {});
  return {
    id, shadow: true, ...rest,
    children: [
      { id: `${id}-corps`, geometry: { type: 'sphere', radius: 0.62, detail: 1 }, color: FOURRURE, y: 0.85, scaleZ: 1.35 },
      ...[[-0.35, 0.45], [0.35, 0.45], [-0.35, -0.45], [0.35, -0.45]].map(([px, pz], k): Object3DInput => ({ id: `${id}-patte-${k}`, x: px, y: 0.6, z: pz, ...cycle(k), children: [{ id: `${id}-patte-${k}-os`, geometry: { type: 'box', width: 0.3, height: 0.6, depth: 0.32 }, color: '#6a3e22', y: -0.3 }] })),
      teteOurs(id, { y: 0.95, z: 0.75, ...(tete ?? {}) }),
    ],
  };
}

/** Caisse d'obus (verte, pochoir jaune). */
function caisseObus(id: string, o: Partial<Object3DInput> = {}): Object3DInput {
  return {
    id, ...o,
    children: [
      { id: `${id}-bois`, geometry: { type: 'box', width: 1, height: 0.45, depth: 0.5 }, color: '#5d6b3c' },
      { id: `${id}-pochoir`, geometry: { type: 'box', width: 0.5, height: 0.12, depth: 0.02 }, color: '#e8c24a', z: 0.26, depthBias: -0.3, outline: false },
    ],
  };
}

/** Obus en laiton (debout). */
const obus = (id: string, o: Partial<Object3DInput> = {}): Object3DInput => ({
  id, ...o,
  children: [
    { id: `${id}-douille`, geometry: { type: 'cylinder', radiusTop: 0.14, radiusBottom: 0.14, height: 0.55, segments: 10 }, color: '#d9a632', y: 0.27 },
    { id: `${id}-ogive`, geometry: { type: 'cylinder', radiusTop: 0, radiusBottom: 0.14, height: 0.3, segments: 10 }, color: '#8a8f96', y: 0.7 },
  ],
});

/** Camion militaire bâché ; origine au sol, avant vers +x. */
function camion(id: string, o: Partial<Object3DInput> = {}): Object3DInput {
  const kaki = '#6b6e45';
  return {
    id, shadow: true, ...o,
    children: [
      { id: `${id}-cabine`, geometry: { type: 'box', width: 1.6, height: 1.6, depth: 2.2 }, color: kaki, x: 2.1, y: 1.5 },
      { id: `${id}-capot`, geometry: { type: 'box', width: 1.1, height: 1, depth: 1.8 }, color: kaki, x: 3.4, y: 1.2 },
      { id: `${id}-pare-brise`, geometry: { type: 'box', width: 0.05, height: 0.6, depth: 1.8 }, color: '#9fd8ff', x: 2.93, y: 1.85, depthBias: -0.3, outline: false },
      { id: `${id}-plateau`, geometry: { type: 'box', width: 3.6, height: 0.4, depth: 2.4 }, color: '#4a4c30', x: -0.6, y: 0.9 },
      { id: `${id}-bache`, geometry: { type: 'box', width: 3.6, height: 1.8, depth: 2.4 }, color: '#8a8a5a', x: -0.6, y: 2 },
      { id: `${id}-etoile`, geometry: { type: 'box', width: 0.7, height: 0.7, depth: 0.04 }, color: '#e8e4dc', x: -0.6, y: 2, z: 1.22, rotate: 45, depthBias: -0.3, outline: false },
      ...[[3.2, 1.1], [3.2, -1.1], [-1.5, 1.1], [-1.5, -1.1]].map(([wx, wz], k): Object3DInput => ({ id: `${id}-roue-${k}`, geometry: { type: 'cylinder', radiusTop: 0.5, radiusBottom: 0.5, height: 0.35, segments: 10 }, color: '#2a2a2a', x: wx, y: 0.5, z: wz, rotateX: 90 })),
    ],
  };
}

/** Canon de campagne ; tube vers +z. `tirs` : instants de tir (recul). */
function canon(id: string, o: Partial<Object3DInput> & { tirs?: number[] } = {}): Object3DInput {
  const { tirs = [], ...rest } = o;
  const recul = tirs.flatMap((t) => [kf3(t - 0.01, { z: 0 }), kf3(t + 0.05, { z: -0.4, easing: 'linear' }), kf3(t + 0.5, { z: 0, easing: 'ease-out' })]);
  return {
    id, shadow: true, ...rest,
    children: [
      { id: `${id}-affut`, geometry: { type: 'box', width: 1.2, height: 0.5, depth: 1.6 }, color: '#4f5a3a', y: 0.7 },
      { id: `${id}-bouclier`, geometry: { type: 'box', width: 1.8, height: 1.1, depth: 0.1 }, color: '#5d6b45', y: 1.2, z: 0.5 },
      { id: `${id}-tube-pivot`, y: 1.1, z: 0.2, rotateX: -12, keyframes: recul, children: [{ id: `${id}-tube`, geometry: { type: 'cylinder', radiusTop: 0.11, radiusBottom: 0.16, height: 2.6, segments: 8 }, color: '#3a4230', z: 1.2, rotateX: 90 }] },
      ...[-1, 1].map((s): Object3DInput => ({ id: `${id}-roue-${s}`, geometry: { type: 'cylinder', radiusTop: 0.6, radiusBottom: 0.6, height: 0.16, segments: 12 }, color: '#2a2a24', x: s * 0.75, y: 0.6, rotate: 90 })),
      ...tirs.flatMap((t, k): Object3DInput[] => [
        { id: `${id}-feu-${k}`, geometry: { type: 'sphere', radius: 0.6, detail: 0 }, color: PT.fireOrange, emissive: true, outline: false, y: 1.6, z: 3.9, keyframes: [kf3(t - 0.01, { scale: 0 }), kf3(t, { scale: 1 }), kf3(t + 0.15, { scale: 0, easing: 'ease-in' })] },
        brume3D(`${id}-fumee-${k}`, { y: 1.7, z: 4.2, teinte: '#e8e4dc', keyframes: [kf3(t - 0.01, { scale: 0, opacity: 0.8 }), kf3(t + 0.3, { scale: 1.3, easing: 'ease-out' }), kf3(t + 1.8, { scale: 2.2, y: 3.2, opacity: 0, easing: 'ease-in' })] }),
      ]),
    ],
  };
}

/** Tente militaire (prisme) ; ouverture vers +z. */
const tente = (id: string, x: number, z: number, rotY = 0): Object3DInput => ({
  id, x, z, rotateY: rotY, shadow: true,
  children: [
    { id: `${id}-toile`, geometry: { type: 'prism', points: [-1.4, 0, 1.4, 0, 0, 1.8], depth: 3 }, color: '#8a8a5a' },
    { id: `${id}-porte`, geometry: { type: 'prism', points: [-0.45, 0, 0.45, 0, 0, 1.1], depth: 0.04 }, color: '#3a3a28', z: 1.52, depthBias: -0.3, outline: false },
  ],
});

/** Paysage sec (Iran, Irak) ou italien (vert). */
function paysage(o: { sec?: boolean; seed?: number; collines?: boolean; monastere?: boolean } = {}): Object3DInput[] {
  const sol = o.sec ? '#e0b77a' : '#8fbf5a';
  const out: Object3DInput[] = [sol3D('sol', o.seed ?? 4, { size: 160, height: 0.4, color: sol })];
  if (o.collines !== false)
    for (let k = 0; k < 9; k++) {
      const a = -1.3 + k * 0.33;
      out.push(colline3D(`montagne-${k}`, +(Math.sin(a) * 52).toFixed(1), +(-Math.cos(a) * 52).toFixed(1), 14 + (k % 3) * 4, 9 + (k % 4) * 4, { teinte: o.sec ? (k % 2 ? '#c9945a' : '#b8844e') : k % 2 ? '#6a9a4a' : '#5a8a42', sommet: 0.25 }));
    }
  if (o.monastere) {
    out.push(
      colline3D('mont-cassin', -6, -38, 16, 16, { teinte: '#6f9a4e', sommet: 0.4 }),
      { id: 'abbaye', geometry: { type: 'box', width: 9, height: 3, depth: 5 }, color: '#efe8d8', x: -6, y: 17.5, z: -38, shadow: false },
      { id: 'abbaye-toit', geometry: { type: 'prism', points: [-4.8, 0, 4.8, 0, 0, 1.4], depth: 5.4 }, color: '#c0603a', x: -6, y: 19, z: -38 },
    );
  }
  return out;
}

const ciel = (id: string, stops: [string, number][]): LayerInput => ({ type: 'path', id, shape: { type: 'rect', x: 0, y: 0, width: W, height: H }, fill: gradient(180, ...stops) });
const JOUR: [string, number][] = [[PT.skyTop, 0], [PT.skyMid, 0.42], [PT.horizon, 1]];
const DESERT: [string, number][] = [['#4f9be6', 0], ['#a8d4f2', 0.45], ['#ffe7c2', 1]];

/** Chaîne de soldats + ours qui portent des caisses (camion → canons). */
function chaineObus(t0: number, fin: number, finMarche = fin): Object3DInput[] {
  const porteurs = SOLDATS.map((look, k) => personnage3D(`porteur-${k}`, {
    x: -1 + k * 2.2, z: 1.5 + (k % 2) * 0.4, rotateY: 90, look,
    bras: { g: { rotateX: -75 }, d: { rotateX: -75 } },
  }));
  const caisses = SOLDATS.map((_, k) => caisseObus(`caisse-main-${k}`, { x: -0.55 + k * 2.2, y: 1.25, z: 1.5 + (k % 2) * 0.4, rotateY: 90 }));
  const wojtek = oursDebout('wojtek', {
    x: -6.5, z: 2.2, rotateY: 90, caisse: true,
    keyframes: [kf3(t0, { x: -6.5 }), kf3(finMarche, { x: -3.5, easing: 'linear' })],
    bras: { g: { rotateX: -80 }, d: { rotateX: -80 } },
    ...{ jambes: marche(t0, finMarche, 0.45, 24).jambes },
  });
  return [
    camion('camion', { x: -9, z: 3.5, rotateY: 0 }),
    ...[0, 1, 2].map((k) => caisseObus(`pile-${k}`, { x: -7.2, y: 0.22 + k * 0.46, z: 0.6 })),
    canon('canon-1', { x: 9, z: -1, rotateY: -15, tirs: [t0 + 1, t0 + 3.4] }),
    canon('canon-2', { x: 12.5, z: 2, rotateY: -25, tirs: [t0 + 2.2] }),
    ...porteurs, ...caisses, wojtek,
    ...[0, 1, 2, 3].map((k) => obus(`obus-sol-${k}`, { x: 7 + k * 0.35, z: 0.8 })),
  ];
}

/* ───────────── Scènes ───────────── */

function sceneAccroche(): SceneInput {
  const s = 'accroche';
  const tSoldats = at(s, 'soldats');
  const tCaporal = at(s, 'caporal');
  const tOurs = at(s, 'ours');
  const fin = dureeScene(s);
  cue(s, tOurs, 'stamp');
  const objets: Object3DInput[] = [...paysage({ monastere: true }), ...chaineObus(0, fin, tOurs - 0.4)];
  const SOLDATS_P: Plan = { targetX: 2, targetY: 1.5, targetZ: 1.6, orbit: 20, tilt: 8, distance: 9 };
  return sceneFor(s, [
    ciel('ciel', JOUR),
    monde3D('front', objets, SOLDATS_P, [
      kf(0, SOLDATS_P),
      kf(tCaporal, { targetX: 0, orbit: 10, distance: 8, easing: 'ease-in-out' }),
      kf(tOurs - 0.3, { targetX: -3.5, targetY: 1.4, targetZ: 2.2, orbit: 25, distance: 8, easing: 'ease-in-out' }),
      kf(fin, { targetX: -3.5, targetY: 1.4, targetZ: 2.2, orbit: 32, distance: 7.6 }),
    ], { fog: { color: PT.horizon, near: 40, far: 140 } }),
    {
      type: 'group', id: 'titres',
      keyframes: [kf(tSoldats + 0.6, { opacity: 1, y: 0 }), kf(tSoldats + 1, { opacity: 0, y: -60, easing: 'ease-in' })],
      layers: [titreToon('annee', '1944', 560, 210, 0.1), titreToon('lieu', 'ITALIE', 710, 80, 0.6, { color: PT.white })],
    },
    cartouche('caporal-c', 'LE CAPORAL…', CX, 540, tCaporal, tOurs - 0.1, { size: 64 }),
    stampAt('ours-s', 'Un ours !', tOurs, CX, 480, '#e63946', { size: 120, rotate: -8 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneAdoption(): SceneInput {
  const s = 'adoption';
  const tIran = at(s, 'iran');
  const tOurson = at(s, 'ourson');
  const tWojtek = at(s, 'wojtek');
  const fin = dureeScene(s);
  cue(s, tWojtek, 'hit');
  const objets: Object3DInput[] = [
    ...paysage({ sec: true, seed: 9 }),
    camion('camion', { x: -4, z: -3, rotateY: 20 }),
    personnage3D('garcon', { x: 1.2, z: 0.4, rotateY: -60, look: GARCON }),
    ourson('ourson', { x: 0.6, z: 1, rotateY: -80, scale: 0.42, tete: { keyframes: [kf3(tOurson - 0.2, { rotateY: 0 }), kf3(tOurson + 0.3, { rotateY: 40, easing: 'ease-in-out' }), kf3(tWojtek, { rotateY: 40 }), kf3(tWojtek + 0.3, { rotateY: 0, rotateX: -15, easing: 'back(2)' })] } }),
    personnage3D('soldat-a', { x: -1.2, z: 0.6, rotateY: 70, look: SOLDATS[0], bras: { d: { keyframes: [kf3(tOurson - 0.4, { rotateX: 0 }), kf3(tOurson, { rotateX: -70, easing: 'back(2)' })] } } }),
    personnage3D('soldat-b', { x: -1.8, z: -0.6, rotateY: 50, look: SOLDATS[2] }),
    { id: 'conserve', geometry: { type: 'cylinder', radiusTop: 0.14, radiusBottom: 0.14, height: 0.2, segments: 10 }, color: '#c0c4c8', x: -0.6, y: 1.05, z: 1.05, keyframes: [kf3(tOurson - 0.3, { scale: 0 }), kf3(tOurson, { scale: 1, easing: 'back(2)' })] },
  ];
  const DEAL: Plan = { targetX: 0, targetY: 1, targetZ: 0.6, orbit: 8, tilt: 10, distance: 8 };
  return sceneFor(s, [
    ciel('ciel', DESERT),
    monde3D('iran', objets, DEAL, [
      kf(0, { ...DEAL, distance: 14, tilt: 14 }),
      kf(tOurson - 0.3, { ...DEAL, easing: 'ease-in-out' }),
      kf(tWojtek - 0.3, { targetX: 0.6, targetY: 0.5, targetZ: 1, orbit: -10, tilt: 8, distance: 3.6, easing: 'ease-in-out' }),
      kf(fin, { distance: 3.3 }),
    ], { fog: { color: '#ffe7c2', near: 40, far: 140 } }),
    cartouche('iran-c', 'IRAN · 1942', CX, 540, Math.max(0.2, tIran - 0.2), tWojtek - 0.2, { size: 64 }),
    cartouche('wojtek-c', 'WOJTEK', CX, 540, tWojtek, fin, { size: 90 }),
    cartouche('sens', '« GUERRIER JOYEUX »', CX, 670, tWojtek + 0.3, fin, { size: 44, color: '#ffffff' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneEnfance(): SceneInput {
  const s = 'enfance';
  const tBiere = at(s, 'bière');
  const tBagarres = at(s, 'bagarres');
  const tRaconte = at(s, 'raconte');
  const tEspion = at(s, 'espion');
  const fin = dureeScene(s);
  cue(s, tEspion, 'hit');
  // Le coin de la lutte (x = 0) puis la douche (x = 9).
  const bouteille = (id: string, couleur: string, t0: number, t1: number): Object3DInput => ({
    id, geometry: { type: 'cylinder', radiusTop: 0.07, radiusBottom: 0.12, height: 0.45, segments: 8 }, color: couleur, y: -1.02,
    keyframes: [kf3(Math.max(0, t0 - 0.01), { scale: 0 }), kf3(t0, { scale: 1 }), kf3(t1 - 0.01, { scale: 1 }), kf3(t1, { scale: 0 })],
  });
  const lutte = oursDebout('lutteur', {
    x: 0, z: 0, rotateY: 70,
    mains: { d: [bouteille('lait', '#f4f1e8', 0, tBiere), bouteille('biere', '#8a5a1a', tBiere, tBagarres)] },
    bras: { g: { keyframes: Array.from({ length: 8 }, (_, j) => kf3(tBagarres - 0.2 + j * 0.3, { rotateX: j % 2 ? -120 : -90, easing: 'ease-in-out' })) }, d: { keyframes: [kf3(0, { rotateX: -150 }), kf3(tBagarres - 0.4, { rotateX: -150 }), kf3(tBagarres, { rotateX: -90 })] } },
    tete: { keyframes: [kf3(0.2, { rotateX: -20 }), kf3(tBagarres - 0.4, { rotateX: -20 }), kf3(tBagarres, { rotateX: 0 })] },
    keyframes: Array.from({ length: 8 }, (_, j) => kf3(tBagarres + j * 0.3, { rotate: j % 2 ? 6 : -6, easing: 'ease-in-out' })),
  });
  const soldatLutte = personnage3D('copain', { x: 1.3, z: 0.35, rotateY: -100, look: SOLDATS[0], bras: { g: { rotateX: -110 }, d: { rotateX: -110 } }, keyframes: [kf3(tBagarres - 0.01, { scale: 0 }), kf3(tBagarres, { scale: 1 }), ...Array.from({ length: 7 }, (_, j) => kf3(tBagarres + j * 0.3, { rotate: j % 2 ? -8 : 8, easing: 'ease-in-out' }))] });
  const douche: Object3DInput[] = [
    { id: 'douche-murs', geometry: { type: 'box', width: 3, height: 2.6, depth: 0.15 }, color: '#d9cdb0', x: 9, y: 1.3, z: -1.2 },
    { id: 'douche-cote', geometry: { type: 'box', width: 0.15, height: 2.6, depth: 2.4 }, color: '#d9cdb0', x: 7.5, y: 1.3, z: 0 },
    { id: 'douche-pomme', geometry: { type: 'cylinder', radiusTop: 0.25, radiusBottom: 0.1, height: 0.2, segments: 8 }, color: '#8f969c', x: 9, y: 2.4, z: -0.9 },
    personnage3D('espion', { x: 9.4, z: -0.3, rotateY: 0, look: { haut: '#2a2a33', bas: '#2a2a33', coiffe: 'chapeau', coiffeCouleur: '#1a1a20', barbe: '#2a1a10' }, bras: { g: { keyframes: [kf3(tEspion - 0.2, { rotateX: 0 }), kf3(tEspion + 0.1, { rotateX: -170, easing: 'back(2)' })] }, d: { keyframes: [kf3(tEspion - 0.2, { rotateX: 0 }), kf3(tEspion + 0.1, { rotateX: -170, easing: 'back(2)' })] } } }),
    oursDebout('gardien', { x: 9, z: 2.6, rotateY: 180, bras: { g: { keyframes: [kf3(tEspion - 0.3, { rotateX: 0 }), kf3(tEspion, { rotateX: -130, easing: 'back(2)' })] }, d: { keyframes: [kf3(tEspion - 0.3, { rotateX: 0 }), kf3(tEspion, { rotateX: -130, easing: 'back(2)' })] } } }),
  ];
  const objets: Object3DInput[] = [
    ...paysage({ sec: true, seed: 13 }),
    tente('tente-1', -12, -5, 10), tente('tente-2', -4, -7, -5), tente('tente-3', 4, -6, 5), tente('tente-4', 14, -6, -10),
    lutte, soldatLutte, ...douche,
  ];
  const LUTTE: Plan = { targetX: 0.6, targetY: 1.5, targetZ: 0.2, orbit: 0, tilt: 6, distance: 7.5 };
  const DOUCHE: Plan = { targetX: 9, targetY: 1.5, targetZ: 1.1, orbit: 90, tilt: 8, distance: 10 };
  return sceneFor(s, [
    ciel('ciel', DESERT),
    monde3D('camp', objets, LUTTE, [
      kf(0, { ...LUTTE, distance: 8.5 }),
      kf(tBagarres, { ...LUTTE, easing: 'ease-in-out' }),
      kf(tRaconte - 0.3, { ...LUTTE, distance: 7, easing: 'linear' }),
      kf(tRaconte + 0.5, { ...DOUCHE, easing: 'ease-in-out' }),
      kf(fin, { ...DOUCHE, distance: 9.4 }),
    ], { fog: { color: '#ffe7c2', near: 40, far: 140 } }),
    cartouche('lait', 'LAIT… DANS UNE BOUTEILLE DE VODKA', CX, 540, 0.2, tBiere, { size: 40 }),
    bulle('glouglou', 'GLOU GLOU !', CX, 560, tBiere + 0.1, tBagarres - 0.1, { size: 64, width: 560 }),
    cartouche('lutte-c', 'BAGARRES POUR RIRE', CX, 540, tBagarres, tRaconte, { size: 56 }),
    bulle('grrr', 'GRRR !', 300, 720, tEspion, fin, { size: 76, width: 320 }),
    cartouche('espion-c', 'UN ESPION ?!', CX, 540, tEspion + 0.1, fin, { size: 70 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneBateau(): SceneInput {
  const s = 'bateau';
  const tInterdits = at(s, 'interdits');
  const tAlors = at(s, 'alors');
  const tMatricule = at(s, 'matricule');
  const fin = dureeScene(s);
  cue(s, tMatricule, 'stamp');
  const coque = '#4a5562';
  const navire: Object3DInput = {
    id: 'cargo', x: -4, y: -0.6, z: -12, shadow: false,
    children: [
      { id: 'cargo-coque', geometry: { type: 'box', width: 22, height: 4.5, depth: 6 }, color: coque, y: 2.25 },
      { id: 'cargo-ligne', geometry: { type: 'box', width: 22.1, height: 0.6, depth: 6.1 }, color: '#a83a2a', y: 0.3, depthBias: -0.05 },
      ...Array.from({ length: 9 }, (_, k): Object3DInput => ({ id: `cargo-hublot-${k}`, geometry: { type: 'cylinder', radiusTop: 0.22, radiusBottom: 0.22, height: 0.05, segments: 10 }, color: '#fff6dc', x: -9 + k * 2.2, y: 3.4, z: 3.02, rotateX: 90, depthBias: -0.2, outline: false })),
      { id: 'cargo-chateau', geometry: { type: 'box', width: 6, height: 3.2, depth: 4.6 }, color: '#e8e4dc', x: 4, y: 6.1 },
      ...Array.from({ length: 4 }, (_, k): Object3DInput => ({ id: `cargo-vitre-${k}`, geometry: { type: 'box', width: 0.9, height: 0.6, depth: 0.04 }, color: '#2a3a4a', x: 2.2 + k * 1.2, y: 6.8, z: 2.32, depthBias: -0.2, outline: false })),
      { id: 'cargo-cheminee', geometry: { type: 'cylinder', radiusTop: 0.8, radiusBottom: 0.8, height: 2.8, segments: 10 }, color: '#2a2a2a', x: 4, y: 9.1 },
      { id: 'cargo-bande', geometry: { type: 'cylinder', radiusTop: 0.82, radiusBottom: 0.82, height: 0.6, segments: 10 }, color: '#e63946', x: 4, y: 9.6, depthBias: -0.05 },
      { id: 'cargo-mat', geometry: { type: 'box', width: 0.2, height: 7, depth: 0.2 }, color: '#6a4a2a', x: -6, y: 8 },
      { id: 'cargo-grue', geometry: { type: 'box', width: 4.5, height: 0.18, depth: 0.18 }, color: '#6a4a2a', x: -4.2, y: 8.6, rotate: -25 },
    ],
  };
  const passerelle: Object3DInput = { id: 'passerelle', geometry: { type: 'box', width: 1.4, height: 0.12, depth: 7 }, color: '#8a6a4a', x: -7, y: 1.6, z: -6, rotateX: -24 };
  const objets: Object3DInput[] = [
    mer3D('port', { y: -0.6, teinte: '#3a86b8' }),
    { id: 'quai', geometry: { type: 'box', width: 80, height: 0.6, depth: 30 }, color: '#c9c2b0', y: -0.3, z: 8, ground: true },
    navire, passerelle,
    personnage3D('officier', { x: -1.2, z: -0.3, rotateY: -20, look: OFFICIER, bras: { d: { keyframes: [kf3(tInterdits - 0.4, { rotateX: 0 }), kf3(tInterdits, { rotateX: -100, rotate: 30, easing: 'back(2)' }), kf3(tAlors, { rotateX: -100 }), kf3(tAlors + 0.3, { rotateX: 0, rotate: 0 })] } } }),
    { id: 'panneau', x: 0.4, z: 0.2, rotateY: -10, children: [
      { id: 'panneau-pied', geometry: { type: 'box', width: 0.12, height: 1.6, depth: 0.12 }, color: '#6a4a2a', y: 0.8 },
      { id: 'panneau-plaque', geometry: { type: 'box', width: 1.4, height: 0.9, depth: 0.08 }, color: '#fff6dc', y: 1.8 },
      { id: 'panneau-ours', geometry: { type: 'sphere', radius: 0.26, detail: 0 }, color: FOURRURE, y: 1.8, z: 0.06, scaleX: 1.4, depthBias: -0.2, outline: false },
      { id: 'panneau-barre', geometry: { type: 'box', width: 1.3, height: 0.12, depth: 0.03 }, color: '#e63946', y: 1.8, z: 0.09, rotate: 35, depthBias: -0.3, outline: false },
    ] },
    oursDebout('wojtek', { x: -3, z: 2.5, rotateY: 15, calot: true, bras: { d: { keyframes: [kf3(tMatricule - 0.2, { rotateX: 0 }), kf3(tMatricule + 0.15, { rotateX: -150, rotate: -20, easing: 'back(2)' })] } } }),
    ...SOLDATS.slice(0, 3).map((look, k) => personnage3D(`camarade-${k}`, { x: -6.6 + k * 1.1, z: 2 + (k % 2) * 0.5, rotateY: 30, look })),
  ];
  const QUAI: Plan = { targetX: -0.5, targetY: 1.4, targetZ: 0.1, orbit: 12, tilt: 6, distance: 8 };
  const NAVIRE: Plan = { targetX: -1, targetY: 3, targetZ: -5, orbit: 18, tilt: 8, distance: 20 };
  return sceneFor(s, [
    ciel('ciel', JOUR),
    monde3D('port', objets, QUAI, [
      kf(0, NAVIRE),
      kf(tInterdits - 0.2, { ...NAVIRE, distance: 18, easing: 'linear' }),
      kf(tInterdits + 0.5, { ...QUAI, easing: 'ease-in-out' }),
      kf(tAlors, { ...QUAI, distance: 7.4, easing: 'linear' }),
      kf(tMatricule - 0.4, { targetX: -2.2, targetY: 1.8, targetZ: 2.5, orbit: 10, tilt: 4, distance: 7.2, easing: 'ease-in-out' }),
      kf(fin, { targetX: -2.2, targetY: 1.8, targetZ: 2.5, orbit: 10, tilt: 4, distance: 6.8 }),
    ], { fog: { color: PT.horizon, near: 40, far: 140 } }),
    cartouche('egypte', 'PORT D’ALEXANDRIE · 1944', CX, 540, 0.2, tInterdits - 0.2, { size: 48 }),
    bulle('interdit', 'PAS D’ANIMAUX À BORD !', CX, 560, tInterdits, tAlors - 0.05, { size: 56, width: 760 }),
    cartouche('soldat-c', 'SOLDAT WOJTEK', CX, 420, tAlors + 0.4, fin, { size: 70 }),
    stampAt('matricule-s', 'Enrôlé', tMatricule, 760, 820, '#2a9d5c', { size: 100, rotate: -8, sub: '2e corps polonais' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneCassino(): SceneInput {
  const s = 'cassino';
  const tCamarades = at(s, 'camarades');
  const tLacher = at(s, 'lâcher');
  const fin = dureeScene(s);
  cue(s, tLacher, 'stamp');
  const objets: Object3DInput[] = [...paysage({ monastere: true, seed: 6 }), ...chaineObus(0, fin, tLacher - 0.4)];
  const LARGE: Plan = { targetX: 0, targetY: 6, targetZ: -14, orbit: 18, tilt: 6, distance: 34 };
  return sceneFor(s, [
    ciel('ciel', [['#6f8fb8', 0], ['#c9c3b0', 0.55], ['#e8d8b8', 1]]),
    monde3D('cassin', objets, LARGE, [
      kf(0, LARGE),
      ...secousse(1, 18, 1.2),
      kf(tCamarades, { targetX: -1, targetY: 1.6, targetZ: 2, orbit: 40, tilt: 8, distance: 9, easing: 'ease-in-out' }),
      kf(tLacher - 0.3, { targetX: -3.5, targetY: 1.5, targetZ: 2.2, orbit: 60, tilt: 6, distance: 7.5, easing: 'ease-in-out' }),
      kf(fin, { targetX: -3.5, targetY: 1.5, targetZ: 2.2, orbit: 66, distance: 7.8 }),
    ], { fog: { color: '#e8d8b8', near: 30, far: 120 } }),
    flash('tir-1', 1, 0.35, '#ffd9a0'),
    flash('tir-2', 3.4, 0.35, '#ffd9a0'),
    cartouche('date', 'MAI 1944 · MONT-CASSIN', CX, 540, 0.2, tCamarades - 0.1, { size: 56 }),
    cartouche('poids', 'CAISSES DE 40 KG', CX, 540, tCamarades + 0.3, tLacher - 0.1, { size: 56 }),
    stampAt('lacher', 'Zéro lâchée', tLacher, CX, 430, '#2a9d5c', { size: 90, rotate: -7 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneEmbleme(): SceneInput {
  const s = 'embleme';
  const tEmbleme = at(s, 'emblème');
  const tCaporal = at(s, 'caporal');
  const fin = dureeScene(s);
  cue(s, tCaporal, 'stamp');
  // L'emblème : Wojtek de profil, un obus dans les bras, sur un disque.
  const objets: Object3DInput[] = [
    { id: 'socle', geometry: { type: 'cylinder', radiusTop: 2.2, radiusBottom: 2.4, height: 0.5, segments: 24 }, color: '#e8c24a', y: 0.25 },
    {
      id: 'embleme-groupe', y: 0.5,
      keyframes: [kf3(0, { rotateY: 40 }), kf3(tEmbleme, { rotateY: 90, easing: 'ease-in-out' })],
      children: [
        oursDebout('embleme', { bras: { g: { rotateX: -100 }, d: { rotateX: -100 } }, jambes: { g: { rotateX: -20 }, d: { rotateX: 15 } } }),
        obus('obus-embleme', { y: 1.15, z: 0.8, rotateX: 25, scale: 1.8 }),
      ],
    },
  ];
  const PROFIL: Plan = { targetX: 0, targetY: 1.9, targetZ: 0, orbit: 0, tilt: 4, distance: 9.5 };
  const anneau: LayerInput = {
    type: 'path', id: 'anneau', shape: { type: 'circle', cx: CX, cy: 960, r: 430 }, fill: 'none', stroke: '#e8c24a', strokeWidth: 26,
    keyframes: [kf(tEmbleme - 0.3, { opacity: 0, scale: 1.3 }), kf(tEmbleme, { opacity: 1, scale: 1, easing: 'back(1.6)' })], pivot: { x: CX, y: 960 },
  };
  return sceneFor(s, [
    ciel('ciel', [['#2a3a6a', 0], ['#4a5a8a', 0.5], ['#2a3a6a', 1]]),
    monde3D('emblème', objets, PROFIL, [kf(0, { ...PROFIL, distance: 11 }), kf(fin, { distance: 9 })], { fog: false }),
    anneau,
    cartouche('compagnie', '22e COMPAGNIE D’APPROVISIONNEMENT', CX, 470, tEmbleme, fin, { size: 38, color: '#ffffff' }),
    stampAt('caporal-s', 'Caporal', tCaporal, CX, 1180, '#e63946', { size: 100, rotate: -7 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneApres(): SceneInput {
  const s = 'apres';
  const tZoo = at(s, 'zoo');
  const tCamarades = at(s, 'camarades');
  const tSaluer = at(s, 'polonais');
  const fin = dureeScene(s);
  // L'enclos du zoo, le château d'Édimbourg au loin ; les vétérans saluent par-dessus la barrière.
  const barriere: Object3DInput[] = Array.from({ length: 13 }, (_, k): Object3DInput => ({ id: `barreau-${k}`, geometry: { type: 'box', width: 0.1, height: 1.3, depth: 0.1 }, color: '#3a3a3a', x: -6 + k, y: 0.65, z: 3 }));
  const objets: Object3DInput[] = [
    sol3D('sol', 21, { size: 140, height: 0.3, color: '#7fae5a' }),
    { id: 'enclos', geometry: { type: 'box', width: 12, height: 0.06, depth: 8 }, color: '#b8a070', y: 0.03, z: -1, ground: true, depthBias: -20 },
    { id: 'bassin', geometry: { type: 'cylinder', radiusTop: 1.6, radiusBottom: 1.6, height: 0.05, segments: 20 }, color: '#5cb3e0', x: 3, y: 0.07, z: -2, ground: true, depthBias: -25, outline: false },
    { id: 'rocher', geometry: { type: 'rock', radius: 1.6, detail: 1, roughness: 0.25, seed: 4 }, color: '#9a9488', x: -3.5, y: 0.6, z: -3 },
    ...barriere,
    { id: 'barriere-haut', geometry: { type: 'box', width: 12.2, height: 0.12, depth: 0.12 }, color: '#3a3a3a', y: 1.3, z: 3 },
    oursDebout('wojtek', { x: 0, z: -0.6, rotateY: 0, bras: { d: { keyframes: [kf3(tSaluer - 0.3, { rotateX: 0 }), kf3(tSaluer, { rotateX: -160, rotate: -20, easing: 'back(2)' })] } }, tete: { keyframes: [kf3(tCamarades - 0.2, { rotateY: -30 }), kf3(tCamarades + 0.3, { rotateY: 0, easing: 'ease-in-out' })] } }),
    ...VETERANS.map((look, k) => personnage3D(`veteran-${k}`, { x: [-1.4, -3.2, 1.4][k]!, z: 4.3, rotateY: 180, look, bras: { d: { keyframes: Array.from({ length: 6 }, (_, j) => kf3(tCamarades + j * 0.3 + k * 0.1, { rotateX: -160, rotate: j % 2 ? 25 : -25, easing: 'ease-in-out' })) } } })),
    // Le château sur son rocher.
    colline3D('castle-rock', 8, -40, 12, 9, { teinte: '#6a6a5a', sommet: 0.5 }),
    { id: 'chateau', geometry: { type: 'box', width: 10, height: 4, depth: 5 }, color: '#8a8478', x: 8, y: 11, z: -40 },
    ...[-4, 0, 4].map((dx, k): Object3DInput => ({ id: `tour-${k}`, geometry: { type: 'cylinder', radiusTop: 1, radiusBottom: 1, height: 6, segments: 8 }, color: '#7a7468', x: 8 + dx, y: 12, z: -40 })),
  ];
  const ZOO: Plan = { targetX: 0, targetY: 1.6, targetZ: 1, orbit: 180, tilt: 8, distance: 9 };
  return sceneFor(s, [
    ciel('ciel', [['#7a8aa8', 0], ['#b8c4d4', 0.5], ['#e4e8ec', 1]]),
    monde3D('zoo', objets, ZOO, [
      kf(0, { ...ZOO, orbit: 160, distance: 14, tilt: 14 }),
      kf(tCamarades - 0.3, { ...ZOO, easing: 'ease-in-out' }),
      kf(tSaluer - 0.2, { targetX: 0, targetY: 1.5, targetZ: 1.5, orbit: 0, tilt: 20, distance: 10, easing: 'ease-in-out' }),
      kf(fin, { targetX: 0, targetY: 1.5, targetZ: 1.5, orbit: 0, tilt: 20, distance: 9.4 }),
    ], { fog: { color: '#e4e8ec', near: 30, far: 110 } }),
    cartouche('zoo-c', 'ZOO D’ÉDIMBOURG · 1947-1963', CX, 540, Math.max(0.2, tZoo - 0.2), tSaluer - 0.2, { size: 46 }),
    bulle('czesc', 'CZEŚĆ WOJTEK !', CX, 420, tSaluer - 0.1, fin, { size: 60, width: 640 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneVerdict(): SceneInput {
  const s = 'verdict';
  const dur = A.total - seg(s).start;
  // La statue d'Édimbourg (2015) : Wojtek et un soldat, en bronze.
  const bronze = '#8a6a3a';
  const statue: Object3DInput[] = [
    sol3D('sol', 31, { size: 140, height: 0.3, color: '#7fae5a' }),
    { id: 'allee', geometry: { type: 'box', width: 4, height: 0.05, depth: 40 }, color: '#d9cdb0', y: 0.03, ground: true, depthBias: -20, outline: false },
    { id: 'socle', geometry: { type: 'box', width: 4.2, height: 1.4, depth: 2.6 }, color: '#9a9488', y: 0.7 },
    { id: 'statue', y: 1.4, children: [
      oursDebout('ours-bronze', { x: 0.9, rotateY: 90 }),
      personnage3D('soldat-bronze', { x: -0.9, rotateY: 90, look: { peau: bronze, haut: bronze, bas: bronze, coiffe: 'bonnet', coiffeCouleur: bronze, barbe: false } }),
    ] },
  ];
  const teinteBronze = (o: Object3DInput): Object3DInput => ({ ...o, ...(o.color && o.id !== 'socle' && o.id !== 'sol' && o.id !== 'allee' ? { color: o.color === '#ffffff' || o.color === PT.ink ? o.color : bronze } : {}), ...(o.children ? { children: o.children.map(teinteBronze) } : {}) });
  const ORBITE: Plan = { targetX: 0, targetY: 2.2, targetZ: 0, orbit: 20, tilt: 10, distance: 11 };
  return verdictToon(A, s, [
    { label: 'Un ours enrôlé', stamp: 'PROUVÉ', word: 'prouvé' },
    { label: 'Les obus au combat', stamp: 'DÉBATTU', word: 'débattu' },
    { label: 'L’espion capturé', stamp: 'LÉGENDE', word: 'légende' },
  ], [ciel('verdict-ciel', JOUR), monde3D('verdict-statue', [...statue.slice(0, 3), teinteBronze(statue[3]!)], ORBITE, [kf(0, ORBITE), kf(dur, { orbit: 70, easing: 'linear' })], { fog: { color: PT.horizon, near: 40, far: 140 } })]);
}

/* ───────────── Storyboard ───────────── */

export function build() {
  CUES.length = 0;
  const scenes = [sceneAccroche(), sceneAdoption(), sceneEnfance(), sceneBateau(), sceneCassino(), sceneEmbleme(), sceneApres(), sceneVerdict()];
  const storyboard = episode('L’Énigme Vraie — 17 · Wojtek, l’ours soldat', scenes, [...header('DOSSIER N°17 · WOJTEK, L’OURS SOLDAT', A.total), ...A.captions()], { fonts: [FT.title], grain: 0.03 });
  return { storyboard, narration: NARRATION, cues: A.sortedCues(), total: A.total };
}

export const fiche = () => `# 17 — Wojtek, l'ours soldat (dessin animé 3D)

- **Titre (couverture)** : Ce caporal de l'armée polonaise… était un ours
- **Durée** : ${A.total} s (> 60 s : éligible Creator Rewards)
- **Verdict** : un ours enrôlé dans l'armée → PROUVÉ · les obus portés au combat → DÉBATTU · l'espion capturé → LÉGENDE
- **Production** : moteur de motion design, calque 3D « dessin animé » (scene3d) + voix ElevenLabs + musique originale

## Script (voix)

${NARRATION.map((s) => `**[${s.start.toFixed(1)}–${s.end.toFixed(1)} s]** ${s.text.replace(/\*/g, '')}`).join('\n\n')}

## Description

\`\`\`
Il buvait de la bière, luttait avec les soldats… et portait des obus au Mont-Cassin. Voici Wojtek, l'ours enrôlé dans l'armée polonaise. 🔎 Sources en commentaire épinglé.
#histoirevraie #wojtek #ours #secondeguerremondiale #histoire #insolite #enigme #apprendresurtiktok #faitsreels
\`\`\`

## Commentaire à épingler

\`\`\`
📚 Sources : A. Orr, Wojtek the Bear: Polish War Hero (2010) ; W. Lasocki, Wojtek spod Monte Cassino (1992, témoignages de la 22e compagnie) ; Wojtek Memorial Trust (Édimbourg) ; archives du zoo d'Édimbourg. Tu l'aurais recruté ? 👇
\`\`\`

## Points vérifiés

- 1942, Iran : des soldats de l'armée polonaise du général Anders, évacuée d'URSS, achètent un ourson brun orphelin à un jeune garçon (contre des conserves, du chocolat ou un peu d'argent selon les récits).
- Nommé Wojtek (diminutif de Wojciech, « guerrier joyeux ») ; élevé par la 22e compagnie d'approvisionnement d'artillerie du 2e corps polonais.
- Nourri au lait concentré dans une bouteille de vodka ; il boit de la bière, mange des cigarettes, lutte avec les soldats.
- Anecdote du voleur/espion surpris dans les douches (Irak) : rapportée par des vétérans, sans source contemporaine → LÉGENDE.
- 1944 : pour embarquer vers l'Italie (les animaux n'étant pas admis à bord), il est enregistré comme soldat, avec nom, grade et matricule.
- Bataille du Mont-Cassin (mai 1944) : des camarades racontent qu'il transportait des caisses d'obus ; l'ampleur et les détails (obus réels, en plein combat) sont discutés → DÉBATTU.
- L'emblème de la compagnie devient un ours portant un obus ; Wojtek est promu caporal.
- Après la guerre : camp de Winfield (Écosse), puis zoo d'Édimbourg de 1947 à sa mort en 1963 ; des vétérans polonais viennent lui parler en polonais.
- Statue de Wojtek et d'un soldat inaugurée en 2015 à Édimbourg (Princes Street Gardens).

## Miniature

Image extraite vers 8,6 s (Wojtek debout portant une caisse d'obus parmi les soldats, tampon « Un ours ! ») : \`miniature.jpg\`.
`;
