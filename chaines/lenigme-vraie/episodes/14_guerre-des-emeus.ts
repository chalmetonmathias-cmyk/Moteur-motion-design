/**
 * L'Énigme Vraie — Dossier n°14 : la guerre des émeus (≈ 62 s), en « dessin animé 3D ».
 *
 * Verdict : l'opération militaire → PROUVÉ ; les émeus vainqueurs → DÉBATTU ;
 * des émeus stratèges → LÉGENDE.
 *
 * Décor : champs de blé de l'Ouest australien, clôtures, eucalyptus ; émeus,
 * soldats en chapeau de brousse, mitrailleuses Lewis, camion de 1932.
 */
import type { LayerInput, Object3DInput, SceneInput } from '../../../src/types/storyboard.ts';
import { CX, F, X, atelier, episode, header, kf, stampAt, type Segment } from '../charte.ts';
import {
  FT, HABILLAGE_TOON, PT, arbreRond3D, brume3D, bulle, cartouche, colline3D, kf3, monde3D, personnage3D, secousse,
  seeded, sol3D, titreToon, verdictToon, type Plan,
} from '../toon.ts';

export const ID = '14_guerre-des-emeus';

/* ───────────── Narration ───────────── */
export const NARRATION: Segment[] = [
  { id: 'accroche', start: 0, end: 6.6, text: 'Australie, 1932. L’armée part en guerre avec des mitrailleuses… contre des oiseaux. Et elle va *perdre*.' },
  { id: 'contexte', start: 6.6, end: 15, text: 'Après la Grande Guerre, d’anciens soldats deviennent fermiers. Mais vingt mille émeus envahissent leurs champs de blé et *ravagent tout*.' },
  { id: 'renforts', start: 15, end: 23.8, text: 'Les fermiers réclament l’armée. Le ministre de la Défense envoie le major Meredith, deux soldats, deux mitrailleuses… et *dix mille balles*.' },
  { id: 'assaut', start: 23.8, end: 30.2, text: 'Novembre. Premier assaut : les émeus se dispersent dans tous les sens. Une mitrailleuse *s’enraye*.' },
  { id: 'camion', start: 30.2, end: 38.6, text: 'Le major installe une mitrailleuse sur un camion. Mais les émeus courent trop vite, et ça secoue trop pour *viser*.' },
  { id: 'bilan', start: 38.6, end: 45, text: 'Bilan selon le major : près de mille émeus abattus… pour presque dix mille balles. *Dix balles par oiseau*.' },
  { id: 'citation', start: 45, end: 52.6, text: 'Il l’avoue : ces oiseaux encaissent les balles comme des *chars d’assaut*. Les émeus, eux, sont toujours là.' },
  { id: 'verdict', start: 52.6, end: 62, text: 'La guerre des émeus : *prouvée*. Les émeus vainqueurs : *débattu*. Des émeus stratèges : *légende*. Et toi, tu parierais sur qui ?' },
];

const A = atelier(NARRATION, 63.4, { habillage: HABILLAGE_TOON });
export const applyVoice = A.applyVoice;
const { seg, at, sceneFor } = A;
const CUES = A.cues;
const cue = (id: string, tLocal: number, type: 'stamp' | 'hit' | 'riser') => CUES.push({ t: +(seg(id).start + tLocal).toFixed(3), type });
const dureeScene = (id: string) => seg(id).end - seg(id).start + X;

/* ───────────── Personnages et machines ───────────── */

const SOLDAT = { peau: '#f0c09a', haut: '#9a8a55', bas: '#7a6a45', coiffe: 'feutre' as const, coiffeCouleur: '#7a6440', barbe: false as const };
const FERMIER = { peau: '#eab38c', haut: '#d9d2bd', bas: '#4a5a7a', coiffe: 'feutre' as const, coiffeCouleur: '#a8825a', barbe: '#8a6440' };

/** Trajet d'un émeu : points [t, x, z] ; il court (pattes, tête) et s'oriente dans le sens de la course. */
type Pas = [number, number, number];

