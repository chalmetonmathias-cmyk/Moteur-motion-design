/**
 * L'Énigme Vraie — Dossier n°19 : Phineas Gage, l'homme à la barre dans le crâne (≈ 63 s), en « dessin animé 3D ».
 *
 * Verdict : survivre à une barre dans le crâne → PROUVÉ ; un changement de personnalité → DÉBATTU ;
 * devenu un monstre violent → LÉGENDE.
 *
 * Décor : le chantier du chemin de fer à Cavendish (Vermont, 13 septembre 1848), la charrette à bœufs,
 * la chambre du docteur Harlow, la rue du village, les routes du Chili, le musée Warren (Harvard).
 * Rien de sanglant : la trajectoire de la barre est montrée sur un schéma de crâne.
 */
import type { LayerInput, Object3DInput, SceneInput } from '../../../src/types/storyboard.ts';
import { CX, H, W, X, atelier, episode, gradient, header, kf, stampAt, type AudioCueType, type Segment } from '../charte.ts';
import {
  FT, HABILLAGE_TOON, PT, arbreRond3D, brume3D, bulle, cartouche, colline3D, flash, kf3, monde3D, personnage3D,
  sol3D, titreToon, vache3D, verdictToon, type Look, type Plan,
} from '../toon.ts';

export const ID = '19_phineas-gage';

/* ───────────── Narration ───────────── */
const PH = 'Phinéas';
export const NARRATION: Segment[] = [
  { id: 'accroche', start: 0, end: 6.6, text: 'Vermont, 1848. Une barre de fer d’un mètre traverse le crâne d’un ouvrier… et il *se relève*.' },
  { id: 'chantier', start: 6.6, end: 14.4, text: 'Phineas Gage, 25 ans, chef d’équipe sur un chantier de chemin de fer. Son travail : faire sauter la roche à la *poudre*.', voix: `${PH} Gage, 25 ans, chef d’équipe sur un chantier de chemin de fer. Son travail : faire sauter la roche à la *poudre*.` },
  { id: 'accident', start: 14.4, end: 23.4, text: 'Il tasse la poudre avec une longue barre de fer. Une étincelle… La barre jaillit, entre sous sa pommette et ressort par le *sommet du crâne*.' },
  { id: 'debout', start: 23.4, end: 30, text: 'Elle retombe vingt-cinq mètres plus loin. Gage, lui, parle déjà. Assis dans une charrette, il rentre accueillir le *médecin*.' },
  { id: 'survie', start: 30, end: 34.8, text: 'Il perd un œil, frôle la mort à cause d’une infection… mais *survit*.' },
  { id: 'change', start: 34.8, end: 41, text: 'Mais son médecin le note : pour ses amis, Gage n’est plus *Gage*. Grossier, instable, impatient.' },
  { id: 'chili', start: 41, end: 49.4, text: 'Pourtant, il part ensuite au Chili conduire des diligences pendant sept ans. Il meurt en 1860. Son crâne est exposé à *Harvard*.' },
  { id: 'verdict', start: 49.4, end: 58.6, text: 'Survivre à une barre dans le crâne : *prouvé*. Un changement de personnalité : *débattu*. Devenu un monstre violent : *légende*. Et toi, tu y crois ?' },
];

const A = atelier(NARRATION, 62, { habillage: HABILLAGE_TOON, minTotal: 62.5 });
export const applyVoice = A.applyVoice;
const { seg, at, sceneFor } = A;
const CUES = A.cues;
const cue = (id: string, tLocal: number, type: AudioCueType) => CUES.push({ t: +(seg(id).start + tLocal).toFixed(3), type });
const dureeScene = (id: string) => seg(id).end - seg(id).start + X;

/* ───────────── Personnages & accessoires ───────────── */

const GAGE: Look = { haut: '#ece4cf', bas: '#4a3a2a', coiffe: 'feutre', coiffeCouleur: '#3a2a1a', barbe: false };
const GAGE_BLESSE: Look = { haut: '#ece4cf', bas: '#4a3a2a', coiffe: 'cheveux', cheveux: '#3a2a1a', barbe: false };
const OUVRIERS: Look[] = [
  { haut: '#a83a2a', bas: '#3a3a44', coiffe: 'chapeau', coiffeCouleur: '#5a4a3a', barbe: '#6a4a2a' },
  { haut: '#3a5a8a', bas: '#4a3a2a', coiffe: 'bonnet', coiffeCouleur: '#7a7a4a', barbe: false },
  { haut: '#7a6a4a', bas: '#3a3a44', coiffe: 'chapeau', coiffeCouleur: '#2a2a2a', barbe: '#3a2a1a' },
];
const HARLOW: Look = { haut: '#2a2a33', bas: '#2a2a33', coiffe: 'chapeau', coiffeCouleur: '#1a1a20', barbe: '#6a5a4a' };
const AMIS: Look[] = [
  { haut: '#5a7a4a', bas: '#3a3a44', coiffe: 'chapeau', coiffeCouleur: '#4a3a2a', barbe: '#7a5236' },
  { peau: '#e8b48a', haut: '#8a5a8a', bas: '#5a4a6a', coiffe: 'cheveux', cheveux: '#8a5a2a', barbe: false, robe: true },
];

/** Bandage + cache-œil gauche (objets `surTete`). */
const bandage = (id: string): Object3DInput[] => [
  { id: `${id}-bande`, geometry: { type: 'cylinder', radiusTop: 0.28, radiusBottom: 0.29, height: 0.16, segments: 12 }, color: '#f7f4ea', y: 0.42 },
  { id: `${id}-compresse`, geometry: { type: 'sphere', radius: 0.2, detail: 1 }, color: '#f7f4ea', y: 0.47, scaleY: 0.45 },
  { id: `${id}-cache`, geometry: { type: 'box', width: 0.14, height: 0.11, depth: 0.04 }, color: '#1a1a20', x: 0.09, y: 0.3, z: 0.25, outline: false, depthBias: -0.45 },
];

/** Barre à bourrer (1,10 m, effilée), axe vertical ; grossie pour rester lisible. */
const barre = (id: string, o: Partial<Object3DInput> = {}): Object3DInput => ({
  id, geometry: { type: 'cylinder', radiusTop: 0.035, radiusBottom: 0.06, height: 1.1, segments: 8 }, color: '#5a6068', ...o,
});

/** Cheval (origine au sol, tête vers +z). `pas` : intervalle de marche. */
function cheval(id: string, o: Partial<Object3DInput> & { robe?: string; pas?: [number, number] } = {}): Object3DInput {
  const { robe = '#8a5a3a', pas, ...rest } = o;
  const crin = '#3a2418';
  const patte = (k: number, px: number, pz: number): Object3DInput => ({
    id: `${id}-patte-${k}`, x: px, y: 1.0, z: pz,
    ...(pas ? { keyframes: Array.from({ length: Math.max(2, Math.round((pas[1] - pas[0]) / 0.25)) }, (_, j) => kf3(pas[0] + j * 0.25, { rotateX: (j + k) % 2 ? 22 : -22, easing: 'ease-in-out' })) } : {}),
    children: [{ id: `${id}-patte-${k}-os`, geometry: { type: 'box', width: 0.18, height: 1.0, depth: 0.2 }, color: robe, y: -0.5 }],
  });
  return {
    id, shadow: true, ...rest,
    children: [
      { id: `${id}-corps`, geometry: { type: 'box', width: 0.7, height: 0.75, depth: 1.8 }, color: robe, y: 1.35 },
      { id: `${id}-cou`, geometry: { type: 'box', width: 0.34, height: 0.9, depth: 0.42 }, color: robe, y: 1.9, z: 0.85, rotateX: 30 },
      { id: `${id}-criniere`, geometry: { type: 'box', width: 0.1, height: 0.85, depth: 0.16 }, color: crin, y: 1.98, z: 0.68, rotateX: 30 },
      { id: `${id}-tete`, geometry: { type: 'box', width: 0.3, height: 0.32, depth: 0.72 }, color: robe, y: 2.25, z: 1.3 },
      ...[-1, 1].map((s): Object3DInput => ({ id: `${id}-oreille-${s}`, geometry: { type: 'box', width: 0.08, height: 0.18, depth: 0.06 }, color: robe, x: s * 0.1, y: 2.48, z: 1.05 })),
      ...[-1, 1].map((s): Object3DInput => ({ id: `${id}-oeil-${s}`, geometry: { type: 'sphere', radius: 0.045, detail: 0 }, color: PT.ink, x: s * 0.155, y: 2.32, z: 1.3, outline: false, depthBias: -0.2 })),
      { id: `${id}-queue`, geometry: { type: 'box', width: 0.12, height: 0.7, depth: 0.14 }, color: crin, y: 1.3, z: -1.0, rotateX: -25 },
      patte(0, -0.22, 0.7), patte(1, 0.22, 0.7), patte(2, -0.22, -0.7), patte(3, 0.22, -0.7),
    ],
  };
}

