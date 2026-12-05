/**
 * L'Énigme Vraie — Dossier n°15 : la colonie perdue de Roanoke (≈ 63 s), en « dessin animé 3D ».
 *
 * Verdict : la colonie disparue → PROUVÉ ; partis chez les Croatoans → DÉBATTU ;
 * une disparition surnaturelle → LÉGENDE.
 *
 * Décor : l'île de Roanoke (pins, plage), les maisons anglaises de 1587, le fort
 * à palissade retrouvé vide en 1590, le navire de John White, l'île de Croatoan.
 */
import type { LayerInput, Object3DInput, SceneInput } from '../../../src/types/storyboard.ts';
import { CX, H, W, X, atelier, episode, gradient, header, kf, stampAt, type AudioCueType, type Segment } from '../charte.ts';
import {
  FT, HABILLAGE_TOON, PT, brume3D, bulle, cartouche, case3D, cielNuit, flash, foret3D, kf3, marche, mer3D, monde3D, nocturne,
  personnage3D, titreToon, verdictToon, type Look, type Plan,
} from '../toon.ts';

export const ID = '15_roanoke';

/* ───────────── Narration ───────────── */
export const NARRATION: Segment[] = [
  { id: 'accroche', start: 0, end: 6.2, text: '1590. Un Anglais revient dans sa colonie d’Amérique. Cent quinze colons ont disparu… dont sa *petite-fille*.' },
  { id: 'installation', start: 6.2, end: 14.4, text: 'Trois ans plus tôt, des familles anglaises s’installent sur l’île de Roanoke. Leur gouverneur, John White, y voit naître sa petite-fille, *Virginia*.' },
  { id: 'depart', start: 14.4, end: 21.6, text: 'Les vivres manquent. White repart chercher de l’aide en Angleterre… mais la guerre avec l’Espagne le bloque *trois ans*.' },
  { id: 'retour', start: 21.6, end: 29.2, text: 'Il débarque enfin, sonne la trompette, chante des airs anglais… aucune réponse. Les maisons ont été *démontées*.' },
  { id: 'indice', start: 29.2, end: 36, text: 'Sur un poteau, un seul mot gravé : *Croatoan*. Le nom d’une île voisine… et d’un peuple ami.' },
  { id: 'croix', start: 36, end: 43.6, text: 'Le code convenu : graver la destination… et une croix en cas de danger. Ici, *aucune croix*.' },
  { id: 'fouilles', start: 43.6, end: 52.4, text: 'Une tempête l’empêche d’y aller. Il ne reverra jamais sa famille. Des fouilles ont depuis trouvé des objets anglais *chez les Croatoans*.' },
  { id: 'verdict', start: 52.4, end: 61.8, text: 'La colonie disparue : *prouvé*. Partis chez les Croatoans : *débattu*. Une disparition surnaturelle : *légende*. Et toi, tu crois qu’ils sont où ?' },
];

const A = atelier(NARRATION, 63.2, { habillage: HABILLAGE_TOON });
export const applyVoice = A.applyVoice;
const { seg, at, sceneFor } = A;
const CUES = A.cues;
const cue = (id: string, tLocal: number, type: AudioCueType) => CUES.push({ t: +(seg(id).start + tLocal).toFixed(3), type });
const dureeScene = (id: string) => seg(id).end - seg(id).start + X;

/* ───────────── Personnages ───────────── */

const WHITE: Look = { peau: '#f2c8a6', haut: '#3b4f7a', bas: '#2a2f45', coiffe: 'chapeau', coiffeCouleur: '#2a2230', barbe: '#e4ded2' };
const COLONS: Look[] = [
  { haut: '#8a5a3c', bas: '#4a4a5a', coiffe: 'chapeau', coiffeCouleur: '#3a2a20', barbe: '#7a5236' },
  { haut: '#5d7a4a', bas: '#5a4a3a', coiffe: 'bonnet', coiffeCouleur: '#c0392b', barbe: false },
  { haut: '#a8743c', bas: '#3a3a4a', coiffe: 'feutre', coiffeCouleur: '#5b3a29', barbe: '#4a3020' },
  { peau: '#f6d0b0', haut: '#7a3b5a', bas: '#7a3b5a', robe: true, coiffe: 'bonnet', coiffeCouleur: '#fffaf0', barbe: false },
  { haut: '#3f6a8a', bas: '#3f6a8a', robe: true, coiffe: 'bonnet', coiffeCouleur: '#f4eedc', barbe: false },
  { haut: '#c9a04a', bas: '#6a5040', coiffe: 'cheveux', cheveux: '#c08a3a', barbe: false, taille: 0.62 },
];
const MERE: Look = { peau: '#f6d0b0', haut: '#4f7a5a', bas: '#4f7a5a', robe: true, coiffe: 'bonnet', coiffeCouleur: '#fffaf0', barbe: false };
const MARIN: Look = { haut: '#d9d2bd', bas: '#3a4a6a', coiffe: 'bonnet', coiffeCouleur: '#2a3a5a', barbe: '#6a4a2a' };
const CROATOAN: Look = { peau: '#b97850', haut: '#a8683a', bas: '#8a5230', coiffe: 'cheveux', cheveux: '#1a1410', barbe: false };
const ARCHEO: Look = { peau: '#e8b48c', haut: '#c9b98a', bas: '#6a6a50', coiffe: 'feutre', coiffeCouleur: '#d9c9a0', barbe: false };

/* ───────────── Décor ───────────── */

const MER = '#3d9bd1';
const R_PAL = 7;
/** Poteau de droite de l'entrée du fort (porte vers +z) : celui du mot gravé. */
const A_PORTE = 0.3;
const POTEAU = { x: +(R_PAL * Math.sin(A_PORTE)).toFixed(3), z: +(R_PAL * Math.cos(A_PORTE)).toFixed(3), deg: +((A_PORTE * 180) / Math.PI).toFixed(1) };
/** Centre de l'écorce pelée (face extérieure du poteau), visée en gros plan. */
const ECORCE = { x: +(POTEAU.x + Math.sin(A_PORTE) * 0.5).toFixed(3), y: 1.7, z: +(POTEAU.z + Math.cos(A_PORTE) * 0.5).toFixed(3) };

const AUBE: [string, number][] = [['#6f7fc4', 0], ['#e9a6b5', 0.32], ['#ffd9b0', 0.5], ['#ffe9c8', 1]];
const JOUR: [string, number][] = [[PT.skyTop, 0], [PT.skyMid, 0.42], [PT.horizon, 1]];
const ciel = (id: string, stops: [string, number][]): LayerInput => ({ type: 'path', id, shape: { type: 'rect', x: 0, y: 0, width: W, height: H }, fill: gradient(180, ...stops) });
const BRUME_AUBE = { color: '#ffe9c8', near: 24, far: 110 };