/** Émeu (≈ 1,8 m) ; origine aux pieds, bec vers +z. `trajet` : course animée. */
function emeu(id: string, x: number, z: number, o: { rot?: number; trajet?: Pas[]; picore?: number[]; taille?: number; vitesse?: number } = {}): Object3DInput {
  const plumes = '#5b4636', cou = '#4a5a86';
  const tr = o.trajet ?? [];
  const keyframes = tr.map(([t, px, pz], k) => {
    const nx = tr[Math.min(k + 1, tr.length - 1)]!, pv = tr[Math.max(k - 1, 0)]!;
    const dir = k + 1 < tr.length ? Math.atan2(nx[1] - px, nx[2] - pz) : Math.atan2(px - pv[1], pz - pv[2]);
    return kf3(t, { x: px, z: pz, rotateY: +((dir * 180) / Math.PI).toFixed(1), easing: 'linear' });
  });
  // Pattes : cycle de course pendant tout le trajet.
  const course = (sign: number) => {
    if (tr.length < 2) return [];
    const t0 = tr[0]![0], t1 = tr[tr.length - 1]![0];
    const periode = 0.13 / (o.vitesse ?? 1);
    const n = Math.max(2, Math.round((t1 - t0) / periode));
    return [...Array.from({ length: n }, (_, k) => kf3(t0 + k * ((t1 - t0) / n), { rotateX: (k % 2 ? -1 : 1) * sign * 38, easing: 'ease-in-out' })), kf3(t1 + 0.15, { rotateX: 0 })];
  };
  const pique = (o.picore ?? []).flatMap((t) => [kf3(t, { rotateX: 0 }), kf3(t + 0.2, { rotateX: 70, easing: 'ease-in' }), kf3(t + 0.45, { rotateX: 0, easing: 'ease-out' })]);
  const patte = (side: 'g' | 'd', dx: number, sign: number): Object3DInput => ({
    id: `${id}-patte-${side}`, x: dx, y: 0.95, keyframes: course(sign),
    children: [
      { id: `${id}-cuisse-${side}`, geometry: { type: 'cylinder', radiusTop: 0.1, radiusBottom: 0.06, height: 0.55, segments: 5 }, color: '#7d7468', y: -0.27 },
      { id: `${id}-tarse-${side}`, geometry: { type: 'cylinder', radiusTop: 0.05, radiusBottom: 0.05, height: 0.45, segments: 5 }, color: '#7d7468', y: -0.72, z: -0.05 },
      { id: `${id}-pied-${side}`, geometry: { type: 'box', width: 0.18, height: 0.05, depth: 0.28 }, color: '#5d564c', y: -0.93, z: 0.06 },
    ],
  });
  return {
    id, x, z, rotateY: o.rot ?? 0, shadow: true, ...(o.taille ? { scale: o.taille } : {}),
    ...(keyframes.length ? { keyframes } : {}),
    children: [
      { id: `${id}-corps`, geometry: { type: 'rock', radius: 0.55, detail: 1, roughness: 0.22, seed: 5 }, color: plumes, y: 1.2, scaleX: 0.85, scaleY: 0.75, scaleZ: 1.15 },
      { id: `${id}-queue`, geometry: { type: 'rock', radius: 0.3, detail: 0, roughness: 0.3, seed: 9 }, color: plumes, y: 1.15, z: -0.6 },
      {
        id: `${id}-cou`, y: 1.45, z: 0.42, rotateX: 18, ...(pique.length ? { keyframes: pique } : {}),
        children: [
          { id: `${id}-cou-os`, geometry: { type: 'cylinder', radiusTop: 0.07, radiusBottom: 0.11, height: 0.75, segments: 6 }, color: cou, y: 0.35 },
          { id: `${id}-tete`, geometry: { type: 'sphere', radius: 0.14, detail: 1 }, color: cou, y: 0.78, z: 0.05 },
          { id: `${id}-bec`, geometry: { type: 'cone', radius: 0.06, height: 0.2, segments: 5 }, color: '#2f2a26', y: 0.76, z: 0.22, rotateX: 90 },
          ...[-0.09, 0.09].flatMap((ex, k): Object3DInput[] => [
            { id: `${id}-oeil-blanc-${k}`, geometry: { type: 'sphere', radius: 0.045, detail: 0 }, color: '#ffffff', x: ex, y: 0.82, z: 0.1, outline: false, depthBias: -0.2 },
            { id: `${id}-oeil-${k}`, geometry: { type: 'sphere', radius: 0.025, detail: 0 }, color: PT.ink, x: ex * 1.15, y: 0.83, z: 0.13, outline: false, depthBias: -0.25 },
          ]),
        ],
      },
      patte('g', -0.17, 1),
      patte('d', 0.17, -1),
    ],
  };
}

/** Mitrailleuse Lewis sur bipied ; canon vers +z. `tirs` : instants de rafale (flammes à la bouche). */
function lewis(id: string, o: Partial<Object3DInput> & { tirs?: [number, number][] } = {}): Object3DInput {
  const { tirs = [], ...rest } = o;
  const flammes = tirs.flatMap(([t0, t1]) => {
    const n = Math.max(2, Math.round((t1 - t0) / 0.08));
    return [kf3(t0 - 0.01, { scale: 0 }), ...Array.from({ length: n }, (_, k) => kf3(t0 + k * ((t1 - t0) / n), { scale: k % 2 ? 0.2 : 1, easing: 'linear' })), kf3(t1 + 0.05, { scale: 0 })];
  });
  return {
    id, ...rest,
    children: [
      { id: `${id}-manchon`, geometry: { type: 'cylinder', radiusTop: 0.11, radiusBottom: 0.11, height: 0.9, segments: 8 }, color: '#3b3f45', y: 0.55, z: 0.25, rotateX: 90 },
      { id: `${id}-canon`, geometry: { type: 'cylinder', radiusTop: 0.04, radiusBottom: 0.04, height: 0.35, segments: 6 }, color: '#2b2e33', y: 0.55, z: 0.85, rotateX: 90 },
      { id: `${id}-chargeur`, geometry: { type: 'cylinder', radiusTop: 0.26, radiusBottom: 0.26, height: 0.08, segments: 12 }, color: '#4a4f57', y: 0.7, z: 0.05 },
      { id: `${id}-crosse`, geometry: { type: 'box', width: 0.1, height: 0.16, depth: 0.5 }, color: PT.woodDark, y: 0.5, z: -0.4 },
      { id: `${id}-pied-g`, geometry: { type: 'cylinder', radiusTop: 0.025, radiusBottom: 0.025, height: 0.6, segments: 4 }, color: '#2b2e33', x: -0.15, y: 0.27, z: 0.55, rotate: 15 },
      { id: `${id}-pied-d`, geometry: { type: 'cylinder', radiusTop: 0.025, radiusBottom: 0.025, height: 0.6, segments: 4 }, color: '#2b2e33', x: 0.15, y: 0.27, z: 0.55, rotate: -15 },
      ...(flammes.length ? [{ id: `${id}-flamme`, geometry: { type: 'sphere' as const, radius: 0.22, detail: 0 }, color: '#ffd23f', emissive: true, outline: false, depthBias: -1, y: 0.55, z: 1.1, scale: 0, keyframes: [kf3(0, { scale: 0 }), ...flammes] }] : []),
    ],
  };
}