/** Roue à rayons simplifiée (axe x). */
const roue = (id: string, x: number, y: number, z: number, r: number, couleur = '#5a3a22'): Object3DInput => ({ id, geometry: { type: 'cylinder', radiusTop: r, radiusBottom: r, height: 0.12, segments: 12 }, color: couleur, x, y, z, rotate: 90 });

/** Charrette à deux roues tirée par deux bœufs (vers +z). */
function charrette(id: string, o: Partial<Object3DInput> = {}): Object3DInput {
  return {
    id, ...o,
    children: [
      { id: `${id}-caisse`, geometry: { type: 'box', width: 1.6, height: 0.5, depth: 2.4 }, color: '#8a6a4a', y: 1.05 },
      { id: `${id}-timon`, geometry: { type: 'box', width: 0.12, height: 0.12, depth: 2.4 }, color: '#6a4a2a', y: 0.95, z: 2.3 },
      roue(`${id}-roue-g`, -0.9, 0.7, 0, 0.7), roue(`${id}-roue-d`, 0.9, 0.7, 0, 0.7),
      vache3D(`${id}-boeuf-g`, -0.5, 3.6, { robe: '#8a5a3a' }), vache3D(`${id}-boeuf-d`, 0.5, 3.6, { robe: '#a8794a' }),
      { id: `${id}-joug`, geometry: { type: 'box', width: 1.6, height: 0.12, depth: 0.14 }, color: '#6a4a2a', y: 1.3, z: 4.1 },
    ],
  };
}

/** Diligence (vers +z) attelée à deux chevaux. */
function diligence(id: string, o: Partial<Object3DInput> & { pas?: [number, number]; cocher?: Object3DInput } = {}): Object3DInput {
  const { pas, cocher, ...rest } = o;
  return {
    id, ...rest,
    children: [
      { id: `${id}-caisse`, geometry: { type: 'box', width: 1.7, height: 1.6, depth: 2.4 }, color: '#8a2a22', y: 1.9 },
      { id: `${id}-toit`, geometry: { type: 'box', width: 1.9, height: 0.14, depth: 2.6 }, color: '#3a2418', y: 2.77 },
      { id: `${id}-bagages`, geometry: { type: 'box', width: 1.3, height: 0.5, depth: 1.4 }, color: '#a8794a', y: 3.08, z: -0.3 },
      { id: `${id}-fenetre-g`, geometry: { type: 'box', width: 0.04, height: 0.6, depth: 0.9 }, color: '#2a2a33', x: -0.87, y: 2.1, outline: false, depthBias: -0.2 },
      { id: `${id}-fenetre-d`, geometry: { type: 'box', width: 0.04, height: 0.6, depth: 0.9 }, color: '#2a2a33', x: 0.87, y: 2.1, outline: false, depthBias: -0.2 },
      { id: `${id}-siege`, geometry: { type: 'box', width: 1.5, height: 0.25, depth: 0.7 }, color: '#3a2418', y: 2.0, z: 1.55 },
      ...[[-0.95, 0.85], [0.95, 0.85], [-0.95, -0.85], [0.95, -0.85]].map(([x, z], k) => roue(`${id}-roue-${k}`, x!, 0.75, z!, 0.75, '#d9a632')),
      { id: `${id}-timon`, geometry: { type: 'box', width: 0.12, height: 0.12, depth: 2.6 }, color: '#3a2418', y: 1.1, z: 2.9 },
      cheval(`${id}-cheval-g`, { x: -0.55, z: 4.2, robe: '#6a4a32', ...(pas ? { pas } : {}) }),
      cheval(`${id}-cheval-d`, { x: 0.55, z: 4.2, robe: '#8a5a3a', ...(pas ? { pas } : {}) }),
      ...(cocher ? [cocher] : []),
    ],
  };
}

/** Maison de village (façade vers +z). */
function maison(id: string, o: Partial<Object3DInput> & { mur?: string; toit?: string } = {}): Object3DInput {
  const { mur = '#efe8d8', toit = '#8a3a2a', ...rest } = o;
  return {
    id, shadow: true, ...rest,
    children: [
      { id: `${id}-murs`, geometry: { type: 'box', width: 6, height: 3.6, depth: 5 }, color: mur, y: 1.8 },
      { id: `${id}-toit`, geometry: { type: 'prism', points: [-3.3, 0, 3.3, 0, 0, 2.2], depth: 5.6 }, color: toit, y: 3.6 },
      { id: `${id}-porte`, geometry: { type: 'box', width: 1, height: 1.9, depth: 0.06 }, color: '#5a3a22', y: 0.95, z: 2.52, depthBias: -0.3, outline: false },
      ...[-1.9, 1.9].map((x, k): Object3DInput => ({ id: `${id}-fenetre-${k}`, geometry: { type: 'box', width: 0.9, height: 0.9, depth: 0.06 }, color: '#9fd8ff', x, y: 2.1, z: 2.52, depthBias: -0.3, outline: false })),
      { id: `${id}-cheminee`, geometry: { type: 'box', width: 0.6, height: 1.6, depth: 0.6 }, color: '#8a4a3a', x: 1.8, y: 5, z: -1 },
    ],
  };
}

/** Rocher de la tranchée. */
const roc = (id: string, x: number, z: number, r: number, seed: number): Object3DInput => ({ id, geometry: { type: 'rock', radius: r, detail: 1, roughness: 0.3, seed }, color: seed % 2 ? '#9a948a' : '#8a8478', x, y: r * 0.55, z });

/** Voie ferrée en construction le long de x (traverses + rails) et tranchée de rochers. */
function chantier(seed = 3): Object3DInput[] {
  const out: Object3DInput[] = [
    sol3D('sol', seed, { size: 180, height: 0.3, color: '#a8b86a' }),
    { id: 'ballast', geometry: { type: 'box', width: 60, height: 0.15, depth: 3.4 }, color: '#b8ab92', x: -10, y: 0.08, z: 0, ground: true, depthBias: -15 },
  ];
  for (let k = 0; k < 26; k++) out.push({ id: `traverse-${k}`, geometry: { type: 'box', width: 0.35, height: 0.14, depth: 2.6 }, color: '#6a4a2a', x: -38 + k * 1.4, y: 0.2, z: 0, outline: false });
  for (const s of [-1, 1]) out.push({ id: `rail-${s}`, geometry: { type: 'box', width: 36, height: 0.12, depth: 0.12 }, color: '#8a8f96', x: -20.5, y: 0.33, z: s * 0.72 });
  // La tranchée : rochers des deux côtés, plus hauts vers l'est (+x).
  for (let k = 0; k < 12; k++) {
    const x = -14 + k * 3.2, r = 1.2 + (k % 3) * 0.5 + k * 0.08;
    out.push(roc(`roc-n-${k}`, x, -4.2 - (k % 2) * 0.6, r, k + 1), roc(`roc-s-${k}`, x + 1.4, 4.6 + (k % 2) * 0.6, r * 0.8, k + 20));
  }
  out.push({ id: 'front-taille', geometry: { type: 'rock', radius: 3.4, detail: 1, roughness: 0.15, seed: 7 }, color: '#9a948a', x: 6, y: 1.6, z: -0.5, scaleY: 0.6 });
  // Collines et arbres d'automne du Vermont.
  for (let k = 0; k < 8; k++) {
    const a = -1.4 + k * 0.4;
    out.push(colline3D(`colline-${k}`, +(Math.sin(a) * 55).toFixed(1), +(-Math.cos(a) * 55).toFixed(1), 16 + (k % 3) * 4, 7 + (k % 4) * 3, { teinte: k % 2 ? '#7a9a4a' : '#8aa85a', sommet: 0.3 }));
  }
  const automne = ['#e07a2a', '#d94a2a', '#e8b42a', '#9aa83a'];
  for (let k = 0; k < 16; k++) {
    const x = -30 + k * 4.3 + (k % 3), z = k % 2 ? -11 - (k % 5) : 11 + (k % 4);
    out.push(arbreRond3D(`arbre-${k}`, x, z, 4 + (k % 3), { teinte: automne[k % 4] }));
  }
  return out;
}