/** Maison anglaise (torchis blanc, colombages, chaume) ; origine au sol, porte vers +z. */
function maison3D(id: string, x: number, z: number, rotY: number, o: { etat: 'debout' | 'chantier' | 'pile'; t0?: number }): Object3DInput {
  if (o.etat === 'pile') {
    // Démontée : un tas de planches et de poutres.
    const planches: Object3DInput[] = Array.from({ length: 6 }, (_, k) => ({
      id: `${id}-planche-${k}`, geometry: { type: 'box', width: 2.4 - (k % 3) * 0.3, height: 0.12, depth: 0.32 }, color: k % 2 ? '#a8774a' : '#8f6a45',
      y: 0.06 + Math.floor(k / 2) * 0.13, z: (k % 2) * 0.36 - 0.18, rotateY: (k * 23) % 30 - 15,
    }));
    return { id, x, z, rotateY: rotY, children: [...planches, { id: `${id}-poutre`, geometry: { type: 'box', width: 0.2, height: 0.2, depth: 2.6 }, color: '#6b4a2e', x: 1.1, y: 0.1, rotateY: 20 }] };
  }
  const t0 = o.t0 ?? 0;
  const montee = o.etat === 'chantier' ? { keyframes: [kf3(t0 - 0.01, { opacity: 0, scaleY: 0.05 }), kf3(t0, { opacity: 1 }), kf3(t0 + 0.7, { scaleY: 1, easing: 'back(1.6)' })] } : {};
  const poutre = (k: number, px: number): Object3DInput => ({ id: `${id}-colombage-${k}`, geometry: { type: 'box', width: 0.13, height: 1.6, depth: 0.05 }, color: '#5a3a24', x: px, y: 0.8, z: 1.02, depthBias: -0.3, outline: false });
  return {
    id, x, z, rotateY: rotY, shadow: true, ...montee,
    children: [
      { id: `${id}-murs`, geometry: { type: 'box', width: 2.6, height: 1.6, depth: 2 }, color: '#efe3c4', y: 0.8 },
      poutre(0, -1.24), poutre(1, -0.3), poutre(2, 1.24),
      { id: `${id}-sabliere`, geometry: { type: 'box', width: 2.6, height: 0.12, depth: 0.05 }, color: '#5a3a24', y: 1.55, z: 1.02, depthBias: -0.3, outline: false },
      { id: `${id}-porte`, geometry: { type: 'box', width: 0.6, height: 1.1, depth: 0.06 }, color: '#6b4226', x: 0.4, y: 0.55, z: 1.02, depthBias: -0.35 },
      { id: `${id}-volet`, geometry: { type: 'box', width: 0.5, height: 0.42, depth: 0.06 }, color: '#7a5034', x: -0.78, y: 1.0, z: 1.02, depthBias: -0.35 },
      { id: `${id}-toit`, geometry: { type: 'prism', points: [-1.6, 0, 1.6, 0, 0, 1.35], depth: 2.4 }, color: '#d1a955', y: 1.6 },
      { id: `${id}-cheminee`, geometry: { type: 'box', width: 0.4, height: 1.1, depth: 0.4 }, color: '#a0522d', x: 0.95, y: 2.3, z: -0.5 },
    ],
  };
}

/** Palissade circulaire (pieux), ouverte vers +z ; le poteau de droite porte l'écorce pelée. */
function palissade(o: { mot?: boolean } = {}): Object3DInput[] {
  const out: Object3DInput[] = [];
  const n = 84;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < A_PORTE + 0.06) continue;
    const h = 2.6 + (k % 3) * 0.18;
    out.push({ id: `pieu-${k}`, geometry: { type: 'cylinder', radiusTop: 0.13, radiusBottom: 0.24, height: h, segments: 5 }, color: k % 2 ? '#9b6b43' : '#87603c', x: +(R_PAL * Math.sin(a)).toFixed(2), y: h / 2, z: +(R_PAL * Math.cos(a)).toFixed(2) });
  }
  for (const s of [-1, 1]) {
    const a = s * A_PORTE;
    const ch: Object3DInput[] = [{ id: `porte-${s}-fut`, geometry: { type: 'cylinder', radiusTop: 0.42, radiusBottom: 0.48, height: 3.3, segments: 8 }, color: '#8a5d38', y: 1.65 }];
    if (s > 0 && o.mot !== false) ch.push({ id: 'ecorce', geometry: { type: 'box', width: 0.62, height: 1.25, depth: 0.08 }, color: '#f0d3a0', y: ECORCE.y, z: 0.47, depthBias: -0.4, outline: false });
    out.push({ id: `porte-${s}`, x: +(R_PAL * Math.sin(a)).toFixed(3), z: +(R_PAL * Math.cos(a)).toFixed(3), rotateY: +((a * 180) / Math.PI).toFixed(1), shadow: true, children: ch });
  }
  return out;
}

/** Emplacements des maisons (dans l'enceinte). */
const MAISONS: [number, number, number][] = [[-3.6, -1.2, 60], [3.6, -1.2, -60], [-1.9, -4.5, 20], [2.1, -4.5, -20], [-4.4, 3.2, 130]];

/** L'île de Roanoke : mer, plage, herbe, pins (hors des axes de caméra). */
function ile(o: { maisons?: 'debout' | 'chantier' | 'pile' | 'aucune'; tChantier?: number; palissade?: boolean; degage?: [number, number, number][]; seed?: number } = {}): Object3DInput[] {
  const deg = o.degage ?? [];
  const libre = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    return r < R_PAL + 2 || r > 15.2 || (Math.abs(x) < 4.5 && z > 0) || deg.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr);
  };
  const maisons = o.maisons ?? 'aucune';
  return [
    mer3D('mer', { y: -0.6, teinte: MER }),
    { id: 'plage', geometry: { type: 'cylinder', radiusTop: 19, radiusBottom: 20.5, height: 0.5, segments: 30 }, color: '#f1d9a0', y: -0.35, ground: true, depthBias: 30 },
    { id: 'herbe', geometry: { type: 'cylinder', radiusTop: 16.5, radiusBottom: 17, height: 0.3, segments: 30 }, color: PT.grass, y: -0.15, ground: true },
    ...foret3D('pin', o.seed ?? 3, 64, { x0: -16, x1: 16, z0: -16, z1: 16 }, { hMin: 2.8, hMax: 4.4, exclure: libre }),
    ...(o.palissade ? palissade() : []),
    ...(maisons === 'aucune' ? [] : MAISONS.map(([x, z, r], k) => maison3D(`maison-${k}`, x, z, r, { etat: maisons, t0: (o.tChantier ?? 0) + k * 0.35 }))),
  ];
}