/** Camion de 1932 (plateau à l'arrière) ; avant vers +z. */
function camion(id: string, o: Partial<Object3DInput> & { cahots?: [number, number] } = {}): Object3DInput {
  const { cahots, children = [], ...rest } = o;
  const vert = '#5d7a4a';
  const roue = (k: number, x: number, z: number): Object3DInput => ({ id: `${id}-roue-${k}`, geometry: { type: 'cylinder', radiusTop: 0.45, radiusBottom: 0.45, height: 0.3, segments: 10 }, color: '#2a2a2e', x, y: 0.45, z, rotate: 90 });
  const secousses = cahots ? Array.from({ length: Math.round((cahots[1] - cahots[0]) / 0.12) }, (_, k) => kf3(cahots[0] + k * 0.12, { rotate: [0, 3, -2.5, 2, -3.5, 1.5][k % 6]!, rotateX: [0, -2, 1.5, -1, 2.5, -1.5][k % 6]!, easing: 'ease-in-out' })) : [];
  return {
    id, shadow: true, ...rest,
    children: [
      roue(0, -0.85, 1.5), roue(1, 0.85, 1.5), roue(2, -0.85, -1.2), roue(3, 0.85, -1.2),
      {
        id: `${id}-caisse`, y: 0, ...(secousses.length ? { keyframes: secousses } : {}),
        children: [
          { id: `${id}-chassis`, geometry: { type: 'box', width: 1.6, height: 0.25, depth: 4 }, color: '#2f3530', y: 0.75 },
          { id: `${id}-capot`, geometry: { type: 'box', width: 1.1, height: 0.65, depth: 1 }, color: vert, y: 1.2, z: 1.45 },
          { id: `${id}-calandre`, geometry: { type: 'box', width: 0.9, height: 0.55, depth: 0.08 }, color: '#c9c9c0', y: 1.2, z: 1.97, depthBias: -0.1 },
          { id: `${id}-cabine`, geometry: { type: 'box', width: 1.5, height: 1.1, depth: 1 }, color: vert, y: 1.45, z: 0.45 },
          { id: `${id}-vitre`, geometry: { type: 'box', width: 1.2, height: 0.45, depth: 0.06 }, color: '#9fd8ff', y: 1.7, z: 0.97, depthBias: -0.1 },
          { id: `${id}-plateau`, geometry: { type: 'box', width: 1.7, height: 0.15, depth: 2.2 }, color: PT.wood, y: 0.95, z: -0.95 },
          { id: `${id}-ridelle-g`, geometry: { type: 'box', width: 0.08, height: 0.45, depth: 2.2 }, color: PT.woodDark, x: -0.82, y: 1.2, z: -0.95 },
          { id: `${id}-ridelle-d`, geometry: { type: 'box', width: 0.08, height: 0.45, depth: 2.2 }, color: PT.woodDark, x: 0.82, y: 1.2, z: -0.95 },
          ...children,
        ],
      },
    ],
  };
}

/* ───────────── Décor : l'Ouest australien ───────────── */

const TERRE = '#d9a066';
const BLE = '#ecc85a';

/** Champ de blé : rangs (boîtes basses) ; `couche` = instant où un rang est piétiné (aplati). */
function champ(id: string, x: number, z: number, o: { rangs?: number; largeur?: number; couche?: (k: number) => number | undefined } = {}): Object3DInput[] {
  const n = o.rangs ?? 9, w = o.largeur ?? 9;
  const parcelle: Object3DInput = { id: `${id}-parcelle`, geometry: { type: 'box', width: w + 0.6, height: 0.1, depth: n * 0.72 + 0.4 }, color: '#b98a45', x, y: 0.12, z, ground: true, outline: false, depthBias: -40 };
  return [parcelle, ...Array.from({ length: n }, (_, k): Object3DInput => {
    const t = o.couche?.(k);
    return {
      id: `${id}-rang-${k}`, geometry: { type: 'box', width: w, height: 0.5, depth: 0.42 }, color: k % 2 ? BLE : '#f3d36b', outline: false,
      x, y: 0.3, z: z + (k - (n - 1) / 2) * 0.72,
      ...(t !== undefined ? { keyframes: [kf3(t, { scaleY: 1, y: 0.3 }), kf3(t + 0.35, { scaleY: 0.2, y: 0.12, easing: 'ease-in' })] } : {}),
    };
  })];
}

/** Clôture le long de x (de x0 à x1) à la profondeur z. */
function cloture(id: string, x0: number, x1: number, z: number): Object3DInput[] {
  const n = Math.round((x1 - x0) / 2.2);
  const out: Object3DInput[] = Array.from({ length: n + 1 }, (_, k) => ({ id: `${id}-poteau-${k}`, geometry: { type: 'box', width: 0.14, height: 1.2, depth: 0.14 }, color: PT.woodDark, x: +(x0 + k * 2.2).toFixed(2), y: 0.6, z }));
  out.push(
    { id: `${id}-fil-1`, geometry: { type: 'box', width: x1 - x0, height: 0.05, depth: 0.05 }, color: '#8f8a80', x: (x0 + x1) / 2, y: 0.95, z, outline: false },
    { id: `${id}-fil-2`, geometry: { type: 'box', width: x1 - x0, height: 0.05, depth: 0.05 }, color: '#8f8a80', x: (x0 + x1) / 2, y: 0.55, z, outline: false },
  );
  return out;
}

/** Ferme : sol, champs, clôture nord, eucalyptus, collines au loin. */
function ferme(o: { coucheChamps?: (champ: number, rang: number) => number | undefined; sansChamps?: boolean; seed?: number } = {}): Object3DInput[] {
  const rnd = seeded(o.seed ?? 3);
  const out: Object3DInput[] = [sol3D('sol', 6, { size: 140, height: 0.15, color: TERRE })];
  if (!o.sansChamps)
    ([[-6, -2], [5, -2], [-6, -11], [5, -11]] as const).forEach(([x, z], c) => out.push(...champ(`champ-${c}`, x, z, { couche: o.coucheChamps ? (k) => o.coucheChamps!(c, k) : undefined })));
  out.push(...cloture('cloture', -16, 16, -17));
  for (let k = 0; k < 16; k++) {
    const side = k % 2 ? 1 : -1;
    const x = +(side * (14 + rnd() * 10)).toFixed(2), z = +(-30 + rnd() * 40).toFixed(2);
    out.push(arbreRond3D(`eucalyptus-${k}`, x, z, +(3 + rnd() * 2).toFixed(2), { teinte: k % 3 ? '#7fa65a' : '#6b9a52' }));
  }
  for (let k = 0; k < 7; k++) out.push(colline3D(`colline-${k}`, -48 + k * 16, -62 - (k % 2) * 8, 10, 4 + (k % 3) * 2, { teinte: '#c98a55', sommet: 0.5 }));
  return out;
}