/** Trou de mine + tonnelet de poudre. */
const trouMine = (x: number, z: number): Object3DInput[] => [
  { id: 'trou', geometry: { type: 'cylinder', radiusTop: 0.12, radiusBottom: 0.12, height: 0.05, segments: 10 }, color: '#1a1a20', x, y: 3.6, z, outline: false, depthBias: -0.2 },
  { id: 'tonnelet', x: x - 1.2, y: 3.55, z: z + 0.6, children: [
    { id: 'tonnelet-bois', geometry: { type: 'cylinder', radiusTop: 0.28, radiusBottom: 0.28, height: 0.55, segments: 10 }, color: '#8a5a2a', y: 0.27 },
    { id: 'tonnelet-cercle', geometry: { type: 'cylinder', radiusTop: 0.3, radiusBottom: 0.3, height: 0.06, segments: 10 }, color: '#3a3a3a', y: 0.27 },
  ] },
];

const ciel = (id: string, stops: [string, number][]): LayerInput => ({ type: 'path', id, shape: { type: 'rect', x: 0, y: 0, width: W, height: H }, fill: gradient(180, ...stops) });
const AUTOMNE: [string, number][] = [['#4f8fd6', 0], ['#a8d0ef', 0.45], ['#ffe2b8', 1]];

/* ───────────── Scènes ───────────── */

/** Gage sur le front de taille, à genoux au-dessus du trou (origine : roche, y = 3,6). */
function gageAuTravail(id: string, o: { tTir?: number; chute?: boolean } = {}): Object3DInput[] {
  const tTir = o.tTir ?? 99;
  return [
    personnage3D(id, {
      x: 5.2, y: 3.45, z: 0.4, rotateY: 70, look: GAGE,
      bras: {
        g: { keyframes: Array.from({ length: 8 }, (_, j) => kf3(Math.max(0, tTir - 3.6) + j * 0.45, { rotateX: j % 2 ? -60 : -95, easing: 'ease-in-out' })) },
        d: { keyframes: Array.from({ length: 8 }, (_, j) => kf3(Math.max(0, tTir - 3.6) + j * 0.45, { rotateX: j % 2 ? -60 : -95, easing: 'ease-in-out' })) },
      },
      keyframes: o.chute ? [kf3(tTir, { rotateX: 0, y: 3.45, x: 5.2 }), kf3(tTir + 0.5, { rotateX: -80, y: 3.65, x: 4.6, easing: 'ease-out' })] : [],
    }),
  ];
}