/** Navire de 1587 (coque ventrue, château arrière, trois mâts) ; origine à la ligne de flottaison, proue vers +z. */
function navire3D(id: string, o: Partial<Object3DInput> & { espagnol?: boolean; voiles?: boolean; roulis?: { t0: number; t1: number; amp: number } } = {}): Object3DInput {
  const { espagnol, voiles = true, roulis, ...rest } = o;
  const coque = espagnol ? '#6b3a2a' : '#7a4a2a';
  const toile = '#fff3d6', croix = '#d62828';
  const hisse = voiles ? 1 : 0.18;
  const voile = (k: string, w: number, h: number, y: number, z: number): Object3DInput[] => [
    { id: `${id}-voile-${k}`, geometry: { type: 'box', width: w, height: h * hisse, depth: 0.07 }, color: toile, y: y + (h * (1 - hisse)) / 2, z },
    ...(voiles
      ? (espagnol ? [45, -45] : [0, 90]).flatMap((rot, j): Object3DInput[] => [-1, 1].map((side) => ({
          id: `${id}-croix-${k}-${j}-${side}`, geometry: { type: 'box', width: 0.26, height: espagnol ? Math.min(w, h) * 1.2 : j ? w * 0.98 : h * 0.98, depth: 0.02 }, color: croix,
          y, z: z + side * 0.05, rotate: rot, depthBias: -0.3, outline: false,
        })))
      : []),
  ];
  const roll = roulis
    ? Array.from({ length: Math.max(2, Math.round((roulis.t1 - roulis.t0) / 0.9)) + 1 }, (_, k) => kf3(roulis.t0 + k * 0.9, { rotate: (k % 2 ? 1 : -1) * roulis.amp, rotateX: (k % 2 ? -0.4 : 0.4) * roulis.amp, easing: 'ease-in-out' }))
    : [];
  return {
    id, shadow: false, ...rest,
    children: [{
      id: `${id}-corps`, keyframes: roll,
      children: [
        { id: `${id}-coque`, geometry: { type: 'cylinder', radiusTop: 1.3, radiusBottom: 0.8, height: 1.4, segments: 8 }, color: coque, y: 0.7, scaleZ: 3.2 },
        { id: `${id}-liseré`, geometry: { type: 'cylinder', radiusTop: 1.33, radiusBottom: 1.31, height: 0.18, segments: 8 }, color: espagnol ? '#e0b040' : '#e8c24a', y: 1.2, scaleZ: 3.2, outline: false, depthBias: -0.05 },
        { id: `${id}-chateau`, geometry: { type: 'box', width: 2.0, height: 1.2, depth: 1.8 }, color: coque, y: 1.95, z: -2.9 },
        { id: `${id}-gaillard`, geometry: { type: 'box', width: 1.7, height: 0.7, depth: 1.3 }, color: coque, y: 1.7, z: 2.7 },
        { id: `${id}-beaupre`, geometry: { type: 'cylinder', radiusTop: 0.05, radiusBottom: 0.08, height: 2.8, segments: 5 }, color: '#5a3a24', y: 2.2, z: 4.9, rotateX: 60 },
        { id: `${id}-mat-avant`, geometry: { type: 'cylinder', radiusTop: 0.06, radiusBottom: 0.1, height: 5.4, segments: 5 }, color: '#5a3a24', y: 4.0, z: 1.7 },
        { id: `${id}-grand-mat`, geometry: { type: 'cylinder', radiusTop: 0.07, radiusBottom: 0.12, height: 6.6, segments: 5 }, color: '#5a3a24', y: 4.6, z: 0 },
        { id: `${id}-artimon`, geometry: { type: 'cylinder', radiusTop: 0.05, radiusBottom: 0.09, height: 4.4, segments: 5 }, color: '#5a3a24', y: 4.4, z: -2.6 },
        ...voile('grande', 2.8, 2.1, 4.0, 0.18),
        ...voile('hune', 2.0, 1.3, 6.2, 0.15),
        ...voile('avant', 2.3, 1.8, 3.8, 1.88),
        { id: `${id}-pavillon`, geometry: { type: 'box', width: 0.04, height: 0.5, depth: 0.9 }, color: espagnol ? '#e0b040' : '#ffffff', y: 7.7, z: -0.5, outline: false },
      ],
    }],
  };
}

/** Chaloupe ; origine à la flottaison, proue vers +z. */
const chaloupe = (id: string, o: Partial<Object3DInput> = {}): Object3DInput => ({
  id, ...o,
  children: [
    { id: `${id}-coque`, geometry: { type: 'cylinder', radiusTop: 0.62, radiusBottom: 0.42, height: 0.5, segments: 8 }, color: '#8a5a34', y: 0.25, scaleZ: 2.4 },
    { id: `${id}-banc`, geometry: { type: 'box', width: 1.1, height: 0.08, depth: 0.3 }, color: '#6b4226', y: 0.46 },
  ],
});

/** Groupe « personne + accessoire » : l'accessoire suit le personnage (trajet, orientation). */
const avec = (id: string, perso: Object3DInput, accessoires: Object3DInput[], o: Partial<Object3DInput> = {}): Object3DInput => ({ id, ...o, children: [{ ...perso, x: 0, z: 0, rotateY: 0 }, ...accessoires] });

/** Bébé emmailloté (dans les bras, devant la poitrine). */
const bebe = (id: string): Object3DInput[] => [
  { id: `${id}-lange`, geometry: { type: 'sphere', radius: 0.2, detail: 1 }, color: '#fffaf0', x: 0.05, y: 1.3, z: 0.42, scaleX: 1.5 },
  { id: `${id}-tete`, geometry: { type: 'sphere', radius: 0.15, detail: 1 }, color: '#f8d6bc', x: -0.3, y: 1.45, z: 0.5, depthBias: -0.4 },
];

/** Ciel et mer de tempête (nuit) : nuages bas, pluie 2D en boucle. */
function pluie(id: string, dur: number): LayerInput {
  const traits: string[] = [];
  for (let y = -240; y < H + 120; y += 120) for (let k = 0; k < 9; k++) {
    const x = ((k * 137 + (y / 120) * 53) % (W + 160)) - 80;
    traits.push(`M${x},${y} l-26,70`);
  }
  const n = Math.ceil(dur / 0.25);
  return {
    type: 'path', id, d: traits.join(' '), stroke: 'rgba(210,225,255,0.55)', strokeWidth: 4, fill: 'none',
    keyframes: Array.from({ length: n }, (_, k) => [kf(k * 0.25, { y: 0, x: 0 }), kf(k * 0.25 + 0.249, { y: 120, x: -44, easing: 'linear' })]).flat(),
  };
}

/* ───────────── Scènes ───────────── */