const vueFerme = (id: string, objets: Object3DInput[], plan: Plan, cles: LayerInput['keyframes'] = []) => monde3D(id, objets, plan, cles ?? [], { fog: { color: '#ffe2ad', near: 30, far: 110 } });

/** Troupeau d'émeus qui traverse : départ au nord (z0), arrivée au sud (z1), décalés. */
function troupeau(prefix: string, n: number, t0: number, duree: number, o: { x0?: number; x1?: number; z0?: number; z1?: number; seed?: number; disperse?: boolean } = {}): Object3DInput[] {
  const rnd = seeded(o.seed ?? 7);
  const x0 = o.x0 ?? -14, x1 = o.x1 ?? 14, z0 = o.z0 ?? -26, z1 = o.z1 ?? 2;
  return Array.from({ length: n }, (_, k) => {
    const x = +(x0 + rnd() * (x1 - x0)).toFixed(2);
    const d = t0 + rnd() * 0.8;
    const zA = +(z0 - rnd() * 6).toFixed(2), zB = +(z1 + rnd() * 4).toFixed(2);
    const xB = o.disperse ? +(x + (rnd() - 0.5) * 30).toFixed(2) : +(x + (rnd() - 0.5) * 3).toFixed(2);
    return emeu(`${prefix}-${k}`, x, zA, { trajet: [[d, x, zA], [d + duree, xB, zB]], taille: +(0.9 + rnd() * 0.2).toFixed(2) });
  });
}

/* ───────────── Scènes ───────────── */