function sceneAccroche(): SceneInput {
  const s = 'accroche';
  const tBarre = at(s, 'barre');
  const tTraverse = at(s, 'traverse');
  const tReleve = at(s, 'relève');
  const fin = dureeScene(s);
  cue(s, tTraverse, 'hit');
  cue(s, tReleve, 'stamp');
  const objets: Object3DInput[] = [
    ...chantier(),
    ...trouMine(6, 0.5),
    // Gage à genoux, renversé par le tir, puis qui se redresse.
    personnage3D('gage', {
      x: 5.3, y: 3.45, z: 0.4, rotateY: 70, look: GAGE,
      keyframes: [kf3(tTraverse, { rotateX: 0, y: 3.45, x: 5.3 }), kf3(tTraverse + 0.4, { rotateX: -85, y: 3.7, x: 4.5, easing: 'ease-out' }), kf3(tReleve - 0.5, { rotateX: -85, y: 3.7, x: 4.5 }), kf3(tReleve, { rotateX: 0, y: 3.45, x: 4.8, easing: 'back(1.6)' })],
    }),
    barre('barre-vol', { x: 6, y: 3.9, z: 0.5, keyframes: [kf3(tTraverse - 0.01, { y: 3.9, scale: 0 }), kf3(tTraverse, { scale: 1 }), kf3(tTraverse + 0.6, { y: 30, rotate: 25, easing: 'ease-out' }), kf3(tTraverse + 0.61, { scale: 0 })] }),
    brume3D('poudre', { x: 6, y: 4, z: 0.5, teinte: '#e8e4dc', keyframes: [kf3(tTraverse - 0.01, { scale: 0, opacity: 0.85 }), kf3(tTraverse + 0.3, { scale: 1.6, easing: 'ease-out' }), kf3(tTraverse + 1.8, { scale: 2.6, y: 6, opacity: 0, easing: 'ease-in' })] }),
    ...OUVRIERS.map((look, k) => personnage3D(`ouvrier-${k}`, { x: -1 - k * 1.6, z: 2 + (k % 2), rotateY: 80, look, bras: { d: { keyframes: [kf3(tReleve - 0.2, { rotateX: 0 }), kf3(tReleve + 0.2, { rotateX: -150, easing: 'back(2)' })] } } })),
  ];
  const LARGE: Plan = { targetX: 3, targetY: 2.5, targetZ: 0, orbit: 30, tilt: 10, distance: 26 };
  const GAGE_P: Plan = { targetX: 4.8, targetY: 4.4, targetZ: 0.4, orbit: 20, tilt: 6, distance: 8 };
  return sceneFor(s, [
    ciel('ciel', AUTOMNE),
    monde3D('chantier', objets, LARGE, [
      kf(0, { ...LARGE, distance: 30 }),
      kf(Math.max(0.5, tBarre - 0.3), { ...LARGE, easing: 'ease-out' }),
      kf(tTraverse - 0.2, { ...GAGE_P, distance: 10, easing: 'ease-in-out' }),
      ...[0, 1, -0.8, 0.6, -0.35, 0].map((v, i) => kf(tTraverse + i * 0.06, { ...GAGE_P, distance: 10, orbit: 20 + v * 2.5, easing: 'linear' })),
      kf(tReleve - 0.3, { ...GAGE_P, easing: 'ease-in-out' }),
      kf(fin, { ...GAGE_P, distance: 7.4 }),
    ], { fog: { color: '#ffe2b8', near: 40, far: 150 } }),
    flash('tir', tTraverse, 0.85, '#fff3c8'),
    {
      type: 'group', id: 'titres',
      keyframes: [kf(Math.max(0.6, tBarre - 0.4), { opacity: 1, y: 0 }), kf(Math.max(1, tBarre), { opacity: 0, y: -60, easing: 'ease-in' })],
      layers: [titreToon('annee', '1848', 560, 210, 0.1), titreToon('lieu', 'VERMONT', 710, 80, 0.6, { color: PT.white })],
    },
    cartouche('barre-c', 'UNE BARRE DE FER DE 1,10 M', CX, 520, tBarre, tReleve - 0.1, { size: 52 }),
    stampAt('releve-s', 'Il se relève', tReleve, CX, 500, '#2a9d5c', { size: 104, rotate: -7 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneChantier(): SceneInput {
  const s = 'chantier';
  const tGage = at(s, 'gage');
  const tChef = at(s, 'chef');
  const tTravail = at(s, 'travail');
  const tPoudre = at(s, 'poudre');
  const fin = dureeScene(s);
  cue(s, tPoudre, 'hit');
  const BX = -22, BZ = -9; // tir de mine au loin
  const objets: Object3DInput[] = [
    ...chantier(5),
    personnage3D('gage', {
      x: -6, z: 0.8, rotateY: -80, look: GAGE,
      bras: { d: { keyframes: [kf3(tChef - 0.3, { rotateX: 0 }), kf3(tChef, { rotateX: -100, rotate: -30, easing: 'back(2)' }), kf3(tTravail, { rotateX: -100 }), kf3(tTravail + 0.3, { rotateX: 0, rotate: 0 })] } },
    }),
    ...OUVRIERS.map((look, k) => personnage3D(`ouvrier-${k}`, {
      x: -2.5 + k * 1.5, z: [-1.4, 0.9, -1.0][k]!, rotateY: [200, 150, 230][k]!, look,
      bras: { d: { keyframes: Array.from({ length: 10 }, (_, j) => kf3(j * 0.4 + k * 0.13, { rotateX: j % 2 ? -150 : -30, easing: 'ease-in-out' })) } },
    })),
    ...OUVRIERS.map((_, k): Object3DInput => ({ id: `pioche-${k}`, geometry: { type: 'box', width: 0.08, height: 1.1, depth: 0.08 }, color: '#6a4a2a', x: -2.2 + k * 1.5, y: 0.6, z: [-1.8, 1.3, -1.4][k]!, rotate: 30 })),
    // Le tir de mine au loin, sur « poudre ».
    ...[0, 1, 2].map((j) => brume3D(`tir-${j}`, { x: BX + j * 1.2, y: 1.5, z: BZ, teinte: j === 1 ? '#ffd166' : '#e8e4dc', keyframes: [kf3(tPoudre - 0.01, { scale: 0, opacity: 0.9 }), kf3(tPoudre + 0.3 + j * 0.1, { scale: 2.6 + j, easing: 'ease-out' }), kf3(tPoudre + 2.2, { scale: 3.6 + j, y: 4, opacity: 0, easing: 'ease-in' })] })),
    ...Array.from({ length: 7 }, (_, j): Object3DInput => ({
      id: `eclat-${j}`, geometry: { type: 'rock', radius: 0.35, detail: 0, roughness: 0.3, seed: j + 3 }, color: '#8a8478', x: BX, y: 1, z: BZ,
      keyframes: [kf3(tPoudre - 0.01, { scale: 0 }), kf3(tPoudre, { scale: 1 }), kf3(tPoudre + 0.7, { x: BX + (j - 3) * 2.2, y: 7 + (j % 3) * 2, z: BZ + (j % 2 ? 2 : -2), rotate: 200, easing: 'ease-out' }), kf3(tPoudre + 1.5, { x: BX + (j - 3) * 3.2, y: 0.3, z: BZ + (j % 2 ? 3 : -3), rotate: 360, easing: 'ease-in' })],
    })),
  ];
  const PORTRAIT: Plan = { targetX: -6.4, targetY: 1.5, targetZ: 0.8, orbit: -80, tilt: 6, distance: 7.5 };
  const TIR: Plan = { targetX: -12, targetY: 3, targetZ: -3, orbit: 15, tilt: 6, distance: 30 };
  return sceneFor(s, [
    ciel('ciel', AUTOMNE),
    monde3D('chantier', objets, PORTRAIT, [
      kf(0, { ...PORTRAIT, distance: 11, orbit: -70 }),
      kf(Math.max(0.4, tGage), { ...PORTRAIT, easing: 'ease-out' }),
      kf(tTravail - 0.2, { ...PORTRAIT, distance: 7, easing: 'linear' }),
      kf(tPoudre - 0.4, { ...TIR, easing: 'ease-in-out' }),
      ...[0, 1, -0.8, 0.6, -0.35, 0].map((v, i) => kf(tPoudre + 0.05 + i * 0.06, { ...TIR, orbit: 15 + v * 2, easing: 'linear' })),
      kf(fin, { ...TIR, distance: 28 }),
    ], { fog: { color: '#ffe2b8', near: 40, far: 150 } }),
    cartouche('nom', 'PHINEAS GAGE · 25 ANS', CX, 470, Math.max(0.2, tGage), tTravail - 0.1, { size: 56 }),
    cartouche('role', 'CONTREMAÎTRE · CHEMIN DE FER', CX, 580, tChef, tTravail - 0.1, { size: 40, color: '#ffffff' }),
    cartouche('mine', 'TIR DE MINE', CX, 520, tPoudre - 0.2, fin, { size: 60 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/** Schéma 2D : crâne de profil (face à gauche) et trajectoire de la barre. */
function schema(id: string, t0: number, tSortie: number, t1: number): LayerInput {
  const cx = CX + 20, cy = 900;
  const entree = { x: cx - 120, y: cy + 150 }, sortie = { x: cx - 40, y: cy - 190 };
  const dx = sortie.x - entree.x, dy = sortie.y - entree.y, L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  // La barre : bande épaisse le long de la trajectoire, qui glisse de bas en haut.
  const demi = 15, long = 820;
  const bout = { x: sortie.x + ux * 170, y: sortie.y + uy * 170 };
  const base = { x: bout.x - ux * long, y: bout.y - uy * long };
  const nx = -uy * demi, ny = ux * demi;
  const pointe = { x: bout.x + ux * 40, y: bout.y + uy * 40 };
  const decal = 900;
  return {
    type: 'group', id,
    keyframes: [kf(t0, { opacity: 0 }), kf(t0 + 0.25, { opacity: 1, easing: 'ease-out' }), kf(t1 - 0.25, { opacity: 1 }), kf(t1, { opacity: 0, easing: 'ease-in' })],
    layers: [
      { type: 'path', id: `${id}-voile`, shape: { type: 'rect', x: 0, y: 0, width: W, height: H }, fill: 'rgba(24,18,48,0.72)' },
      { type: 'path', id: `${id}-carte`, shape: { type: 'rect', x: 120, y: 560, width: W - 240, height: 740, radius: 40 }, fill: '#fff6dc', stroke: PT.ink, strokeWidth: 8 },
      { type: 'path', id: `${id}-crane`, shape: { type: 'ellipse', cx: cx + 20, cy: cy - 30, rx: 200, ry: 180 }, fill: '#f1ead8', stroke: PT.ink, strokeWidth: 8 },
      {
        type: 'path', id: `${id}-face`,
        shape: { type: 'polygon', points: [[cx - 160, cy - 60], [cx - 192, cy + 10], [cx - 222, cy + 80], [cx - 186, cy + 110], [cx - 192, cy + 160], [cx - 160, cy + 235], [cx + 20, cy + 215], [cx + 80, cy + 120], [cx + 160, cy + 60]] },
        fill: '#f1ead8', stroke: PT.ink, strokeWidth: 8,
      },
      { type: 'path', id: `${id}-orbite`, shape: { type: 'circle', cx: cx - 118, cy: cy + 22, r: 36 }, fill: '#3a3040' },
      { type: 'path', id: `${id}-nez`, shape: { type: 'polygon', points: [[cx - 186, cy + 70], [cx - 160, cy + 110], [cx - 186, cy + 110]] }, fill: '#3a3040' },
      { type: 'path', id: `${id}-oreille`, shape: { type: 'circle', cx: cx + 40, cy: cy + 80, r: 16 }, fill: '#3a3040' },
      ...[0, 1, 2, 3].map((k): LayerInput => ({ type: 'path', id: `${id}-dent-${k}`, shape: { type: 'rect', x: cx - 182 + k * 24, y: cy + 150, width: 18, height: 26, radius: 4 }, fill: '#ffffff', stroke: PT.ink, strokeWidth: 4 })),
      {
        type: 'group', id: `${id}-barre`,
        keyframes: [kf(t0 + 0.2, { x: -ux * decal, y: -uy * decal }), kf(tSortie, { x: 0, y: 0, easing: 'ease-out' })],
        layers: [{
          type: 'path', id: `${id}-fer`,
          shape: { type: 'polygon', points: [[base.x + nx * 1.4, base.y + ny * 1.4], [bout.x + nx, bout.y + ny], [pointe.x, pointe.y], [bout.x - nx, bout.y - ny], [base.x - nx * 1.4, base.y - ny * 1.4]] },
          fill: '#5a6068', stroke: PT.ink, strokeWidth: 6,
        }],
      },
      { type: 'text', id: `${id}-legende`, content: '1,10 M · 6 KG', font: FT.title, size: 46, weight: 400, color: PT.ink, anchor: { x: CX + 190, y: 1190 } },
      { type: 'text', id: `${id}-legende-2`, content: 'Ø 3 CM', font: FT.title, size: 46, weight: 400, color: PT.ink, anchor: { x: CX + 190, y: 1250 } },
    ],
  };
}

function sceneAccident(): SceneInput {
  const s = 'accident';
  const tTasse = at(s, 'tasse');
  const tEtincelle = at(s, 'étincelle');
  const tJaillit = at(s, 'jaillit');
  const tSommet = at(s, 'sommet');
  const fin = dureeScene(s);
  cue(s, tEtincelle, 'hit');
  cue(s, tSommet, 'stamp');
  const objets: Object3DInput[] = [
    ...chantier(),
    ...trouMine(6, 0.5),
    ...gageAuTravail('gage', { tTir: tEtincelle + 0.4, chute: true }),
    barre('barre', {
      x: 5.95, y: 4.05, z: 0.5, rotate: 8,
      keyframes: [
        ...Array.from({ length: 7 }, (_, j) => kf3(Math.max(0, tTasse - 0.4) + j * 0.45, { y: j % 2 ? 4.05 : 4.35, easing: 'ease-in-out' })),
        kf3(tEtincelle + 0.4, { y: 4.05, rotate: 8 }), kf3(tEtincelle + 0.9, { y: 30, rotate: 30, easing: 'ease-out' }),
      ],
    }),
    { id: 'etincelle', geometry: { type: 'sphere', radius: 0.18, detail: 0 }, color: '#fff3a0', emissive: true, outline: false, x: 6, y: 3.7, z: 0.5, keyframes: [kf3(tEtincelle - 0.01, { scale: 0 }), kf3(tEtincelle + 0.05, { scale: 1.6 }), kf3(tEtincelle + 0.2, { scale: 0.6 }), kf3(tEtincelle + 0.3, { scale: 1.4 }), kf3(tEtincelle + 0.45, { scale: 0 })] },
    brume3D('detonation', { x: 6, y: 4, z: 0.5, teinte: '#e8e4dc', keyframes: [kf3(tEtincelle + 0.39, { scale: 0, opacity: 0.85 }), kf3(tEtincelle + 0.7, { scale: 1.8, easing: 'ease-out' }), kf3(tEtincelle + 2.4, { scale: 2.8, y: 6.5, opacity: 0, easing: 'ease-in' })] }),
  ];
  const MAINS: Plan = { targetX: 5.6, targetY: 4.2, targetZ: 0.5, orbit: 25, tilt: 12, distance: 6 };
  return sceneFor(s, [
    ciel('ciel', AUTOMNE),
    monde3D('front', objets, MAINS, [
      kf(0, { ...MAINS, distance: 8, orbit: 40 }),
      kf(tEtincelle - 0.3, { ...MAINS, distance: 4.8, easing: 'ease-in-out' }),
      kf(tEtincelle + 0.4, { ...MAINS, distance: 7, tilt: 20, easing: 'ease-out' }),
      kf(fin, { ...MAINS, distance: 7.4, tilt: 20 }),
    ], { fog: { color: '#ffe2b8', near: 40, far: 150 } }),
    flash('detonation-f', tEtincelle + 0.4, 0.9, '#fff3c8'),
    cartouche('date', '13 SEPTEMBRE 1848 · 16 H 30', CX, 470, Math.max(0.2, tTasse - 0.4), tJaillit - 0.2, { size: 46 }),
    schema('schema', tJaillit - 0.1, tSommet, fin),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneDebout(): SceneInput {
  const s = 'debout';
  const tLoin = at(s, 'loin');
  const tParle = at(s, 'parle');
  const tAssis = at(s, 'assis');
  const tMedecin = at(s, 'médecin');
  const fin = dureeScene(s);
  cue(s, Math.max(0.3, tLoin - 0.6), 'hit');
  const BARRE = { x: -12, z: 0 };
  const tChute = Math.max(0.3, tLoin - 0.6);
  const ROUTE0 = 12, ROUTE1 = 26;
  const objets: Object3DInput[] = [
    ...chantier(),
    barre('barre-chute', { x: BARRE.x, y: 0.6, z: BARRE.z, rotateX: 28, keyframes: [kf3(tChute - 0.5, { y: 14, rotateX: 70 }), kf3(tChute, { y: 0.6, rotateX: 28, easing: 'ease-in' })] }),
    brume3D('poussiere', { x: BARRE.x, y: 0.2, z: BARRE.z, teinte: '#d9cdb0', keyframes: [kf3(tChute - 0.01, { scale: 0, opacity: 0.8 }), kf3(tChute + 0.3, { scale: 0.9, easing: 'ease-out' }), kf3(tChute + 1.2, { scale: 1.3, opacity: 0, easing: 'ease-in' })] }),
    // Gage assis par terre qui parle, entouré des ouvriers.
    personnage3D('gage-sol', {
      x: -3, z: 0.5, rotateY: -70, assis: true, look: GAGE_BLESSE,
      tete: { keyframes: Array.from({ length: 8 }, (_, j) => kf3(tParle + j * 0.25, { rotateX: j % 2 ? -8 : 4, easing: 'ease-in-out' })) },
      bras: { d: { keyframes: [kf3(tParle - 0.2, { rotateX: -20 }), kf3(tParle + 0.2, { rotateX: -80, easing: 'back(2)' }), kf3(tAssis - 0.2, { rotateX: -80 }), kf3(tAssis, { rotateX: -20 })] } },
      keyframes: [kf3(tAssis - 0.21, { opacity: 1 }), kf3(tAssis - 0.2, { opacity: 0 })],
    }),
    ...OUVRIERS.map((look, k) => personnage3D(`ouvrier-${k}`, { x: [-2, -1.2, -0.5][k]!, z: [-1.6, 2.0, -0.2][k]!, rotateY: [-25, -130, -74][k]!, look })),
    // La charrette à bœufs, de la tranchée au village.
    {
      id: 'convoi', x: ROUTE0, z: 22, rotateY: 90,
      keyframes: [kf3(tAssis - 0.2, { x: ROUTE0 }), kf3(fin, { x: ROUTE1, easing: 'linear' })],
      children: [
        charrette('charrette'),
        personnage3D('gage-charrette', { y: 1.3, z: -0.3, rotateY: 0, assis: true, look: GAGE_BLESSE }),
      ],
    },
    maison('docteur', { x: ROUTE1 + 6, z: 18, rotateY: -90 }),
    personnage3D('williams', { x: ROUTE1 + 3, z: 20.5, rotateY: -90, look: HARLOW, bras: { d: { keyframes: [kf3(tMedecin - 0.3, { rotateX: 0 }), kf3(tMedecin, { rotateX: -70, rotate: 20, easing: 'back(2)' })] } } }),
  ];
  const BARRE_P: Plan = { targetX: BARRE.x, targetY: 0.8, targetZ: BARRE.z, orbit: -90, tilt: 8, distance: 7 };
  const GAGE_P: Plan = { targetX: -3, targetY: 1.2, targetZ: 0.5, orbit: -80, tilt: 8, distance: 7 };
  const C0: Plan = { targetX: ROUTE0, targetY: 1.6, targetZ: 22, orbit: 20, tilt: 10, distance: 16 };
  return sceneFor(s, [
    ciel('ciel', AUTOMNE),
    monde3D('chantier', objets, BARRE_P, [
      kf(0, BARRE_P),
      kf(tParle - 0.4, { ...BARRE_P, distance: 6, easing: 'linear' }),
      kf(tParle + 0.2, { ...GAGE_P, easing: 'ease-in-out' }),
      kf(tAssis - 0.08, { ...GAGE_P, distance: 6.4, easing: 'linear' }),
      kf(tAssis + 0.02, { ...C0, easing: 'linear' }),
      kf(fin, { ...C0, targetX: ROUTE1 + 1, orbit: 30, distance: 15, easing: 'ease-in-out' }),
    ], { fog: { color: '#ffe2b8', near: 40, far: 150 } }),
    cartouche('metres', '25 MÈTRES PLUS LOIN', CX, 470, Math.max(0.2, tLoin - 0.5), tParle - 0.1, { size: 56 }),
    bulle('parle-b', '« ÇA VA, ÇA VA… »', CX, 520, tParle, tAssis - 0.1, { size: 56, width: 640 }),
    bulle('docteur-b', '« DOCTEUR, VOUS AVEZ DU TRAVAIL ! »', CX, 520, tMedecin - 0.2, fin, { size: 44, width: 980 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/** Chambre (lit, chevet, bougie) ; Gage assis dans son lit. */
function chambre(tFievre: number): Object3DInput[] {
  return [
    { id: 'plancher', geometry: { type: 'box', width: 12, height: 0.1, depth: 10 }, color: '#a8794a', y: -0.05, ground: true },
    { id: 'mur-fond', geometry: { type: 'box', width: 12, height: 5, depth: 0.2 }, color: '#d9c9a8', y: 2.5, z: -3 },
    { id: 'mur-cote', geometry: { type: 'box', width: 0.2, height: 5, depth: 10 }, color: '#cdbd9a', x: -4.5, y: 2.5, z: 2 },
    { id: 'fenetre', geometry: { type: 'box', width: 1.6, height: 1.4, depth: 0.06 }, color: '#9fd8ff', x: 2.2, y: 2.8, z: -2.88, outline: false, depthBias: -0.2 },
    { id: 'lit', geometry: { type: 'box', width: 2.2, height: 0.6, depth: 3.2 }, color: '#7a4a2a', y: 0.3, z: -0.8 },
    { id: 'matelas', geometry: { type: 'box', width: 2.1, height: 0.3, depth: 3.1 }, color: '#f4f1e8', y: 0.75, z: -0.8 },
    { id: 'drap', geometry: { type: 'box', width: 2.16, height: 0.35, depth: 1.9 }, color: '#8fb0d0', y: 0.9, z: 0.05 },
    { id: 'oreiller', geometry: { type: 'box', width: 1.2, height: 0.3, depth: 0.6 }, color: '#ffffff', y: 1.05, z: -2.0 },
    { id: 'tete-lit', geometry: { type: 'box', width: 2.2, height: 1.6, depth: 0.15 }, color: '#6a3e22', y: 0.8, z: -2.4 },
    { id: 'chevet', geometry: { type: 'box', width: 0.8, height: 0.8, depth: 0.8 }, color: '#6a3e22', x: 1.7, y: 0.4, z: -1.8 },
    { id: 'bougie', geometry: { type: 'cylinder', radiusTop: 0.06, radiusBottom: 0.06, height: 0.3, segments: 8 }, color: '#f4f1e8', x: 1.7, y: 0.95, z: -1.8 },
    { id: 'flamme', geometry: { type: 'sphere', radius: 0.07, detail: 0 }, color: '#ffd166', emissive: true, outline: false, x: 1.7, y: 1.16, z: -1.8, scaleY: 1.6 },
    personnage3D('gage-lit', {
      y: 0.55, z: -1.3, rotateY: 0, assis: true, look: GAGE_BLESSE, surTete: bandage('gage-lit'),
      tete: { keyframes: [kf3(tFievre - 0.2, { rotate: 0 }), kf3(tFievre + 0.3, { rotate: 12, rotateX: 10, easing: 'ease-in-out' }), kf3(tFievre + 2.2, { rotate: 12 }), kf3(tFievre + 2.6, { rotate: 0, rotateX: 0, easing: 'ease-in-out' })] },
    }),
    { id: 'gage-jambes', geometry: { type: 'box', width: 1.0, height: 0.25, depth: 1.2 }, color: '#8fb0d0', y: 1.0, z: 0.1 },
    personnage3D('harlow', { x: -1.8, z: 0.4, rotateY: 50, look: { ...HARLOW, coiffe: 'cheveux', cheveux: '#5a4a3a' }, bras: { d: { rotateX: -60, rotate: 20 } } }),
  ];
}

function sceneSurvie(): SceneInput {
  const s = 'survie';
  const tOeil = at(s, 'œil');
  const tInfection = at(s, 'infection');
  const tSurvit = at(s, 'survit');
  const fin = dureeScene(s);
  cue(s, tSurvit, 'stamp');
  const LIT: Plan = { targetX: 0, targetY: 1.6, targetZ: -1, orbit: 18, tilt: 10, distance: 6.5 };
  return sceneFor(s, [
    ciel('ciel', [['#3a3040', 0], ['#5a4a50', 1]]),
    monde3D('chambre', chambre(tInfection), LIT, [
      kf(0, { ...LIT, distance: 8, orbit: 30 }),
      kf(tOeil + 0.2, { ...LIT, targetY: 2.0, targetZ: -1.2, distance: 3.6, orbit: 10, easing: 'ease-in-out' }),
      kf(tInfection - 0.2, { ...LIT, targetY: 2.0, targetZ: -1.2, distance: 3.8, orbit: 10, easing: 'linear' }),
      kf(tSurvit - 0.3, { ...LIT, easing: 'ease-in-out' }),
      kf(fin, { ...LIT, distance: 6 }),
    ], { fog: false }),
    cartouche('oeil-c', 'ŒIL GAUCHE PERDU', CX, 470, tOeil, tInfection - 0.1, { size: 56 }),
    cartouche('infection-c', 'INFECTION · FIÈVRE · COMA', CX, 470, tInfection, tSurvit - 0.1, { size: 50, color: '#ffd1d1' }),
    stampAt('survit-s', 'Il survit', tSurvit, CX, 520, '#2a9d5c', { size: 110, rotate: -7 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneChange(): SceneInput {
  const s = 'change';
  const tNote = at(s, 'note');
  const tAmis = at(s, 'amis');
  const tGrossier = at(s, 'grossier');
  const tInstable = at(s, 'instable');
  const tImpatient = at(s, 'impatient');
  const fin = dureeScene(s);
  cue(s, tGrossier, 'hit');
  const colere = (t0: number) => Array.from({ length: 10 }, (_, j) => kf3(t0 + j * 0.22, { rotateX: j % 2 ? -170 : -120, easing: 'ease-in-out' }));
  const objets: Object3DInput[] = [
    sol3D('sol', 8, { size: 160, height: 0.2, color: '#a8b86a' }),
    { id: 'rue', geometry: { type: 'box', width: 60, height: 0.05, depth: 6 }, color: '#c9b48a', y: 0.03, z: 1, ground: true, depthBias: -15, outline: false },
    maison('maison-1', { x: -8, z: -6, mur: '#efe8d8' }),
    maison('maison-2', { x: 0, z: -6.5, mur: '#d9e4ef', toit: '#4a5a6a' }),
    maison('maison-3', { x: 8, z: -6, mur: '#f2dcc4' }),
    ...[-14, 14].map((x, k) => arbreRond3D(`arbre-${k}`, x, -3, 5, { teinte: k ? '#e07a2a' : '#d94a2a' })),
    personnage3D('gage', {
      x: 0, z: 1, rotateY: 30, look: GAGE_BLESSE, surTete: [bandage('gage')[2]!],
      bras: { g: { keyframes: colere(tGrossier - 0.1) }, d: { keyframes: colere(tGrossier) } },
      keyframes: Array.from({ length: 8 }, (_, j) => kf3(tGrossier + j * 0.3, { rotateY: 30 + (j % 2 ? 12 : -12), easing: 'ease-in-out' })),
    }),
    ...AMIS.map((look, k) => personnage3D(`ami-${k}`, {
      x: 1.6 + k * 1.2, z: 2.4 - k * 0.6, rotateY: -130, look,
      keyframes: [kf3(tGrossier - 0.05, { x: 1.6 + k * 1.2, z: 2.4 - k * 0.6 }), kf3(tGrossier + 0.5, { x: 2.6 + k * 1.4, z: 3.2 - k * 0.6, easing: 'ease-out' })],
      bras: { g: { keyframes: [kf3(tGrossier, { rotateX: 0 }), kf3(tGrossier + 0.3, { rotateX: -90, rotate: -30, easing: 'back(2)' })] } },
    })),
    personnage3D('harlow', { x: -3, z: 2, rotateY: 50, look: HARLOW, bras: { d: { rotateX: -70 }, g: { rotateX: -70 } } }),
    { id: 'carnet', geometry: { type: 'box', width: 0.4, height: 0.5, depth: 0.05 }, color: '#fff6dc', x: -2.55, y: 1.35, z: 2.45, rotateY: 50 },
  ];
  const RUE: Plan = { targetX: 0.2, targetY: 1.4, targetZ: 1.4, orbit: 15, tilt: 8, distance: 10 };
  return sceneFor(s, [
    ciel('ciel', AUTOMNE),
    monde3D('village', objets, RUE, [
      kf(0, { ...RUE, targetX: -2.6, orbit: 40, distance: 6 }),
      kf(tAmis, { ...RUE, targetX: -1.5, distance: 8, easing: 'ease-in-out' }),
      kf(tGrossier - 0.2, { ...RUE, easing: 'ease-in-out' }),
      kf(fin, { ...RUE, distance: 9 }),
    ], { fog: { color: '#ffe2b8', near: 40, far: 150 } }),
    cartouche('harlow-c', 'DR JOHN HARLOW', CX, 470, Math.max(0.2, tNote - 0.4), tAmis - 0.1, { size: 56 }),
    cartouche('citation', '« GAGE N’EST PLUS GAGE »', CX, 470, tAmis, fin, { size: 56, color: '#ffffff' }),
    bulle('jurons', '#@%& !!', 300, 640, tGrossier, fin, { size: 70, width: 360 }),
    cartouche('adj-1', 'GROSSIER', 760, 560, tGrossier + 0.1, fin, { size: 52, color: '#ffd1d1' }),
    cartouche('adj-2', 'INSTABLE', 760, 670, tInstable, fin, { size: 52, color: '#ffd1d1' }),
    cartouche('adj-3', 'IMPATIENT', 760, 780, tImpatient, fin, { size: 52, color: '#ffd1d1' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/** Crâne de Gage (vitrine) : boîte crânienne percée au sommet. Échelle 1 = taille réelle. */
function crane(id: string, o: Partial<Object3DInput> = {}): Object3DInput {
  const os = '#efe6cf', creux = '#3a3040';
  return {
    id, ...o,
    children: [
      { id: `${id}-boite`, geometry: { type: 'sphere', radius: 0.11, detail: 2 }, color: os, y: 0.12, scaleZ: 1.2, scaleY: 0.95 },
      { id: `${id}-face`, geometry: { type: 'box', width: 0.13, height: 0.1, depth: 0.08 }, color: os, y: 0.06, z: 0.08 },
      { id: `${id}-machoire`, geometry: { type: 'box', width: 0.11, height: 0.045, depth: 0.08 }, color: os, y: 0.005, z: 0.075 },
      ...[-1, 1].map((s): Object3DInput => ({ id: `${id}-orbite-${s}`, geometry: { type: 'sphere', radius: 0.024, detail: 0 }, color: creux, x: s * 0.035, y: 0.085, z: 0.122, outline: false, depthBias: -0.05 })),
      { id: `${id}-nez`, geometry: { type: 'box', width: 0.02, height: 0.025, depth: 0.01 }, color: creux, y: 0.05, z: 0.122, outline: false, depthBias: -0.05 },
      { id: `${id}-trou`, geometry: { type: 'cylinder', radiusTop: 0.025, radiusBottom: 0.025, height: 0.01, segments: 8 }, color: creux, y: 0.224, z: 0.03, outline: false, depthBias: -0.05 },
    ],
  };
}

/** La vitrine du musée Warren : crâne + barre sur un socle. */
function vitrine(): Object3DInput[] {
  return [
    { id: 'sol-musee', geometry: { type: 'box', width: 14, height: 0.1, depth: 10 }, color: '#6a4a3a', y: -0.05, ground: true },
    { id: 'mur-musee', geometry: { type: 'box', width: 14, height: 6, depth: 0.2 }, color: '#2f3a4a', y: 3, z: -3 },
    { id: 'socle', geometry: { type: 'box', width: 1.8, height: 1, depth: 0.9 }, color: '#5a3a22', y: 0.5 },
    { id: 'plateau', geometry: { type: 'box', width: 1.9, height: 0.06, depth: 1 }, color: '#e8e0cc', y: 1.03 },
    crane('crane', { x: -0.35, y: 1.06, rotateY: 20, scale: 1.6 }),
    barre('barre-musee', { x: 0.35, y: 1.12, z: 0.05, rotate: 90, rotateY: -15, scale: 0.9 }),
    { id: 'etiquette', geometry: { type: 'box', width: 0.5, height: 0.22, depth: 0.03 }, color: '#fff6dc', y: 0.75, z: 0.47, outline: false, depthBias: -0.2 },
    { id: 'verre', geometry: { type: 'box', width: 1.9, height: 1, depth: 1 }, color: '#bfe6ff', opacity: 0.18, y: 1.56, outline: false },
    { id: 'spot', geometry: { type: 'sphere', radius: 0.12, detail: 0 }, color: '#fff3c8', emissive: true, outline: false, y: 3.4, z: -2.8 },
  ];
}

function sceneChili(): SceneInput {
  const s = 'chili';
  const tChili = at(s, 'chili');
  const tMeurt = at(s, 'meurt');
  const tCrane = at(s, 'crâne');
  const tHarvard = at(s, 'harvard');
  const fin = dureeScene(s);
  cue(s, tMeurt, 'tick-stop');
  cue(s, tHarvard, 'stamp');
  const tCut = tCrane - 0.3;
  const ROUTE = 40;
  const andes: Object3DInput[] = [
    sol3D('sol', 14, { size: 200, height: 0.4, color: '#c9a86a' }),
    { id: 'piste', geometry: { type: 'box', width: 4, height: 0.05, depth: 120 }, color: '#d9c08a', y: 0.03, ground: true, depthBias: -15, outline: false },
    ...Array.from({ length: 7 }, (_, k): Object3DInput[] => {
      const x = -60 + k * 20, z = -70 - (k % 2) * 12, h = 26 + (k % 3) * 8, r = 20 + (k % 2) * 6;
      return [
        colline3D(`andes-${k}`, x, z, r, h, { teinte: k % 2 ? '#8a7a6a' : '#7a6a5a', sommet: 0.12 }),
        { id: `neige-${k}`, geometry: { type: 'cone', radius: r * 0.38, height: h * 0.32, segments: 8 }, color: '#f7f4ea', x, y: h * 0.86, z },
      ];
    }).flat(),
    ...[[-8, -6], [9, -14], [-10, 12], [8, 18]].map(([x, z], k): Object3DInput => ({ id: `cactus-${k}`, geometry: { type: 'cylinder', radiusTop: 0.3, radiusBottom: 0.35, height: 2.4, segments: 8 }, color: '#5a8a4a', x: x!, y: 1.2, z: z! })),
    {
      id: 'convoi', z: -20,
      keyframes: [kf3(0, { z: -20 }), kf3(tCut, { z: -20 + ROUTE * (tCut / fin), easing: 'linear' })],
      children: [diligence('diligence', {
        pas: [0, tCut],
        cocher: personnage3D('gage-cocher', { y: 1.57, z: 1.55, assis: true, look: { ...GAGE, haut: '#a8794a' }, surTete: [bandage('gage-cocher')[2]!], bras: { d: { rotateX: -60 }, g: { rotateX: -60 } } }),
      })],
    },
  ];
  const DILIGENCE: Plan = { targetX: 0, targetY: 2.2, targetZ: -14, orbit: 45, tilt: 8, distance: 16 };
  const VITRINE: Plan = { targetX: 0, targetY: 1.25, targetZ: 0, orbit: 18, tilt: 12, distance: 3.6 };
  const route = (t: number) => -20 + ROUTE * (t / fin);
  return sceneFor(s, [
    ciel('ciel', [['#3f8fe0', 0], ['#a8d4f2', 0.5], ['#ffe7c2', 1]]),
    {
      type: 'group', id: 'chili-monde', keyframes: [kf(tCut, { opacity: 1 }), kf(tCut + 0.35, { opacity: 0, easing: 'ease-in' })],
      layers: [monde3D('andes', andes, DILIGENCE, [
        kf(0, { ...DILIGENCE, targetZ: route(0) + 4, distance: 22 }),
        kf(tMeurt - 0.3, { ...DILIGENCE, targetZ: route(tMeurt) + 4, orbit: 30, distance: 15, easing: 'linear' }),
        kf(tCut, { ...DILIGENCE, targetZ: route(tCut) + 4, orbit: 25, distance: 17, easing: 'linear' }),
      ], { fog: { color: '#ffe7c2', near: 50, far: 170 } })],
    },
    {
      type: 'group', id: 'musee', keyframes: [kf(tCut, { opacity: 0 }), kf(tCut + 0.35, { opacity: 1, easing: 'ease-out' })],
      layers: [
        ciel('musee-fond', [['#1a2030', 0], ['#2f3a4a', 1]]),
        monde3D('vitrine', vitrine(), VITRINE, [kf(tCut, { ...VITRINE, orbit: 35, distance: 4.2 }), kf(fin, { ...VITRINE, easing: 'ease-out' })], { fog: false }),
      ],
    },
    cartouche('chili-c', 'CHILI · COCHER DE DILIGENCE', CX, 470, Math.max(0.2, tChili - 0.2), tMeurt - 0.1, { size: 50 }),
    cartouche('mort-c', 'SAN FRANCISCO · 1860 · ÉPILEPSIE', CX, 470, tMeurt, tCut, { size: 44, color: '#ffffff' }),
    cartouche('musee-c', 'MUSÉE WARREN · HARVARD', CX, 470, tHarvard - 0.1, fin, { size: 56 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneVerdict(): SceneInput {
  const s = 'verdict';
  const dur = A.total - seg(s).start;
  const ORBITE: Plan = { targetX: 0, targetY: 1.3, targetZ: 0, orbit: -30, tilt: 14, distance: 5 };
  return verdictToon(A, s, [
    { label: 'Survivre à la barre', stamp: 'PROUVÉ', word: 'prouvé' },
    { label: 'Une autre personnalité', stamp: 'DÉBATTU', word: 'débattu' },
    { label: 'Un monstre violent', stamp: 'LÉGENDE', word: 'légende' },
  ], [ciel('verdict-fond', [['#1a2030', 0], ['#2f3a4a', 1]]), monde3D('verdict-vitrine', vitrine(), ORBITE, [kf(0, ORBITE), kf(dur, { ...ORBITE, orbit: 40, easing: 'linear' })], { fog: false })]);
}

/* ───────────── Storyboard ───────────── */

export function build() {
  CUES.length = 0;
  const scenes = [sceneAccroche(), sceneChantier(), sceneAccident(), sceneDebout(), sceneSurvie(), sceneChange(), sceneChili(), sceneVerdict()];
  const storyboard = episode('L’Énigme Vraie — 19 · Phineas Gage', scenes, [...header('DOSSIER N°19 · PHINEAS GAGE', A.total), ...A.captions()], { fonts: [FT.title], grain: 0.03 });
  return { storyboard, narration: NARRATION, cues: A.sortedCues(), total: A.total };
}

export const fiche = () => `# 19 — Phineas Gage, l'homme à la barre dans le crâne (dessin animé 3D)

- **Titre (couverture)** : Une barre de fer lui traverse le crâne… il se relève
- **Durée** : ${A.total} s (> 60 s : éligible Creator Rewards)
- **Verdict** : survivre à une barre dans le crâne → PROUVÉ · un changement de personnalité → DÉBATTU · devenu un monstre violent → LÉGENDE
- **Production** : moteur de motion design, calque 3D « dessin animé » (scene3d) + voix ElevenLabs + musique originale
- **Sensibilité** : aucune image sanglante ; la blessure est montrée sur un schéma de crâne stylisé.

## Script (voix)

${NARRATION.map((s) => `**[${s.start.toFixed(1)}–${s.end.toFixed(1)} s]** ${s.text.replace(/\*/g, '')}`).join('\n\n')}

## Description

\`\`\`
1848 : une barre de fer de 6 kg lui traverse le crâne… et il se relève pour parler. Le cas le plus célèbre des neurosciences : Phineas Gage. 🔎 Sources en commentaire épinglé.
#histoirevraie #phineasgage #cerveau #neurosciences #histoire #insolite #enigme #apprendresurtiktok #faitsreels
\`\`\`

## Commentaire à épingler

\`\`\`
📚 Sources : J. M. Harlow, « Passage of an iron rod through the head » (1848) et « Recovery from the passage of an iron bar through the head » (1868) ; M. Macmillan, An Odd Kind of Fame: Stories of Phineas Gage (MIT Press, 2000) ; Warren Anatomical Museum (Harvard). Tu y crois ? 👇
\`\`\`

## Points vérifiés

- 13 septembre 1848, près de Cavendish (Vermont) : Phineas Gage, 25 ans, contremaître sur le chantier du Rutland & Burlington Railroad, prépare un tir de mine.
- La barre à bourrer (1,10 m, 6 kg, 3,2 cm de diamètre, effilée) fait jaillir une étincelle ; la poudre explose, la barre entre sous la pommette gauche, passe derrière l'œil et ressort au sommet du crâne ; elle retombe à environ 25 m.
- Gage parle dans les minutes qui suivent, est conduit assis dans une charrette à bœufs jusqu'à son hôtel ; il accueille le Dr Edward Williams d'un « Voilà du travail pour vous » (« Here is business enough for you »).
- Soigné par le Dr John Harlow : infection, fièvre, coma, puis guérison ; il perd la vue de l'œil gauche.
- Harlow (1868) : pour ses amis, « Gage n'était plus Gage » (grossier, instable, impatient) → la nature et la durée du changement sont discutées (M. Macmillan : récupération sociale importante) : DÉBATTU.
- 1852–1859 : cocher de diligence au Chili (Valparaíso–Santiago), emploi exigeant ; il meurt en 1860 à San Francisco après des crises d'épilepsie.
- Crâne et barre exposés au Warren Anatomical Museum (Harvard Medical School).
- Le portrait d'un Gage devenu brute violente, ivrogne ou vagabond vient de manuels postérieurs, sans source d'époque → LÉGENDE.

## Miniature

Image extraite à l'apparition du schéma (barre traversant le crâne stylisé) : \`miniature.jpg\`.
`;