function sceneAccroche(): SceneInput {
  const s = 'accroche';
  const tColonie = at(s, 'colonie');
  const tCent = at(s, 'cent');
  const tDisparu = at(s, 'disparu');
  const tPetite = at(s, 'petite');
  const fin = dureeScene(s);
  cue(s, tDisparu, 'stamp');
  const marcheW = marche(0.3, tCent - 0.2, 0.42);
  const objets: Object3DInput[] = [
    ...ile({ maisons: 'pile', palissade: true }),
    navire3D('navire', { x: 10, y: -0.6, z: 32, rotateY: 70, voiles: false, roulis: { t0: 0, t1: fin, amp: 2 } }),
    chaloupe('chaloupe', { x: 2.4, y: -0.45, z: 19.2, rotateY: 12 }),
    personnage3D('white', { x: 0.5, z: 17, rotateY: 180, look: WHITE, keyframes: [kf3(0.3, { z: 17 }), kf3(tCent - 0.2, { z: 10.5, easing: 'linear' })], ...marcheW }),
  ];
  const HAUT: Plan = { targetX: 2, targetY: 0, targetZ: 8, orbit: -30, tilt: 34, distance: 46 };
  return sceneFor(s, [
    ciel('ciel', AUBE),
    monde3D('roanoke-1590', objets, HAUT, [
      kf(0, HAUT),
      kf(tColonie, { targetX: 0.5, targetY: 1.4, targetZ: 12, orbit: -14, tilt: 14, distance: 10, easing: 'ease-in-out' }),
      kf(tCent - 0.4, { targetZ: 10.5, distance: 9.5, easing: 'linear' }),
      kf(tCent + 0.6, { targetX: 0, targetY: 0.8, targetZ: -0.5, orbit: 8, tilt: 28, distance: 15, easing: 'ease-in-out' }),
      kf(fin, { orbit: 14, distance: 13.5 }),
    ], { fog: BRUME_AUBE }),
    {
      type: 'group', id: 'titres',
      keyframes: [kf(tCent - 0.4, { opacity: 1, y: 0 }), kf(tCent, { opacity: 0, y: -60, easing: 'ease-in' })],
      layers: [titreToon('annee', '1590', 560, 210, 0.1), titreToon('lieu', 'ÎLE DE ROANOKE', 710, 70, 0.6, { color: PT.white })],
    },
    cartouche('colons', '115 COLONS', CX, 540, tCent + 0.05, tPetite - 0.15, { size: 70 }),
    stampAt('disparus', 'Disparus', tDisparu, CX, 820, '#e63946', { size: 110, rotate: -8 }),
    bulle('appel', 'VIRGINIA ?!', CX, 540, tPetite - 0.1, fin, { size: 76, width: 560 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneInstallation(): SceneInput {
  const s = 'installation';
  const tJohn = at(s, 'john');
  const tVirginia = at(s, 'virginia');
  const fin = dureeScene(s);
  cue(s, tVirginia, 'hit');
  // Les colons portent des caisses de la plage au village ; les maisons sortent de terre.
  const caisse = (id: string): Object3DInput => ({ id, geometry: { type: 'box', width: 0.6, height: 0.45, depth: 0.45 }, color: '#b07a45', y: 1.25, z: 0.45 });
  const porteurs = COLONS.slice(0, 5).map((look, k) => {
    const x = [-5, -3.8, 3.6, 4.8, 6][k]!, z0 = 15 + (k % 2) * 1.2, z1 = 4.2 + (k % 3) * 0.6;
    const t0 = 0.1 + k * 0.25, t1 = t0 + 4.2;
    const porte = !look.robe;
    return avec(`porteur-${k}`, personnage3D(`colon-${k}`, { look, ...(porte ? { bras: { g: { rotateX: -75 }, d: { rotateX: -75 } }, jambes: marche(t0, t1, 0.45).jambes } : marche(t0, t1, 0.45)) }), porte ? [caisse(`caisse-${k}`)] : [], {
      x, z: z0, rotateY: 180, shadow: true, keyframes: [kf3(t0, { x, z: z0 }), kf3(t1, { z: z1, easing: 'linear' })],
    });
  });
  const enfant = personnage3D('enfant', { x: 3.4, z: 3.2, rotateY: -150, look: COLONS[5], bras: { d: { keyframes: [0, 1, 2, 3, 4, 5].map((k) => kf3(0.4 + k * 0.35, { rotateX: -150, rotate: k % 2 ? 20 : -20, easing: 'ease-in-out' })) } } });
  const white = personnage3D('white', { x: 0.2, z: 1.6, rotateY: 15, look: WHITE, tete: { keyframes: [kf3(tVirginia - 0.4, { rotateY: 0 }), kf3(tVirginia, { rotateY: 40, easing: 'ease-in-out' })] } });
  const mere = avec('eleanor', personnage3D('mere', { look: MERE, bras: { g: { rotateX: -62, rotate: -25 }, d: { rotateX: -62, rotate: 25 } } }), bebe('virginia'), { x: 1.5, z: 2.1, rotateY: -20, shadow: true });
  const objets: Object3DInput[] = [
    ...ile({ maisons: 'chantier', tChantier: 0.4, degage: [[7, 19, 3], [4.7, 14, 3], [3.5, 11.5, 2.5]] }),
    navire3D('navire', { x: 10, y: -0.6, z: 32, rotateY: 70, voiles: false, roulis: { t0: 0, t1: fin, amp: 1.5 } }),
    ...porteurs, enfant, white, mere,
  ];
  const VUE: Plan = { targetX: 0, targetY: 1, targetZ: 4, orbit: 25, tilt: 22, distance: 24 };
  return sceneFor(s, [
    ciel('ciel', JOUR),
    monde3D('roanoke-1587', objets, VUE, [
      kf(0, VUE),
      kf(tJohn - 0.5, { orbit: 15, distance: 20, easing: 'ease-in-out' }),
      kf(tJohn + 0.4, { targetX: 0.8, targetY: 1.4, targetZ: 1.9, orbit: 8, tilt: 9, distance: 7, easing: 'ease-in-out' }),
      kf(tVirginia - 0.2, { distance: 6.5, easing: 'linear' }),
      kf(tVirginia + 0.5, { targetX: 1.35, targetY: 1.3, targetZ: 2.3, orbit: -4, tilt: 6, distance: 3.6, easing: 'ease-in-out' }),
      kf(fin, { distance: 3.3 }),
    ]),
    cartouche('date', '1587 · ÎLE DE ROANOKE', CX, 540, 0.15, tJohn - 0.2, { size: 56 }),
    cartouche('white-nom', 'JOHN WHITE, GOUVERNEUR', CX, 540, tJohn + 0.2, tVirginia - 0.2, { size: 52 }),
    cartouche('virginia-nom', 'VIRGINIA DARE · 18 AOÛT 1587', CX, 540, tVirginia + 0.1, fin, { size: 46 }),
    cartouche('premier-bebe', '1er BÉBÉ ANGLAIS D’AMÉRIQUE', CX, 650, tVirginia + 0.5, fin, { size: 40, color: '#ffffff' }),
    bulle('ouin', 'OUIIIN !', 790, 760, tVirginia + 0.5, fin, { size: 56, width: 330 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneDepart(): SceneInput {
  const s = 'depart';
  const tAngleterre = at(s, 'angleterre');
  const tGuerre = at(s, 'guerre');
  const tTrois = at(s, 'trois');
  const fin = dureeScene(s);
  cue(s, tTrois, 'stamp');
  // Plan A : le navire s'éloigne, les colons saluent depuis la plage.
  const salue = (k: number) => ({ d: { keyframes: Array.from({ length: 8 }, (_, j) => kf3(0.3 + j * 0.32 + k * 0.07, { rotateX: -160, rotate: j % 2 ? 25 : -25, easing: 'ease-in-out' })) } });
  const plage: Object3DInput[] = COLONS.map((look, k) => personnage3D(`adieu-${k}`, { x: -1.6 + k * 1.0, z: 16.4 + (k % 2) * 0.5, rotateY: (k - 2.5) * 6, look, bras: salue(k) }));
  const A1: Object3DInput[] = [
    ...ile({ maisons: 'debout' }),
    navire3D('navire', { y: -0.6, x: 4, z: 30, rotateY: 15, roulis: { t0: 0, t1: tGuerre + 0.5, amp: 2 }, keyframes: [kf3(0, { x: 4, z: 30 }), kf3(tGuerre + 0.5, { x: 9, z: 50, easing: 'linear' })] }),
    ...plage,
  ];
  const PLAGE: Plan = { targetX: 2, targetY: 1.2, targetZ: 24, orbit: 186, tilt: 6, distance: 13 };
  // Plan B : bataille navale contre l'Armada espagnole (fumées, éclairs de canon).
  const tirs = (prefix: string, x: number, z: number, cote: number, t0: number): Object3DInput[] =>
    Array.from({ length: 4 }, (_, k): Object3DInput => {
      const t = t0 + k * 0.22;
      return brume3D(`${prefix}-fumee-${k}`, { x: x + cote * 1.8, y: 1.1, z: z - 2 + k * 1.3, teinte: '#f2efe8', opacity: 0.85, keyframes: [kf3(t, { scale: 0 }), kf3(t + 0.35, { scale: 1.1, easing: 'ease-out' }), kf3(t + 2.2, { scale: 1.8, y: 2.2, opacity: 0, easing: 'ease-in' })] });
    });
  const lueurs = (prefix: string, x: number, z: number, cote: number, t0: number): Object3DInput[] =>
    Array.from({ length: 4 }, (_, k): Object3DInput => {
      const t = t0 + k * 0.22;
      return { id: `${prefix}-feu-${k}`, geometry: { type: 'sphere', radius: 0.45, detail: 0 }, color: PT.fireOrange, emissive: true, outline: false, x: x + cote * 1.5, y: 0.9, z: z - 2 + k * 1.3, keyframes: [kf3(t - 0.01, { scale: 0 }), kf3(t, { scale: 1 }), kf3(t + 0.18, { scale: 0, easing: 'ease-in' })] };
    });
  const tb = 0; // temps local au calque « armada » (qui démarre à tGuerre)
  const finB = fin - tGuerre;
  const B: Object3DInput[] = [
    mer3D('mer-large', { teinte: '#3a86b8' }),
    navire3D('anglais', { x: -5, rotateY: 0, roulis: { t0: tb, t1: finB + 0.5, amp: 2.5 } }),
    navire3D('espagnol-1', { x: 5.5, z: -3, rotateY: 180, espagnol: true, roulis: { t0: tb + 0.3, t1: finB + 0.5, amp: 2.5 } }),
    navire3D('espagnol-2', { x: 9, z: 9, rotateY: 200, espagnol: true, roulis: { t0: tb + 0.5, t1: finB + 0.5, amp: 2 } }),
    ...lueurs('esp', 5.5, -3, -1, tb + 0.3), ...tirs('esp', 5.5, -3, -1, tb + 0.3),
    ...lueurs('ang', -5, 0, 1, tb + 1.2), ...tirs('ang', -5, 0, 1, tb + 1.2),
    ...lueurs('esp2', 9, 9, -1, tb + 2.1), ...tirs('esp2', 9, 9, -1, tb + 2.1),
  ];
  const BATAILLE: Plan = { targetX: 1.5, targetY: 2.5, targetZ: 2, orbit: 28, tilt: 14, distance: 38 };
  return sceneFor(s, [
    ciel('ciel', JOUR),
    { ...monde3D('adieux', A1, PLAGE, [kf(0, PLAGE), kf(tGuerre, { distance: 19, targetZ: 32, easing: 'ease-in-out' })]), end: tGuerre + 0.05 },
    { ...ciel('ciel-bataille', [['#7d8aa8', 0], ['#c9c3b8', 0.5], ['#e8dcc4', 1]]), start: tGuerre },
    { ...monde3D('armada', B, BATAILLE, [kf(0, BATAILLE), kf(finB + 0.3, { orbit: 44, distance: 34, easing: 'ease-in-out' })], { fog: { color: '#e8dcc4', near: 30, far: 120 } }), start: tGuerre },
    cartouche('vivres', 'PLUS DE VIVRES', CX, 540, 0.2, tAngleterre + 0.4, { size: 60 }),
    cartouche('armada-c', '1588 : L’INVINCIBLE ARMADA', CX, 540, tGuerre + 0.1, fin, { size: 52 }),
    stampAt('bloque', 'Bloqué 3 ans', tTrois, CX, 800, '#e63946', { size: 90, rotate: -7 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneRetour(): SceneInput {
  const s = 'retour';
  const tTrompette = at(s, 'trompette');
  const tChante = at(s, 'chante');
  const tAucune = at(s, 'aucune');
  const tMaisons = at(s, 'maisons');
  const tDemontees = at(s, 'démontées');
  const fin = dureeScene(s);
  cue(s, tDemontees, 'hit');
  const trompette: Object3DInput = {
    id: 'trompette', geometry: { type: 'cylinder', radiusTop: 0.17, radiusBottom: 0.04, height: 0.75, segments: 8 }, color: '#ffcf3f', x: 0.12, y: 1.72, z: 0.62, rotateX: 90,
    keyframes: [kf3(tTrompette - 0.35, { scale: 0 }), kf3(tTrompette - 0.1, { scale: 1, easing: 'back(2)' }), kf3(tChante - 0.15, { scale: 1 }), kf3(tChante + 0.1, { scale: 0, easing: 'ease-in' })],
  };
  const brasW = { d: { keyframes: [kf3(tTrompette - 0.4, { rotateX: 0, rotate: 0 }), kf3(tTrompette - 0.1, { rotateX: -85, rotate: 18, easing: 'ease-out' }), kf3(tChante - 0.1, { rotateX: -85, rotate: 18 }), kf3(tChante + 0.2, { rotateX: 0, rotate: 0, easing: 'ease-in-out' })] } };
  const chant = (k: number) => ({ keyframes: Array.from({ length: 6 }, (_, j) => kf3(tChante + j * 0.3 + k * 0.1, { rotate: j % 2 ? 8 : -8, easing: 'ease-in-out' })).concat([kf3(tAucune, { rotate: 0, easing: 'ease-out' })]) });
  const white = avec('white-groupe', personnage3D('white', { look: WHITE, bras: brasW, tete: chant(0) }), [trompette], { x: 0.8, z: 17.4, rotateY: 180, shadow: true });
  const marins = [0, 1].map((k) => personnage3D(`marin-${k}`, { x: 2.3 + k * 1.1, z: 18.4 + k * 0.4, rotateY: 190 + k * 10, look: { ...MARIN, haut: k ? '#c9b89a' : MARIN.haut }, tete: chant(k + 1) }));
  const objets: Object3DInput[] = [
    ...ile({ maisons: 'pile', palissade: true, degage: [[-5, 13.5, 3]] }),
    navire3D('navire', { x: 10, y: -0.6, z: 32, rotateY: 70, voiles: false, roulis: { t0: 0, t1: fin, amp: 2 } }),
    chaloupe('chaloupe', { x: 2.6, y: -0.45, z: 19.6, rotateY: 12 }),
    white, ...marins,
  ];
  const FACE: Plan = { targetX: 1.2, targetY: 1.6, targetZ: 17.8, orbit: 235, tilt: 8, distance: 7.5 };
  return sceneFor(s, [
    ciel('ciel', AUBE),
    monde3D('debarquement', objets, FACE, [
      kf(0, { ...FACE, distance: 9 }),
      kf(tTrompette, { distance: 6.5, easing: 'ease-in-out' }),
      kf(tAucune - 0.3, { orbit: 228, distance: 6, easing: 'ease-in-out' }),
      kf(tAucune + 0.6, { orbit: 205, distance: 9, targetZ: 16, easing: 'ease-in-out' }),
      kf(tMaisons - 0.3, { targetX: 0, targetY: 1.2, targetZ: 14, orbit: 180, tilt: 10, distance: 8, easing: 'ease-in-out' }),
      kf(tMaisons + 0.7, { targetX: 0, targetY: 0.5, targetZ: -1, orbit: 6, tilt: 36, distance: 16, easing: 'ease-in-out' }),
      kf(fin, { orbit: 12, distance: 14.5 }),
    ], { fog: BRUME_AUBE }),
    cartouche('aout', 'AOÛT 1590', CX, 540, 0.15, tTrompette - 0.2, { size: 64 }),
    bulle('tuut', 'TUUU-TUUUT !', CX, 540, tTrompette, tChante - 0.05, { size: 70, width: 600 }),
    bulle('chanson', '♪ LA LA LAAA ♪', CX, 540, tChante, tAucune - 0.1, { size: 64, width: 620 }),
    bulle('silence', '…', CX, 540, tAucune, tMaisons - 0.2, { size: 90, width: 260 }),
    cartouche('demontees', 'MAISONS DÉMONTÉES', CX, 540, tDemontees, fin, { size: 60 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/** Le mot gravé sur l'écorce (calque 2D posé sur le gros plan du poteau). */
const motGrave = (id: string, t0: number, o: { stagger?: number; t1?: number } = {}): LayerInput => ({
  type: 'text', id, content: 'CROATOAN', font: FT.title, size: 116, weight: 400, color: '#5a3418',
  shadow: { color: 'rgba(255,240,210,0.75)', blur: 0, x: 0, y: 4 }, anchor: { x: CX, y: 960 },
  ...(o.stagger ? { split: { mode: 'typewriter' as const, start: t0, stagger: o.stagger, cursor: false } } : { keyframes: [kf(t0, { opacity: 0 }), kf(t0 + 0.05, { opacity: 1 })] }),
  ...(o.t1 !== undefined ? { end: o.t1 } : {}),
});

/** Gros plan sur l'écorce pelée (cadre identique dans les scènes « indice » et « croix »). */
const GROS_PLAN: Plan = { targetX: ECORCE.x, targetY: ECORCE.y, targetZ: ECORCE.z, orbit: POTEAU.deg, tilt: 2, distance: 2.5 };

/** L'île de Croatoan : plage, cases, habitants. */
function croatoan(tSalut: number): Object3DInput[] {
  const out: Object3DInput[] = [
    mer3D('mer-c', { y: -0.6, teinte: MER }),
    { id: 'plage-c', geometry: { type: 'cylinder', radiusTop: 15, radiusBottom: 16.5, height: 0.5, segments: 26 }, color: '#f1d9a0', y: -0.35, ground: true, depthBias: 30 },
    { id: 'herbe-c', geometry: { type: 'cylinder', radiusTop: 11, radiusBottom: 11.5, height: 0.3, segments: 26 }, color: '#86c766', y: -0.15, ground: true },
    ...foret3D('pin-c', 41, 26, { x0: -11, x1: 11, z0: -11, z1: 6 }, { hMin: 2.6, hMax: 4, exclure: (x, z) => Math.hypot(x, z) > 10.5 || Math.hypot(x, z - 1) < 6.5 }),
    ...[[-3.4, -1.5], [0, -3], [3.4, -1.5]].map(([x, z], k) => case3D(`case-c-${k}`, x!, z!, { echelle: 1.1, rotateY: (k - 1) * -30 })),
  ];
  for (let k = 0; k < 5; k++) {
    const t = tSalut + k * 0.12;
    out.push(personnage3D(`croatoan-${k}`, {
      x: -3 + k * 1.5, z: 4.2 + (k % 2) * 0.7, rotateY: (2 - k) * 6, look: { ...CROATOAN, taille: k === 2 ? 0.65 : undefined, haut: k % 2 ? '#9a5a32' : CROATOAN.haut },
      bras: { d: { keyframes: Array.from({ length: 7 }, (_, j) => kf3(t + j * 0.3, { rotateX: -160, rotate: j % 2 ? 25 : -25, easing: 'ease-in-out' })) } },
    }));
  }
  return out;
}

function sceneIndice(): SceneInput {
  const s = 'indice';
  const tPoteau = at(s, 'poteau');
  const tGrave = at(s, 'gravé');
  const tCroatoan = at(s, 'croatoan');
  const tIle = at(s, 'île');
  const tPeuple = at(s, 'peuple');
  const fin = dureeScene(s);
  cue(s, tCroatoan, 'riser');
  const PORTE: Plan = { targetX: 0.6, targetY: 1.6, targetZ: 7.2, orbit: 6, tilt: 8, distance: 9 };
  const ILE_C: Plan = { targetX: 0, targetY: 1.4, targetZ: 3, orbit: 8, tilt: 12, distance: 14 };
  return sceneFor(s, [
    ciel('ciel', AUBE),
    {
      ...monde3D('poteau', [...ile({ maisons: 'pile', palissade: true })], PORTE, [
        kf(0, PORTE),
        kf(Math.max(0.3, tPoteau - 0.2), { distance: 8, easing: 'linear' }),
        kf(tGrave, { ...GROS_PLAN, distance: 3, easing: 'ease-in-out' }),
        kf(tIle - 0.1, { distance: 2.5, easing: 'linear' }),
      ], { fog: BRUME_AUBE }),
      end: tIle,
    },
    { ...motGrave('mot', tCroatoan - 0.1, { stagger: 0.07 }), end: tIle },
    { ...ciel('ciel-c', JOUR), start: tIle },
    { ...monde3D('croatoan', croatoan(tPeuple - tIle - 0.6), ILE_C, [kf(0, { ...ILE_C, distance: 18 }), kf(fin - tIle + 0.3, { orbit: 18, distance: 13, easing: 'ease-out' })]), start: tIle },
    cartouche('ile-c', 'ÎLE DE CROATOAN', CX, 540, tIle + 0.1, fin, { size: 66 }),
    cartouche('ami', 'PEUPLE AMI DES ANGLAIS', CX, 660, tPeuple, fin, { size: 46, color: '#ffffff' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneCroix(): SceneInput {
  const s = 'croix';
  const tCode = at(s, 'code');
  const tCroix = at(s, 'croix');
  const tIci = at(s, 'ici');
  const tAucune = at(s, 'aucune');
  const fin = dureeScene(s);
  cue(s, tAucune, 'stamp');
  // Flash-back (sépia) : White donne la consigne aux colons, devant les maisons de 1587.
  const ecoutent = COLONS.slice(0, 5).map((look, k) => personnage3D(`auditeur-${k}`, { x: [-3.2, -2, -0.9, 2.6, 3.8][k]!, z: 4.6 + (k % 2) * 0.8, rotateY: 180 + (k - 2) * 12, look }));
  const white = personnage3D('white', {
    x: 0, z: 2.2, rotateY: 0, look: WHITE,
    bras: { d: { keyframes: [kf3(0.2, { rotateX: 0 }), kf3(0.6, { rotateX: -100, easing: 'back(2)' }), kf3(tCroix - 0.3, { rotateX: -100 }), kf3(tCroix, { rotateX: -150, easing: 'back(2)' })] } },
  });
  const passe = nocturne([...ile({ maisons: 'debout' }), white, ...ecoutent], [1, 0.86, 0.66]);
  const REUNION: Plan = { targetX: 0, targetY: 1.4, targetZ: 3.4, orbit: 10, tilt: 10, distance: 8 };
  // Croix rouge barrée (là où elle aurait dû être), au-dessus du mot.
  const cercle: LayerInput = {
    type: 'path', id: 'cercle', shape: { type: 'circle', cx: CX, cy: 790, r: 92 }, fill: 'none', stroke: '#e63946', strokeWidth: 12, lineCap: 'round', strokeDasharray: [26, 18],
    keyframes: [kf(tAucune - 0.35, { opacity: 0, scale: 1.6 }), kf(tAucune, { opacity: 1, scale: 1, easing: 'back(1.8)' })], pivot: { x: CX, y: 790 },
  };
  return sceneFor(s, [
    { ...ciel('ciel-passe', [['#c9a77a', 0], ['#ecd3a8', 0.5], ['#f6e6c6', 1]]), end: tIci },
    { ...monde3D('consigne', passe, REUNION, [kf(0, REUNION), kf(tIci, { orbit: 2, distance: 7, easing: 'linear' })], { fog: { color: '#f2dcb4', near: 18, far: 70 } }), end: tIci },
    { type: 'path', id: 'sepia', shape: { type: 'rect', x: 0, y: 0, width: W, height: H }, fill: { type: 'radial', center: { x: CX, y: H * 0.45 }, radius: H * 0.7, stops: [['rgba(120,80,30,0)', 0.55], ['rgba(90,55,20,0.55)', 1]] }, end: tIci },
    cartouche('souvenir', '1587 · LA CONSIGNE', CX, 540, 0.1, tCode + 0.6, { size: 54 }),
    bulle('regle-1', 'Gravez votre destination…', CX, 560, tCode + 0.4, tCroix - 0.1, { size: 54, width: 820 }),
    bulle('regle-2', '… et si danger : une CROIX !', CX, 560, tCroix - 0.1, tIci, { size: 54, width: 820 }),
    { ...ciel('ciel-1590', AUBE), start: tIci },
    { ...monde3D('poteau-1590', [...ile({ maisons: 'pile', palissade: true })], GROS_PLAN, [kf(0, GROS_PLAN), kf(fin - tIci + 0.3, { distance: 2.8, easing: 'linear' })], { fog: BRUME_AUBE }), start: tIci },
    { ...motGrave('mot-1590', 0), start: tIci },
    cercle,
    stampAt('pas-de-croix', 'Aucune croix', tAucune + 0.15, CX, 1170, '#e63946', { size: 84, rotate: -7 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneFouilles(): SceneInput {
  const s = 'fouilles';
  const tJamais = at(s, 'jamais');
  const tFouilles = at(s, 'fouilles');
  const tObjets = at(s, 'objets');
  const tCroatoans = at(s, 'croatoans');
  const fin = dureeScene(s);
  cue(s, tFouilles - 0.1, 'whoosh');
  // Plan A : la tempête ; le navire de White rentre en Angleterre.
  const orage: Object3DInput[] = nocturne([
    mer3D('mer-orage', { teinte: '#2c5a80' }),
    navire3D('navire', { rotateY: -30, roulis: { t0: 0, t1: tFouilles + 0.5, amp: 9 } }),
    // Vagues : cônes posés sur l'eau (pivot au niveau de la mer, rien sous la surface).
    ...Array.from({ length: 10 }, (_, k): Object3DInput => ({
      id: `vague-${k}`, x: +(Math.sin(k * 2.1) * 9).toFixed(2), z: +(Math.cos(k * 2.1) * 9 - 2).toFixed(2), scaleZ: 2.2, rotateY: k * 37,
      keyframes: Array.from({ length: 8 }, (_, j) => kf3(j * 0.8 + (k % 3) * 0.25, { scaleY: j % 2 ? 1.2 : 0.4, easing: 'ease-in-out' })),
      children: [{ id: `vague-${k}-crete`, geometry: { type: 'cylinder', radiusTop: 0, radiusBottom: 1.4, height: 1.1, segments: 5 }, color: '#4a86b0', outline: false, y: 0.55 }],
    })),
  ], [0.55, 0.62, 0.85]);
  const TEMPETE: Plan = { targetX: 0, targetY: 3, targetZ: 0, orbit: 40, tilt: 10, distance: 22 };
  // Plan B : les fouilles d'aujourd'hui sur l'île de Hatteras (ancienne Croatoan).
  // Temps local au calque « hatteras » (qui démarre à tFouilles).
  const pop = (t: number) => [kf3(t - tFouilles - 0.01, { scale: 0 }), kf3(t - tFouilles + 0.35, { scale: 1, easing: 'back(2.2)' })];
  const bague: Object3DInput = {
    id: 'bague', x: -0.9, y: 0.32, z: 0.6, rotateY: 20, keyframes: pop(tObjets - 0.2),
    children: [
      ...Array.from({ length: 12 }, (_, k): Object3DInput => ({ id: `bague-${k}`, geometry: { type: 'sphere', radius: 0.07, detail: 0 }, color: '#ffd23f', x: +(Math.sin((k / 12) * Math.PI * 2) * 0.24).toFixed(3), y: +(Math.cos((k / 12) * Math.PI * 2) * 0.24).toFixed(3), outline: false })),
      { id: 'bague-chaton', geometry: { type: 'box', width: 0.2, height: 0.1, depth: 0.16 }, color: '#ffbf1f', y: 0.3 },
    ],
  };
  const objetsTrouves: Object3DInput[] = [
    { id: 'toile', geometry: { type: 'box', width: 3.2, height: 0.04, depth: 1.6 }, color: '#f4efe2', y: 0.02, z: 0.6, ground: true, depthBias: -50 },
    bague,
    { id: 'ardoise', geometry: { type: 'box', width: 0.7, height: 0.06, depth: 0.5 }, color: '#5d6b78', x: 0.05, y: 0.06, z: 0.6, rotateY: -12, keyframes: pop(tObjets + 0.15) },
    {
      id: 'garde', x: 1.0, y: 0.08, z: 0.55, rotateY: 30, keyframes: pop(tObjets + 0.5),
      children: [
        { id: 'garde-quillon', geometry: { type: 'box', width: 0.7, height: 0.08, depth: 0.08 }, color: '#9a6a4a' },
        { id: 'garde-poignee', geometry: { type: 'cylinder', radiusTop: 0.05, radiusBottom: 0.05, height: 0.4, segments: 6 }, color: '#7a4a2a', z: -0.25, rotateX: 90 },
        { id: 'garde-pommeau', geometry: { type: 'sphere', radius: 0.08, detail: 0 }, color: '#9a6a4a', z: -0.47 },
      ],
    },
  ];
  const fouille: Object3DInput[] = [
    mer3D('mer-h', { y: -0.6, teinte: MER }),
    { id: 'sable-h', geometry: { type: 'cylinder', radiusTop: 40, radiusBottom: 41, height: 0.5, segments: 30 }, color: '#ecd29a', y: -0.35, ground: true, depthBias: 30 },
    { id: 'tranchee', geometry: { type: 'box', width: 4.2, height: 0.04, depth: 3 }, color: '#8a5a3a', y: 0.02, z: -2.4, ground: true, depthBias: -40 },
    ...[-2.1, 2.1].map((x, k): Object3DInput => ({ id: `ficelle-x-${k}`, geometry: { type: 'box', width: 0.04, height: 0.04, depth: 3 }, color: '#ffffff', x, y: 0.2, z: -2.4, outline: false })),
    ...[-0.9, 0.6].map((z, k): Object3DInput => ({ id: `ficelle-z-${k}`, geometry: { type: 'box', width: 4.2, height: 0.04, depth: 0.04 }, color: '#ffffff', y: 0.2, z: -2.4 + z * 1.8, outline: false })),
    personnage3D('archeo-1', { x: -1.2, z: -2.6, rotateY: 30, assis: true, look: ARCHEO, bras: { d: { keyframes: Array.from({ length: 10 }, (_, j) => kf3(j * 0.3, { rotateX: j % 2 ? -50 : -80, easing: 'ease-in-out' })) } } }),
    personnage3D('archeo-2', { x: 1.6, z: -0.4, rotateY: -60, look: { ...ARCHEO, haut: '#7a9a6a', coiffeCouleur: '#c9b98a', barbe: '#6a4a2a' } }),
    ...objetsTrouves,
    ...foret3D('pin-h', 12, 30, { x0: -22, x1: 22, z0: -24, z1: -6 }, { hMin: 2.6, hMax: 4.2, exclure: (x, z) => Math.hypot(x, z + 2) < 6 }),
  ];
  const TABLE: Plan = { targetX: 0, targetY: 0.15, targetZ: 0.6, orbit: 14, tilt: 40, distance: 6 };
  return sceneFor(s, [
    { ...cielNuit('nuit', { lune: false, seed: 15 })[0]!, end: tFouilles },
    { ...monde3D('tempete', orage, TEMPETE, [kf(0, TEMPETE), kf(tJamais, { orbit: 60, distance: 18, easing: 'ease-in-out' }), kf(tFouilles, { orbit: 70, distance: 16, targetY: 2.5, easing: 'linear' })], { nuit: true, fog: { color: '#1c2540', near: 14, far: 60 } }), end: tFouilles },
    { ...pluie('pluie', tFouilles + 0.3), end: tFouilles },
    { ...flash('eclair-1', 0.5, 0.75), end: tFouilles },
    { ...flash('eclair-2', 2.6, 0.6), end: tFouilles },
    { ...flash('eclair-3', Math.max(3.2, tJamais + 0.3), 0.7), end: tFouilles },
    cartouche('tempete-c', 'TEMPÊTE : CAP SUR L’ANGLETERRE', CX, 540, 0.2, tJamais - 0.1, { size: 44 }),
    cartouche('jamais', 'IL NE LES REVERRA JAMAIS', CX, 540, tJamais, tFouilles - 0.1, { size: 50 }),
    { ...ciel('ciel-h', JOUR), start: tFouilles },
    { ...monde3D('hatteras', fouille, TABLE, [kf(0, { ...TABLE, distance: 9, orbit: 30 }), kf(tObjets - tFouilles + 0.2, { ...TABLE, easing: 'ease-in-out' }), kf(fin - tFouilles + 0.3, { orbit: 6, distance: 5.5, easing: 'linear' })]), start: tFouilles },
    cartouche('hatteras-c', 'FOUILLES À HATTERAS (EX-CROATOAN)', CX, 540, tFouilles + 0.1, fin, { size: 40 }),
    cartouche('bague-c', 'BAGUE EN OR', 300, 700, tObjets - 0.1, fin, { size: 40, color: '#ffffff' }),
    cartouche('ardoise-c', 'ARDOISE', CX + 60, 790, tObjets + 0.25, fin, { size: 40, color: '#ffffff' }),
    cartouche('epee-c', 'ÉPÉE', 830, 700, tObjets + 0.6, fin, { size: 40, color: '#ffffff' }),
    stampAt('indice', 'Objets anglais', tCroatoans, CX, 1235, '#e63946', { size: 76, rotate: -6 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneVerdict(): SceneInput {
  const s = 'verdict';
  const dur = A.total - seg(s).start;
  const ORBITE: Plan = { targetX: 0, targetY: 0.5, targetZ: 0, orbit: 20, tilt: 30, distance: 30 };
  return verdictToon(A, s, [
    { label: 'La colonie disparue', stamp: 'PROUVÉ', word: 'prouvé' },
    { label: 'Partis chez les Croatoans', stamp: 'DÉBATTU', word: 'débattu' },
    { label: 'Disparition surnaturelle', stamp: 'LÉGENDE', word: 'légende' },
  ], [ciel('verdict-ciel', AUBE), monde3D('verdict-ile', ile({ maisons: 'pile', palissade: true }), ORBITE, [kf(0, ORBITE), kf(dur, { orbit: 60, easing: 'linear' })], { fog: BRUME_AUBE })]);
}

/* ───────────── Storyboard ───────────── */

export function build() {
  CUES.length = 0;
  const scenes = [sceneAccroche(), sceneInstallation(), sceneDepart(), sceneRetour(), sceneIndice(), sceneCroix(), sceneFouilles(), sceneVerdict()];
  const storyboard = episode('L’Énigme Vraie — 15 · La colonie perdue de Roanoke', scenes, [...header('DOSSIER N°15 · LA COLONIE DE ROANOKE', A.total), ...A.captions()], { fonts: [FT.title], grain: 0.03 });
  return { storyboard, narration: NARRATION, cues: A.sortedCues(), total: A.total };
}

export const fiche = () => `# 15 — La colonie perdue de Roanoke (dessin animé 3D)

- **Titre (couverture)** : 115 colons disparus… et un seul mot gravé
- **Durée** : ${A.total} s (> 60 s : éligible Creator Rewards)
- **Verdict** : la colonie disparue → PROUVÉ · partis chez les Croatoans → DÉBATTU · une disparition surnaturelle → LÉGENDE
- **Production** : moteur de motion design, calque 3D « dessin animé » (scene3d) + voix ElevenLabs + musique originale

## Script (voix)

${NARRATION.map((s) => `**[${s.start.toFixed(1)}–${s.end.toFixed(1)} s]** ${s.text.replace(/\*/g, '')}`).join('\n\n')}

## Description

\`\`\`
1590 : John White revient sur l'île de Roanoke. Les 115 colons ont disparu, sa petite-fille aussi. Un seul indice : un mot gravé, CROATOAN. 🔎 Sources en commentaire épinglé.
#histoirevraie #roanoke #colonieperdue #mystere #histoire #enigme #apprendresurtiktok #faitsreels #amerique
\`\`\`

## Commentaire à épingler

\`\`\`
📚 Sources : récit de John White (1590), publié par R. Hakluyt, The Principal Navigations (1600) ; D. B. Quinn, Set Fair for Roanoke (1985) ; D. W. Stahle et al., « The Lost Colony and Jamestown Droughts », Science 280 (1998) ; M. Horton, Croatoan Archaeological Project (fouilles de Cape Creek, Hatteras). Et toi, ils sont partis où ? 👇
\`\`\`

## Points vérifiés

- Juillet 1587 : environ 115 colons (hommes, femmes, enfants) s'installent sur l'île de Roanoke (Caroline du Nord actuelle), expédition financée par Sir Walter Raleigh ; John White est gouverneur.
- 18 août 1587 : naissance de Virginia Dare, petite-fille de White (fille d'Eleanor White et d'Ananias Dare), premier enfant anglais né dans le Nouveau Monde.
- Fin août 1587 : White repart en Angleterre chercher des vivres et des renforts.
- Guerre anglo-espagnole : en 1588, l'Armada mobilise tous les navires ; une tentative de retour échoue. White ne revient qu'en août 1590.
- 17-18 août 1590 : en approchant, ses hommes sonnent de la trompette et chantent des airs anglais familiers — sans réponse.
- Les maisons ont été démontées ; le site est entouré d'une haute palissade. Sur un poteau de l'entrée, écorce enlevée : « CROATOAN » ; sur un arbre : « CRO ».
- Consigne convenue en 1587 : graver le nom du lieu où ils partaient et, en cas de détresse, une croix (« a Crosse ✠ ») au-dessus : aucune croix n'est trouvée.
- Croatoan : île au sud (partie de l'actuelle île de Hatteras) et peuple de Manteo, allié des Anglais.
- Le mauvais temps (ancres perdues, câble rompu) empêche White d'aller à Croatoan ; il rentre en Angleterre et ne revoit jamais sa famille.
- Fouilles de Cape Creek (Hatteras) : objets anglais de la fin du XVIᵉ siècle (bague sigillaire en or, fragments d'ardoise, garde d'épée…) ; leur lien avec les colons (commerce ou installation) reste discuté → DÉBATTU.
- Autres pistes : départ vers l'intérieur des terres (« Site X »), massacre, sécheresse exceptionnelle de 1587-1589 (cernes d'arbres).
- Aucune source sérieuse ne soutient une disparition « surnaturelle » ; les « pierres de Dare » (1937) sont des faux → LÉGENDE.

## Miniature

Image extraite vers 3 s (John White devant le fort vide à l'aube, titre « 1590 ») : \`miniature.jpg\`.
`;