function sceneAccroche(): SceneInput {
  const s = 'accroche';
  const tOiseaux = at(s, 'oiseaux');
  const tPerdre = at(s, 'perdre');
  const fin = dureeScene(s);
  cue(s, tPerdre, 'stamp');
  // Deux soldats et leur mitrailleuse, face au nord ; les émeus surgissent de la crête.
  const objets = [
    ...ferme({ sansChamps: true }),
    personnage3D('tireur', { x: 0, z: 6, rotateY: 180, look: SOLDAT, assis: true }),
    lewis('lewis', { x: 0, z: 4.9, rotateY: 180, tirs: [[tPerdre - 0.9, tPerdre - 0.1]] }),
    personnage3D('servant', { x: 1.2, z: 6.4, rotateY: 190, look: { ...SOLDAT, coiffeCouleur: '#6a5636' } }),
    ...troupeau('emeu', 22, tOiseaux - 0.4, 3.2, { z0: -30, z1: -2, x0: -10, x1: 10 }),
  ];
  const DOS: Plan = { targetX: 0.5, targetY: 1.4, targetZ: 1, orbit: -22, tilt: 9, distance: 10 };
  return sceneFor(s, [
    vueFerme('front', objets, DOS, [
      kf(0, { ...DOS, distance: 8 }),
      kf(tOiseaux, { distance: 10, targetZ: -1, easing: 'ease-in-out' }),
      kf(tPerdre - 0.9, { distance: 12, orbit: -14, easing: 'ease-in-out' }),
      ...secousse(tPerdre - 0.85, -14, 0.8),
      kf(fin, { distance: 13, orbit: -10 }),
    ]),
    {
      type: 'group', id: 'titres',
      keyframes: [kf(tOiseaux - 0.3, { opacity: 1, y: 0 }), kf(tOiseaux + 0.1, { opacity: 0, y: -60, easing: 'ease-in' })],
      layers: [titreToon('annee', '1932', 540, 220, 0.1), titreToon('pays', 'AUSTRALIE', 690, 76, Math.max(0.3, at(s, 'australie') + 0.1), { color: PT.white })],
    },
    cartouche('contre', 'CONTRE DES OISEAUX ?!', CX, 560, tOiseaux + 0.1, tPerdre - 0.1, { size: 58 }),
    stampAt('defaite', 'Défaite', tPerdre, CX, 600, '#e63946', { size: 110, rotate: -8 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneContexte(): SceneInput {
  const s = 'contexte';
  const tFermiers = at(s, 'fermiers');
  const tVingt = at(s, 'vingt');
  const tRavage = at(s, 'ravagent');
  const fin = dureeScene(s);
  // Les émeus franchissent la clôture et piétinent les rangs de blé.
  const objets = [
    ...ferme({ coucheChamps: (c, k) => tRavage - 0.8 + c * 0.25 + k * 0.08 }),
    personnage3D('fermier', { x: 3.2, z: 3.4, rotateY: 200, look: FERMIER, tete: { keyframes: [kf3(tVingt, { rotateX: 0 }), kf3(tVingt + 0.4, { rotateX: -12, easing: 'ease-out' })] }, bras: { g: { keyframes: [kf3(tRavage - 0.3, { rotateX: 0, rotate: 0 }), kf3(tRavage + 0.1, { rotateX: -150, rotate: -20, easing: 'back(2)' })] }, d: { keyframes: [kf3(tRavage - 0.3, { rotateX: 0, rotate: 0 }), kf3(tRavage + 0.1, { rotateX: -150, rotate: 20, easing: 'back(2)' })] } } }),
    ...troupeau('emeu', 28, tVingt - 0.6, fin - tVingt + 1.2, { z0: -24, z1: -4, seed: 21 }),
  ];
  const FERME: Plan = { targetX: 0, targetY: 1.5, targetZ: -2, orbit: 20, tilt: 10, distance: 14 };
  return sceneFor(s, [
    vueFerme('champs', objets, FERME, [kf(0, { ...FERME, orbit: 30, distance: 12 }), kf(tVingt, { orbit: 18, distance: 16, tilt: 16, easing: 'ease-in-out' }), kf(fin, { orbit: 8, distance: 20, tilt: 22, easing: 'ease-in-out' })]),
    cartouche('veterans', 'ANCIENS SOLDATS → FERMIERS', CX, 520, Math.max(0.3, tFermiers - 0.8), tVingt - 0.1, { size: 44 }),
    {
      type: 'text', id: 'compteur', content: '{value} ÉMEUS', font: FT.title, size: 120, weight: 400,
      color: { type: 'linear', angle: 180, stops: [['#fff3a0', 0], [PT.yellow, 0.55], ['#ff9f1c', 1]] }, stroke: PT.ink, strokeWidth: 12,
      shadow: { color: 'rgba(28,20,48,0.85)', blur: 0, x: 0, y: 8 }, anchor: { x: CX, y: 560 },
      keyframes: [kf(tVingt - 0.1, { value: 0, opacity: 0, scale: 0.5 }), kf(tVingt + 0.3, { opacity: 1, scale: 1, easing: 'spring(240,13)' }), kf(tVingt + 1.4, { value: 20000, easing: 'ease-out' }), kf(fin - 0.3, { opacity: 1 }), kf(fin, { opacity: 0 })],
    },
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneRenforts(): SceneInput {
  const s = 'renforts';
  const tMajor = at(s, 'major');
  const tMitr = at(s, 'mitrailleuses');
  const tBalles = at(s, 'balles');
  const fin = dureeScene(s);
  cue(s, tBalles, 'hit');
  // Le major et ses deux soldats arrivent au pas ; caisses de munitions qui tombent du ciel.
  const marcheurs = [
    { id: 'meredith', x: 0, look: { ...SOLDAT, haut: '#8a7a48', coiffe: 'chapeau' as const, coiffeCouleur: '#5b4a2e', barbe: '#6a4a2a' } },
    { id: 'mcmurray', x: -1.6, look: SOLDAT },
    { id: 'ohalloran', x: 1.6, look: { ...SOLDAT, peau: '#f2c8a6' } },
  ].map(({ id, x, look }, k) => {
    const t0 = 0.1, t1 = tMajor + 1.2;
    const pas = Math.round((t1 - t0) / 0.42);
    const cycle = (sign: number) => [...Array.from({ length: pas }, (_, j) => kf3(t0 + j * ((t1 - t0) / pas), { rotateX: (j % 2 ? -1 : 1) * sign * 24, easing: 'ease-in-out' })), kf3(t1 + 0.2, { rotateX: 0 })];
    return personnage3D(id, {
      x, z: -7 + (k ? -0.8 : 0), rotateY: 0,
      keyframes: [kf3(t0, { z: -7 + (k ? -0.8 : 0) }), kf3(t1, { z: 1.5 + (k ? -0.8 : 0), easing: 'linear' })],
      look, jambes: { g: { keyframes: cycle(1) }, d: { keyframes: cycle(-1) } },
      bras: k ? { g: { keyframes: cycle(-0.8) }, d: { keyframes: cycle(0.8) } } : { g: { keyframes: cycle(-0.8) }, d: { keyframes: [kf3(t1, { rotateX: 0 }), kf3(t1 + 0.4, { rotateX: -160, rotate: 10, easing: 'back(2)' })] } },
    });
  });
  const caisses: Object3DInput[] = Array.from({ length: 10 }, (_, k) => {
    const t = tBalles - 0.6 + k * 0.09;
    const x = 3.2 + (k % 3) * 0.75, y = 0.25 + Math.floor(k / 3) * 0.5, z = 1 + (k % 2) * 0.1;
    return { id: `caisse-${k}`, geometry: { type: 'box', width: 0.7, height: 0.45, depth: 0.45 }, color: k % 2 ? '#6b7a45' : '#5d6a3c', x, z, y: 12, shadow: true, keyframes: [kf3(t, { y: 12 }), kf3(t + 0.35, { y, easing: 'ease-in' }), kf3(t + 0.45, { y: y + 0.12, easing: 'ease-out' }), kf3(t + 0.55, { y, easing: 'ease-in' })] };
  });
  const guns = [lewis('lewis-1', { x: -3.4, z: 1.6, y: 12, keyframes: [kf3(tMitr - 0.4, { y: 12 }), kf3(tMitr, { y: 0, easing: 'ease-in' })] }), lewis('lewis-2', { x: -2.4, z: 2.2, y: 12, rotateY: 20, keyframes: [kf3(tMitr - 0.25, { y: 12 }), kf3(tMitr + 0.15, { y: 0, easing: 'ease-in' })] })];
  const objets = [...ferme({ sansChamps: true, seed: 8 }), ...marcheurs, ...caisses, ...guns];
  const FACE: Plan = { targetX: 0, targetY: 1.3, targetZ: 1, orbit: 0, tilt: 8, distance: 10 };
  return sceneFor(s, [
    vueFerme('renforts', objets, FACE, [kf(0, { ...FACE, distance: 12 }), kf(tMajor + 1.2, { distance: 9.5, easing: 'ease-in-out' }), kf(fin, { orbit: 10, distance: 10, easing: 'ease-in-out' })]),
    { type: 'component', ref: 'lower-third', start: Math.max(0.3, tMajor - 0.2), props: { name: 'Major G.P.W. Meredith', role: 'Artillerie royale australienne', font: F.title, roleFont: F.ui, size: 46, accent: PT.yellow, y: 1215, duration: 3 } },
    {
      type: 'text', id: 'balles', content: '{value} BALLES', font: FT.title, size: 104, weight: 400,
      color: { type: 'linear', angle: 180, stops: [['#fff3a0', 0], [PT.yellow, 0.55], ['#ff9f1c', 1]] }, stroke: PT.ink, strokeWidth: 11,
      shadow: { color: 'rgba(28,20,48,0.85)', blur: 0, x: 0, y: 8 }, anchor: { x: CX, y: 540 },
      keyframes: [kf(tBalles - 0.6, { value: 0, opacity: 0, scale: 0.5 }), kf(tBalles - 0.3, { opacity: 1, scale: 1, easing: 'spring(240,13)' }), kf(tBalles + 0.6, { value: 10000, easing: 'ease-out' })],
    },
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneAssaut(): SceneInput {
  const s = 'assaut';
  const tDisp = at(s, 'dispersent');
  const tEnraye = at(s, 's’enraye');
  const fin = dureeScene(s);
  cue(s, tEnraye, 'hit');
  // Rafale : les émeus détalent dans toutes les directions ; la mitrailleuse s'enraye (fumée).
  const rnd = seeded(41);
  const emeus = Array.from({ length: 20 }, (_, k) => {
    const x = +(-6 + rnd() * 12).toFixed(2), z = +(-14 + rnd() * 6).toFixed(2);
    const a = rnd() * Math.PI * 2;
    const d = tDisp - 0.3 + rnd() * 0.4;
    return emeu(`emeu-${k}`, x, z, { rot: Math.round(rnd() * 360), picore: [0.3 + rnd()], trajet: [[0, x, z], [d, x, z], [d + 3.4, +(x + Math.sin(a) * 16).toFixed(2), +(z + Math.cos(a) * 12 - 3).toFixed(2)]], vitesse: 1.3 });
  });
  const objets = [
    ...ferme({ sansChamps: true, seed: 11 }),
    personnage3D('tireur', { x: 0, z: 0.9, rotateY: 180, assis: true, look: SOLDAT }),
    lewis('lewis', { x: 0, z: -0.2, rotateY: 180, tirs: [[tDisp - 0.5, tEnraye - 0.05]] }),
    personnage3D('major', { x: -1.5, z: 1.4, rotateY: 170, look: { ...SOLDAT, haut: '#8a7a48', coiffe: 'chapeau', coiffeCouleur: '#5b4a2e', barbe: '#6a4a2a' }, bras: { d: { keyframes: [kf3(tDisp - 0.6, { rotateX: 0 }), kf3(tDisp - 0.3, { rotateX: -100, easing: 'back(2)' }), kf3(tEnraye, { rotateX: -100 }), kf3(tEnraye + 0.3, { rotateX: -170, rotate: 25, easing: 'ease-out' })] } }, tete: { keyframes: [kf3(tEnraye, { rotate: 0 }), kf3(tEnraye + 0.25, { rotate: 12, easing: 'ease-out' })] } }),
    ...emeus,
    ...Array.from({ length: 4 }, (_, k) => brume3D(`fumee-${k}`, { teinte: '#bdb6c9', opacity: 0.85, x: (k - 1.5) * 0.25, y: 0.9, z: -0.9, keyframes: [kf3(tEnraye, { scale: 0, y: 0.9 }), kf3(tEnraye + 0.6 + k * 0.1, { scale: 0.45 + k * 0.08, y: 1.6 + k * 0.35, easing: 'ease-out' }), kf3(fin, { scale: 0.7, y: 3 + k * 0.4, opacity: 0, easing: 'ease-in' })] })),
  ];
  const DERRIERE: Plan = { targetX: 0, targetY: 1.1, targetZ: -5, orbit: -20, tilt: 12, distance: 11 };
  return sceneFor(s, [
    vueFerme('assaut', objets, DERRIERE, [
      kf(0, DERRIERE),
      ...secousse(tDisp - 0.45, -20, 0.9),
      kf(tEnraye - 0.1, { distance: 10, easing: 'ease-in-out' }),
      kf(tEnraye + 0.4, { targetX: 0, targetY: 0.8, targetZ: -0.5, orbit: 215, tilt: 14, distance: 5.5, easing: 'ease-out' }),
      kf(fin, { orbit: 225, distance: 5.2 }),
    ]),
    cartouche('date', 'NOVEMBRE 1932', CX, 520, 0.15, tDisp - 0.2, { size: 60 }),
    bulle('clac', 'CLAC… ENRAYÉE !', CX, 540, tEnraye + 0.05, fin, { size: 66, width: 680 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneCamion(): SceneInput {
  const s = 'camion';
  const tCourent = at(s, 'courent');
  const tViser = at(s, 'viser');
  const fin = dureeScene(s);
  // Le camion fonce plein sud (-z → +z) ; les émeus le distancent.
  const v = 7; // vitesse du camion (unités/s)
  const zCam = (t: number) => -20 + t * v;
  const emeus = Array.from({ length: 7 }, (_, k) => {
    const x = (k - 3) * 1.6 + (k % 2) * 0.5, z0 = -14 + (k % 3) * 1.4;
    return emeu(`fuyard-${k}`, x, z0, { trajet: [[0, x, z0], [fin, x + (k % 2 ? 1.5 : -1.5), z0 + fin * (v + 2)]], vitesse: 1.5 });
  });
  const tireur = personnage3D('mitrailleur', { x: 0, y: 1.02, z: -1.2, look: SOLDAT, bras: { g: { keyframes: [kf3(0, { rotateX: -80 })] }, d: { keyframes: [kf3(0, { rotateX: -80 })] } } });
  const arme = lewis('lewis-camion', { y: 1.5, z: -0.2, tirs: [[tCourent, tCourent + 0.6], [tViser - 0.7, tViser - 0.1]] });
  const truck = camion('camion', { x: 0, z: zCam(0), keyframes: [kf3(0, { z: zCam(0) }), kf3(fin, { z: zCam(fin), easing: 'linear' })], cahots: [0, fin], children: [tireur, arme] });
  const objets = [...ferme({ sansChamps: true, seed: 15 }), truck, ...emeus];
  // Caméra en travelling sur le côté du camion.
  const cam = (t: number, o: Plan & { easing?: string } = {}) => kf(t, { targetX: 0, targetY: 1.4, targetZ: zCam(t) + 7, ...o });
  return sceneFor(s, [
    vueFerme('poursuite', objets, { targetX: 0, targetY: 1.4, targetZ: zCam(0) + 7, orbit: 150, tilt: 12, distance: 13 }, [
      cam(0, { orbit: 150, distance: 13, easing: 'linear' }),
      cam(tCourent, { orbit: 172, distance: 14, easing: 'linear' }),
      cam(fin, { orbit: 186, distance: 15, easing: 'linear' }),
    ]),
    bulle('trop-vite', 'TROP RAPIDES !', CX, 540, tCourent + 0.2, tViser - 0.3, { size: 66, width: 620 }),
    cartouche('vitesse', 'ÉMEU : JUSQU’À 50 KM/H', CX, 680, tCourent + 0.5, tViser - 0.3, { size: 40, color: '#ffffff' }),
    stampAt('rate', 'Raté', tViser, CX, 600, '#e63946', { size: 100, rotate: 8 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneBilan(): SceneInput {
  const s = 'bilan';
  const tMille = at(s, 'mille');
  const tBalles = at(s, 'balles');
  const tOiseau = at(s, 'oiseau');
  const fin = dureeScene(s);
  cue(s, tOiseau, 'stamp');
  // Les soldats épuisés, assis sur les caisses vides ; douilles par terre ; un émeu passe.
  const douilles: Object3DInput[] = Array.from({ length: 26 }, (_, k) => ({ id: `douille-${k}`, geometry: { type: 'cylinder', radiusTop: 0.05, radiusBottom: 0.05, height: 0.22, segments: 5 }, color: '#d9a632', x: +(-1.8 + (k * 0.618 % 1) * 3.6).toFixed(2), y: 0.05, z: +(0.4 + ((k * 0.37) % 1) * 1.6).toFixed(2), rotate: 90, rotateY: k * 47, outline: false }));
  const objets: Object3DInput[] = [
    ...ferme({ sansChamps: true, seed: 19 }),
    { id: 'caisse-a', geometry: { type: 'box', width: 0.8, height: 0.5, depth: 0.5 }, color: '#6b7a45', x: -0.9, y: 0.25, z: 0, shadow: true },
    { id: 'caisse-b', geometry: { type: 'box', width: 0.8, height: 0.5, depth: 0.5 }, color: '#5d6a3c', x: 0.9, y: 0.25, z: 0, shadow: true },
    personnage3D('soldat-a', { x: -0.9, y: -0.04, z: -0.25, assis: true, look: SOLDAT, tete: { keyframes: [kf3(0, { rotateX: 20 })] } }),
    personnage3D('soldat-b', { x: 0.9, y: -0.04, z: -0.25, assis: true, look: { ...SOLDAT, peau: '#f2c8a6' }, tete: { keyframes: [kf3(tOiseau, { rotateY: 0 }), kf3(tOiseau + 0.5, { rotateY: 70, easing: 'ease-in-out' })] } }),
    lewis('lewis', { x: 0, z: 1.3, rotateY: 15 }),
    ...douilles,
    emeu('passant', 6, 1.5, { trajet: [[tOiseau - 1.2, 6, 1.5], [fin, -3.5, 2.6]], vitesse: 0.5, picore: [] }),
  ];
  const FACE: Plan = { targetX: 0, targetY: 1, targetZ: 0.6, orbit: 8, tilt: 14, distance: 8 };
  const compteur = (id: string, content: string, y: number, t0: number, valeur: number, size = 92): LayerInput => ({
    type: 'text', id, content, font: FT.title, size, weight: 400,
    color: { type: 'linear', angle: 180, stops: [['#fff3a0', 0], [PT.yellow, 0.55], ['#ff9f1c', 1]] }, stroke: PT.ink, strokeWidth: 10,
    shadow: { color: 'rgba(28,20,48,0.85)', blur: 0, x: 0, y: 7 }, anchor: { x: CX, y },
    keyframes: [kf(t0 - 0.3, { value: 0, opacity: 0, scale: 0.5 }), kf(t0, { opacity: 1, scale: 1, easing: 'spring(240,13)' }), kf(t0 + 0.9, { value: valeur, easing: 'ease-out' })],
  });
  return sceneFor(s, [
    vueFerme('bilan', objets, FACE, [kf(0, { ...FACE, distance: 9 }), kf(fin, { orbit: -6, distance: 7.5, easing: 'ease-in-out' })]),
    compteur('abattus', '{value} ÉMEUS', 470, tMille, 986),
    compteur('cartouches', '{value} BALLES', 600, tBalles, 9860, 80),
    stampAt('ratio', '10 balles / oiseau', tOiseau, CX, 1140, '#e63946', { size: 70, rotate: -6 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneCitation(): SceneInput {
  const s = 'citation';
  const tChars = at(s, 'chars');
  const tLa = at(s, 'toujours');
  const fin = dureeScene(s);
  cue(s, tLa + 0.3, 'hit');
  // Le major parle ; puis une file d'émeus défile fièrement devant lui.
  const parade = Array.from({ length: 8 }, (_, k) => {
    const d = tLa - 0.3 + k * 0.28;
    return emeu(`parade-${k}`, 7, 2.2, { trajet: [[d, 7, 2.2], [d + 5.5, -8, 2.2]], vitesse: 0.6 });
  });
  const objets = [
    ...ferme({ seed: 23 }),
    personnage3D('major', { x: 0, z: -0.5, rotateY: 0, look: { ...SOLDAT, haut: '#8a7a48', coiffe: 'chapeau', coiffeCouleur: '#5b4a2e', barbe: '#6a4a2a' }, bras: { d: { keyframes: [kf3(0.2, { rotateX: 0 }), kf3(0.6, { rotateX: -90, rotate: 10, easing: 'back(2)' }), kf3(tChars - 0.2, { rotateX: -90 }), kf3(tChars + 0.2, { rotateX: -140, easing: 'back(2)' }), kf3(tLa, { rotateX: 0, rotate: 0, easing: 'ease-in-out' })] } }, tete: { keyframes: [kf3(tLa + 0.4, { rotateY: 0 }), kf3(tLa + 1, { rotateY: 75, easing: 'ease-in-out' })] } }),
    ...parade,
  ];
  const FACE: Plan = { targetX: 0, targetY: 1.4, targetZ: 0.5, orbit: 0, tilt: 6, distance: 6.5 };
  return sceneFor(s, [
    vueFerme('citation', objets, FACE, [kf(0, FACE), kf(tLa - 0.2, { distance: 6, easing: 'ease-in-out' }), kf(tLa + 0.6, { distance: 13, orbit: 10, targetY: 1.3, targetZ: 1.5, easing: 'ease-in-out' }), kf(fin, { orbit: 16, distance: 14 })]),
    bulle('citation-major', '« Ils encaissent les balles comme des chars ! »', CX, 560, 0.3, tLa, { size: 50, width: 820 }),
    cartouche('toujours-la', 'TOUJOURS LÀ', CX, 560, tLa + 0.2, fin, { size: 76 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneVerdict(): SceneInput {
  const s = 'verdict';
  const dur = A.total - seg(s).start;
  const promeneurs = Array.from({ length: 6 }, (_, k) => emeu(`promeneur-${k}`, -12 + k * 4.5, -3 + (k % 2) * 3, { rot: k * 50, picore: [0.8 + k * 0.7, 3 + k * 0.9, 6 + k * 0.5] }));
  const ORBITE: Plan = { targetX: 0, targetY: 1, targetZ: -2, orbit: 10, tilt: 24, distance: 26 };
  return verdictToon(A, s, [
    { label: 'La guerre des émeus', stamp: 'PROUVÉ', word: 'prouvée' },
    { label: 'Les émeus vainqueurs', stamp: 'DÉBATTU', word: 'débattu' },
    { label: 'Des émeus stratèges', stamp: 'LÉGENDE', word: 'légende' },
  ], [vueFerme('verdict-ferme', [...ferme({ seed: 29 }), ...promeneurs], ORBITE, [kf(0, ORBITE), kf(dur, { orbit: 45, easing: 'linear' })])]);
}

/* ───────────── Storyboard ───────────── */

export function build() {
  CUES.length = 0;
  const scenes = [sceneAccroche(), sceneContexte(), sceneRenforts(), sceneAssaut(), sceneCamion(), sceneBilan(), sceneCitation(), sceneVerdict()];
  const storyboard = episode('L’Énigme Vraie — 14 · La guerre des émeus', scenes, [...header('DOSSIER N°14 · LA GUERRE DES ÉMEUS', A.total), ...A.captions()], { fonts: [FT.title], grain: 0.03 });
  return { storyboard, narration: NARRATION, cues: A.sortedCues(), total: A.total };
}

export const fiche = () => `# 14 — La guerre des émeus (dessin animé 3D)

- **Titre (couverture)** : L'armée a perdu une guerre… contre des oiseaux
- **Durée** : ${A.total} s (> 60 s : éligible Creator Rewards)
- **Verdict** : l'opération militaire → PROUVÉ · les émeus vainqueurs → DÉBATTU · des émeus stratèges → LÉGENDE
- **Production** : moteur de motion design, calque 3D « dessin animé » (scene3d) + voix ElevenLabs + musique originale

## Script (voix)

${NARRATION.map((s) => `**[${s.start.toFixed(1)}–${s.end.toFixed(1)} s]** ${s.text.replace(/\*/g, '')}`).join('\n\n')}

## Description

\`\`\`
1932 : l'armée australienne part en guerre avec des mitrailleuses… contre 20 000 émeus. Spoiler : ça ne se passe pas comme prévu. 🔎 Sources en commentaire épinglé.
#histoirevraie #guerredesemeus #emuwar #australie #histoire #insolite #enigme #apprendresurtiktok #faitsreels
\`\`\`

## Commentaire à épingler

\`\`\`
📚 Sources : M. Johnson, « "Feathered foes": soldier settlers and Western Australia's "Emu War" of 1932 », Journal of Australian Studies 30 (2006) ; rapport du major G.P.W. Meredith (décembre 1932) ; débats de la Chambre des représentants d'Australie (novembre 1932) ; D. L. Serventy, The Emu War (1960s). Tu paries sur qui ? 👇
\`\`\`

## Points vérifiés

- Novembre-décembre 1932, district de Campion (Ouest australien) : d'anciens combattants de la Première Guerre mondiale installés comme céréaliers.
- Environ 20 000 émeus migrent vers les terres cultivées après la saison de reproduction : blé mangé et piétiné, clôtures abîmées.
- Le ministre de la Défense, Sir George Pearce, accepte d'envoyer le major G.P.W. Meredith (artillerie royale australienne), deux soldats (sergent S. McMurray, artilleur J. O'Halloran), deux mitrailleuses Lewis et 10 000 cartouches.
- Premiers tirs début novembre : les émeus se dispersent ; lors d'une embuscade près d'un barrage, une mitrailleuse s'enraye.
- Essai d'une mitrailleuse montée sur un camion : terrain trop accidenté, émeus trop rapides (jusqu'à ≈ 50 km/h), tir impossible.
- Bilan revendiqué par Meredith : 986 émeus tués pour 9 860 cartouches (10 par oiseau), plus environ 2 500 blessés qui seraient morts ensuite.
- Citation de Meredith (presse, 1932) : ces oiseaux « peuvent affronter les mitrailleuses avec l'invulnérabilité des chars ».
- Les demandes d'intervention militaire ultérieures (1934, 1943, 1948) sont refusées ; on passe à un système de primes.
- « Les émeus ont gagné » : formule populaire ; l'armée revendique des centaines d'oiseaux tués mais n'a pas atteint son objectif → DÉBATTU.
- « Émeus stratèges » : plaisanterie de l'ornithologue D. Serventy (un « commandement émeu » adoptant la guérilla) → LÉGENDE.

## Miniature

Image extraite vers 6 s (soldats et mitrailleuse face aux émeus, tampon « Défaite ») : \`miniature.jpg\`.
`;
