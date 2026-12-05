/**
 * L'Énigme Vraie — Dossier n°18 : le Vol 19 et le triangle des Bermudes (≈ 63 s), en « dessin animé 3D ».
 *
 * Verdict : cinq avions disparus → PROUVÉ ; une simple erreur de navigation → DÉBATTU ;
 * un triangle maudit → LÉGENDE.
 *
 * Décor : la base aéronavale de Fort Lauderdale (5 décembre 1945), le vol au-dessus de la mer,
 * une carte en relief Floride–Bahamas, la nuit de tempête, l'hydravion Mariner vu d'un pétrolier,
 * puis la carte du « triangle ».
 */
import type { LayerInput, Object3DInput, SceneInput } from '../../../src/types/storyboard.ts';
import { CX, H, W, X, atelier, episode, gradient, header, kf, stampAt, type AudioCueType, type Segment } from '../charte.ts';
import {
  FT, HABILLAGE_TOON, PT, brume3D, bulle, cartouche, flash, kf3, mer3D, monde3D, nocturne, nuage3D, personnage3D, projette,
  sol3D, titreToon, verdictToon, type Look, type Plan,
} from '../toon.ts';

export const ID = '18_vol-19';

/* ───────────── Narration ───────────── */
export const NARRATION: Segment[] = [
  { id: 'accroche', start: 0, end: 7.4, text: '5 décembre 1945, Floride. Cinq avions de la marine américaine décollent pour un vol d’entraînement. Aucun ne *reviendra*.' },
  { id: 'equipage', start: 7.4, end: 15.6, text: 'Quatorze aviateurs. À leur tête, un instructeur expérimenté, le lieutenant Charles Taylor. La mission : un simple exercice de *navigation*.' },
  { id: 'compas', start: 15.6, end: 22.8, text: 'Mais en vol, Taylor se croit perdu. À la radio, on l’entend : « Mes deux compas sont en *panne*. »' },
  { id: 'erreur', start: 22.8, end: 31.4, text: 'Il se croit au sud de la Floride. En réalité, il est au-dessus des Bahamas… et il guide ses élèves vers le *large*.' },
  { id: 'nuit', start: 31.4, end: 38.8, text: 'La nuit tombe, la mer se creuse, le carburant s’épuise. Dernier message capté vers dix-neuf heures. Puis plus *rien*.' },
  { id: 'secours', start: 38.8, end: 47, text: 'Un hydravion part à leur recherche avec treize hommes. Un pétrolier voit une boule de feu… L’hydravion disparaît *aussi*.' },
  { id: 'triangle', start: 47, end: 54.2, text: 'Aucune épave retrouvée. Dix-neuf ans plus tard, un magazine invente un nom pour cette zone : le *triangle des Bermudes*.' },
  { id: 'verdict', start: 54.2, end: 62.4, text: 'Cinq avions disparus : *prouvé*. Une simple erreur de navigation : *débattu*. Un triangle maudit : *légende*. Et toi, tu y crois ?' },
];

const A = atelier(NARRATION, 63, { habillage: HABILLAGE_TOON });
export const applyVoice = A.applyVoice;
const { seg, at, sceneFor } = A;
const CUES = A.cues;
const cue = (id: string, tLocal: number, type: AudioCueType) => CUES.push({ t: +(seg(id).start + tLocal).toFixed(3), type });
const dureeScene = (id: string) => seg(id).end - seg(id).start + X;

/* ───────────── Avions & navires ───────────── */

const BLEU_NAVY = '#47678a', MOTEUR = '#3a3f45', VITRE = '#bfe6ff';

/** Étoile à cinq branches (points d'un prisme). */
const ptsEtoile = (R: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
    return [+(Math.cos(a) * rr).toFixed(3), +(Math.sin(a) * rr).toFixed(3)];
  }).flat();

/** Cocarde de l'US Navy (disque bleu, étoile blanche), à plat, face vers +y. */
const insigne = (id: string, o: Partial<Object3DInput> = {}): Object3DInput => ({
  id, ...o,
  children: [
    { id: `${id}-disque`, geometry: { type: 'cylinder', radiusTop: 0.5, radiusBottom: 0.5, height: 0.03, segments: 14 }, color: '#1f3a6a', outline: false, depthBias: -0.1 },
    { id: `${id}-etoile`, geometry: { type: 'prism', points: ptsEtoile(0.44, 0.18), depth: 0.03 }, color: '#ffffff', rotateX: -90, y: 0.025, outline: false, depthBias: -0.2 },
  ],
});

/**
 * Bombardier-torpilleur (TBM Avenger), nez vers +z ; longueur ≈ 6,3, envergure 8,4.
 * `train` : roues sorties (au sol, origine ≈ 1,4 au-dessus du sol).
 */
function avenger(id: string, o: Partial<Object3DInput> & { train?: boolean; helice?: Partial<Object3DInput>; feux?: boolean } = {}): Object3DInput {
  const { train, helice, feux, ...rest } = o;
  const roue = (k: string, x: number, z: number, r: number, h: number): Object3DInput[] => [
    { id: `${id}-jambe-${k}`, geometry: { type: 'box', width: 0.12, height: h, depth: 0.12 }, color: MOTEUR, x, y: -0.25 - h / 2, z },
    { id: `${id}-roue-${k}`, geometry: { type: 'cylinder', radiusTop: r, radiusBottom: r, height: 0.22, segments: 10 }, color: '#222222', x, y: -0.25 - h, z, rotate: 90 },
  ];
  return {
    id, ...rest,
    children: [
      { id: `${id}-fuselage`, geometry: { type: 'cylinder', radiusTop: 0.62, radiusBottom: 0.28, height: 5.6, segments: 10 }, color: BLEU_NAVY, rotateX: 90, z: -0.4 },
      { id: `${id}-capot`, geometry: { type: 'cylinder', radiusTop: 0.6, radiusBottom: 0.68, height: 0.7, segments: 12 }, color: MOTEUR, rotateX: 90, z: 2.6 },
      { id: `${id}-moyeu`, geometry: { type: 'sphere', radius: 0.22, detail: 0 }, color: MOTEUR, z: 3.05 },
      { id: `${id}-helice`, geometry: { type: 'cylinder', radiusTop: 1.3, radiusBottom: 1.3, height: 0.02, segments: 16 }, color: '#e8eef2', opacity: 0.35, outline: false, rotateX: 90, z: 3.0, ...(helice ?? {}) },
      { id: `${id}-verriere`, geometry: { type: 'box', width: 0.62, height: 0.5, depth: 2.6 }, color: VITRE, y: 0.62, z: 0.5 },
      { id: `${id}-tourelle`, geometry: { type: 'sphere', radius: 0.38, detail: 1 }, color: VITRE, y: 0.62, z: -0.95 },
      { id: `${id}-aile`, geometry: { type: 'box', width: 8.4, height: 0.16, depth: 1.6 }, color: BLEU_NAVY, y: -0.2, z: 0.7 },
      { id: `${id}-stab`, geometry: { type: 'box', width: 3.2, height: 0.1, depth: 0.8 }, color: BLEU_NAVY, y: 0.05, z: -2.9 },
      { id: `${id}-derive`, geometry: { type: 'box', width: 0.1, height: 1.3, depth: 1.0 }, color: BLEU_NAVY, y: 0.7, z: -2.9 },
      insigne(`${id}-ins-g`, { x: -2.9, y: -0.1, z: 0.7 }),
      insigne(`${id}-ins-d`, { x: 2.9, y: -0.1, z: 0.7 }),
      insigne(`${id}-ins-flanc-g`, { x: -0.42, z: -1.4, rotate: 90, scale: 0.6 }),
      insigne(`${id}-ins-flanc-d`, { x: 0.42, z: -1.4, rotate: -90, scale: 0.6 }),
      ...(train ? [...roue('g', -1.4, 1.0, 0.42, 0.75), ...roue('d', 1.4, 1.0, 0.42, 0.75), ...roue('q', 0, -2.9, 0.18, 0.2)] : []),
      ...(feux
        ? [['g', -4.25, '#ff4a4a'], ['d', 4.25, '#5dff8a']].map(([c, x, col]): Object3DInput => ({ id: `${id}-feu-${c}`, geometry: { type: 'sphere', radius: 0.32, detail: 0 }, color: col as string, emissive: true, outline: false, x: x as number, y: -0.2, z: 0.7 }))
            .concat([{ id: `${id}-feu-queue`, geometry: { type: 'sphere', radius: 0.26, detail: 0 }, color: '#fff6dc', emissive: true, outline: false, y: 1.4, z: -3.2 }, { id: `${id}-cockpit-lueur`, geometry: { type: 'box', width: 0.5, height: 0.3, depth: 1.4 }, color: '#ffd98a', emissive: true, outline: false, y: 0.72, z: 0.9, depthBias: -0.1 }])
        : []),
    ],
  };
}

/** Hydravion de patrouille (PBM Mariner), nez vers +z ; ailes en mouette, deux moteurs, double dérive. */
function mariner(id: string, o: Partial<Object3DInput> = {}): Object3DInput {
  const cote = (s: number): Object3DInput[] => [
    { id: `${id}-aile-int-${s}`, geometry: { type: 'box', width: 3.2, height: 0.25, depth: 2.2 }, color: BLEU_NAVY, x: s * 1.5, y: 1.6, z: 0.6, rotate: s * 25 },
    { id: `${id}-aile-ext-${s}`, geometry: { type: 'box', width: 7, height: 0.22, depth: 1.8 }, color: BLEU_NAVY, x: s * 6.3, y: 2.3, z: 0.6 },
    { id: `${id}-moteur-${s}`, geometry: { type: 'cylinder', radiusTop: 0.5, radiusBottom: 0.4, height: 2.6, segments: 10 }, color: BLEU_NAVY, rotateX: 90, x: s * 2.9, y: 2.0, z: 1.1 },
    { id: `${id}-helice-${s}`, geometry: { type: 'cylinder', radiusTop: 1.3, radiusBottom: 1.3, height: 0.02, segments: 16 }, color: '#e8eef2', opacity: 0.3, outline: false, rotateX: 90, x: s * 2.9, y: 2.0, z: 2.45 },
    { id: `${id}-echappement-${s}`, geometry: { type: 'sphere', radius: 0.22, detail: 0 }, color: '#ffb347', emissive: true, outline: false, x: s * 2.9, y: 2.0, z: -0.25 },
    { id: `${id}-flotteur-${s}`, geometry: { type: 'box', width: 0.45, height: 0.45, depth: 1.6 }, color: '#c9d4dc', x: s * 8.6, y: 1.1, z: 0.6 },
    { id: `${id}-mat-flotteur-${s}`, geometry: { type: 'box', width: 0.1, height: 1, depth: 0.1 }, color: BLEU_NAVY, x: s * 8.6, y: 1.7, z: 0.6 },
    { id: `${id}-derive-${s}`, geometry: { type: 'box', width: 0.14, height: 2.2, depth: 1.4 }, color: BLEU_NAVY, x: s * 2.6, y: 2.6, z: -4.7 },
  ];
  return {
    id, ...o,
    children: [
      { id: `${id}-coque`, geometry: { type: 'box', width: 1.7, height: 1.8, depth: 9 }, color: BLEU_NAVY },
      { id: `${id}-carene`, geometry: { type: 'box', width: 1.6, height: 0.5, depth: 8.6 }, color: '#c9d4dc', y: -1.05 },
      { id: `${id}-nez`, geometry: { type: 'sphere', radius: 0.9, detail: 1 }, color: BLEU_NAVY, z: 4.5, scaleZ: 1.5 },
      { id: `${id}-cockpit`, geometry: { type: 'box', width: 1.3, height: 0.45, depth: 1.4 }, color: VITRE, y: 1.0, z: 3.2 },
      { id: `${id}-queue`, geometry: { type: 'box', width: 1, height: 1.2, depth: 2.6 }, color: BLEU_NAVY, y: 0.6, z: -5.6 },
      { id: `${id}-stab`, geometry: { type: 'box', width: 5.4, height: 0.18, depth: 1.3 }, color: BLEU_NAVY, y: 1.5, z: -4.7 },
      insigne(`${id}-ins`, { x: 6.5, y: 2.42, z: 0.6, scale: 1.4 }),
      ...cote(-1), ...cote(1),
    ],
  };
}

/** Pétrolier ; proue vers +z, lumières de passerelle allumées (scène de nuit). */
function petrolier(id: string, o: Partial<Object3DInput> = {}): Object3DInput {
  return {
    id, ...o,
    children: [
      { id: `${id}-coque`, geometry: { type: 'box', width: 4, height: 2.4, depth: 24 }, color: '#3a3f46', y: 1.2 },
      { id: `${id}-proue`, geometry: { type: 'box', width: 2.85, height: 2.4, depth: 2.85 }, color: '#3a3f46', y: 1.2, z: 12, rotateY: 45 },
      { id: `${id}-flottaison`, geometry: { type: 'box', width: 4.05, height: 0.5, depth: 24.05 }, color: '#8a2a22', y: 0.25, depthBias: -0.05 },
      { id: `${id}-conduite`, geometry: { type: 'box', width: 0.3, height: 0.3, depth: 16 }, color: '#8a8f96', y: 2.55, z: 1 },
      { id: `${id}-chateau`, geometry: { type: 'box', width: 3.6, height: 3, depth: 4 }, color: '#e8e4dc', y: 3.9, z: -8.5 },
      { id: `${id}-hublots`, geometry: { type: 'box', width: 3, height: 0.5, depth: 0.04 }, color: '#ffe9a0', emissive: true, outline: false, y: 4.6, z: -6.48, depthBias: -0.2 },
      { id: `${id}-cheminee`, geometry: { type: 'cylinder', radiusTop: 0.6, radiusBottom: 0.6, height: 2, segments: 10 }, color: '#2a2a2a', y: 6.3, z: -10 },
      { id: `${id}-mat`, geometry: { type: 'box', width: 0.15, height: 3, depth: 0.15 }, color: '#8a8f96', y: 3.9, z: 9 },
      { id: `${id}-feu`, geometry: { type: 'sphere', radius: 0.22, detail: 0 }, color: '#fff3a0', emissive: true, outline: false, y: 5.5, z: 9 },
    ],
  };
}

/** Formation en V (5 avions) ; `cap` en degrés (rotateY), `ecart` entre appareils. */
function formation(prefix: string, o: { x?: number; y?: number; z?: number; cap?: number; ecart?: number; echelle?: number; avion?: (k: number) => Partial<Object3DInput>; keyframes?: Object3DInput['keyframes'] } = {}): Object3DInput {
  const e = o.ecart ?? 7;
  const places = [[0, 0], [-1, -1], [1, -1], [-2, -2], [2, -2]];
  return {
    id: prefix, x: o.x ?? 0, y: o.y ?? 0, z: o.z ?? 0, rotateY: o.cap ?? 0, ...(o.keyframes ? { keyframes: o.keyframes } : {}),
    children: places.map(([lat, arr], k) => avenger(`${prefix}-${k}`, { x: lat! * e, z: arr! * e * 0.9, scale: o.echelle ?? 1, ...(o.avion?.(k) ?? {}) })),
  };
}

/* ───────────── Cartes en relief ───────────── */

type LL = [number, number][];
/** Longitude/latitude → plan de la carte (x vers l'est, −z vers le nord), `k` unités par degré. */
const geo = (lon: number, lat: number, k: number) => ({ x: +((lon + 80.1) * k).toFixed(2), z: +(-(lat - 26.1) * k * 1.1).toFixed(2) });
const terre = (id: string, ll: LL, k: number, o: { couleur?: string; h?: number; bias?: number; echelle?: number; contour?: boolean } = {}): Object3DInput => {
  const cx = ll.reduce((a, p) => a + p[0], 0) / ll.length, cy = ll.reduce((a, p) => a + p[1], 0) / ll.length;
  const e = o.echelle ?? 1;
  const pts = ll.flatMap(([lon, lat]) => [+((cx + (lon - cx) * e + 80.1) * k).toFixed(2), +((cy + (lat - cy) * e - 26.1) * k * 1.1).toFixed(2)]);
  const h = o.h ?? 0.4;
  return { id, geometry: { type: 'prism', points: pts, depth: h }, color: o.couleur ?? '#8fbf5a', rotateX: -90, y: h / 2, ground: true, depthBias: o.bias ?? 0, ...(o.contour === false ? { outline: false } : {}) };
};

const CONTINENT: LL = [
  [-80.6, 28.4], [-80.4, 27.5], [-80.05, 26.7], [-80.1, 26.1], [-80.15, 25.75], [-80.4, 25.2], [-80.9, 25.15], [-81.15, 25.35],
  [-81.75, 26.1], [-82.2, 26.9], [-82.7, 27.6], [-82.8, 28.4], [-83.6, 29.2], [-84.3, 30.0], [-85.5, 30.1], [-87.5, 30.3], [-89, 30.3],
  [-89, 45], [-70, 45], [-70, 41.7], [-72, 41], [-74, 39.5], [-76, 37], [-75.5, 35.2], [-76.5, 34.6], [-77.9, 33.9], [-79.2, 33.2],
  [-80.4, 32.4], [-81.1, 31.8], [-81.4, 30.4], [-81.2, 29.5], [-80.9, 28.9],
];
const CUBA: LL = [[-84.95, 21.85], [-83, 22.9], [-81, 23.15], [-79.5, 22.6], [-77.5, 21.8], [-75.6, 21.0], [-74.15, 20.25], [-74.9, 20.0], [-77.7, 19.85], [-78.5, 21.0], [-80.5, 21.9], [-82.5, 22.2], [-84, 21.9]];
const HISPANIOLA: LL = [[-74.45, 19.9], [-72.8, 19.95], [-71.7, 19.85], [-69.9, 19.65], [-68.35, 18.6], [-69.9, 18.4], [-71.4, 17.6], [-72.8, 18.1], [-74.4, 18.4]];
const PORTO_RICO: LL = [[-67.25, 18.5], [-65.6, 18.4], [-65.6, 18.0], [-67.2, 17.95]];
const JAMAIQUE: LL = [[-78.35, 18.4], [-76.2, 18.2], [-76.4, 17.85], [-78.2, 18.0]];
const AMERIQUE_SUD: LL = [[-82, 9], [-77, 8.7], [-75, 11], [-71.5, 12.3], [-68, 10.6], [-62, 10.6], [-60, 8], [-60, 2], [-82, 2]];
const BAHAMAS: Record<string, LL> = {
  'grand-bahama': [[-79.0, 26.7], [-78.6, 26.75], [-78.1, 26.7], [-77.85, 26.6], [-78.2, 26.5], [-78.7, 26.5], [-79.0, 26.55]],
  abaco: [[-77.75, 26.95], [-77.2, 26.9], [-77.0, 26.6], [-77.05, 26.2], [-77.2, 25.85], [-77.4, 26.05], [-77.25, 26.5], [-77.55, 26.8]],
  andros: [[-78.0, 25.2], [-77.7, 25.0], [-77.6, 24.5], [-77.8, 24.1], [-78.2, 24.2], [-78.35, 24.7], [-78.25, 25.1]],
  eleuthera: [[-76.7, 25.55], [-76.2, 25.3], [-76.1, 24.7], [-76.3, 24.8], [-76.5, 25.2]],
  berry: [[-77.9, 25.75], [-77.7, 25.7], [-77.75, 25.45], [-77.9, 25.5]],
  bimini: [[-79.32, 25.78], [-79.24, 25.78], [-79.24, 25.65], [-79.32, 25.65]],
  'great-sale': [[-78.3, 27.05], [-78.1, 27.05], [-78.1, 26.95], [-78.3, 26.95]],
  providence: [[-77.55, 25.08], [-77.25, 25.08], [-77.25, 24.98], [-77.55, 24.98]],
};
const KEYS: [number, number][] = [[-80.45, 25.1], [-80.65, 24.95], [-80.9, 24.8], [-81.2, 24.7], [-81.5, 24.65], [-81.8, 24.56]];

/** Carte en relief (mer, continent, Caraïbes, Bahamas et leurs bancs clairs). */
function carte(k: number, o: { caraibes?: boolean; keys?: boolean } = {}): Object3DInput[] {
  const h = 0.04 * k;
  const out: Object3DInput[] = [
    mer3D('ocean', { taille: k >= 5 ? 400 : 240, teinte: '#2f7fc1', x: 6 * k }),
    terre('continent', CONTINENT, k, { h }),
    terre('cuba', CUBA, k, { h }),
  ];
  for (const [nom, ll] of Object.entries(BAHAMAS)) {
    out.push(terre(`banc-${nom}`, ll, k, { couleur: '#8fe3ec', h: h * 0.3, bias: 30, echelle: 1.9, contour: false }));
    out.push(terre(`ile-${nom}`, ll, k, { couleur: '#e6d49a', h }));
  }
  if (o.keys) KEYS.forEach(([lon, lat], i) => out.push(terre(`key-${i}`, [[lon - 0.1, lat + 0.04], [lon + 0.1, lat + 0.06], [lon + 0.1, lat - 0.04], [lon - 0.1, lat - 0.05]], k, { couleur: '#e6d49a', h })));
  if (o.caraibes) out.push(terre('hispaniola', HISPANIOLA, k, { h }), terre('porto-rico', PORTO_RICO, k, { h }), terre('jamaique', JAMAIQUE, k, { h }), terre('amerique-sud', AMERIQUE_SUD, k, { h }));
  return out;
}

/** Épingle de carte (pointe au sol). */
const epingle = (id: string, p: { x: number; z: number }, couleur: string, o: Partial<Object3DInput> = {}): Object3DInput => ({
  id, x: p.x, z: p.z, ...o,
  children: [
    { id: `${id}-pointe`, geometry: { type: 'cone', radius: 0.9, height: 3, segments: 8 }, color: couleur, y: 1.5, rotateX: 180 },
    { id: `${id}-tete`, geometry: { type: 'sphere', radius: 1.3, detail: 1 }, color: couleur, y: 3.6 },
  ],
});

/** Tirets le long d'une ligne brisée, qui apparaissent de t0 à t1 ; flèche au bout si demandé. */
function tirets(id: string, pts: { x: number; z: number }[], t0: number, t1: number, o: { couleur?: string; y?: number; largeur?: number; pas?: number; plein?: boolean; fleche?: boolean } = {}): Object3DInput[] {
  const pas = o.pas ?? 2, y = o.y ?? 0.6, larg = o.largeur ?? 0.6;
  const segs = pts.slice(1).map((b, i) => ({ a: pts[i]!, b, L: Math.hypot(b.x - pts[i]!.x, b.z - pts[i]!.z) }));
  const total = segs.reduce((s, g) => s + g.L, 0);
  const out: Object3DInput[] = [];
  let parcouru = 0, n = 0;
  for (const g of segs) {
    const cap = (Math.atan2(g.b.x - g.a.x, g.b.z - g.a.z) * 180) / Math.PI;
    for (let s = pas / 2; s < g.L; s += pas) {
      const u = s / g.L, t = t0 + ((t1 - t0) * (parcouru + s)) / total;
      out.push({
        id: `${id}-${n++}`, geometry: { type: 'box', width: larg, height: 0.15, depth: pas * (o.plein ? 1.02 : 0.55) }, color: o.couleur ?? '#ffffff', outline: false,
        x: +(g.a.x + (g.b.x - g.a.x) * u).toFixed(2), y, z: +(g.a.z + (g.b.z - g.a.z) * u).toFixed(2), rotateY: +cap.toFixed(1),
        keyframes: [kf3(t - 0.01, { scale: 0 }), kf3(t, { scale: 1 })],
      });
    }
    parcouru += g.L;
  }
  if (o.fleche) {
    const g = segs[segs.length - 1]!;
    const cap = (Math.atan2(g.b.x - g.a.x, g.b.z - g.a.z) * 180) / Math.PI;
    out.push({
      id: `${id}-fleche`, x: g.b.x, y, z: g.b.z, rotateY: +cap.toFixed(1), keyframes: [kf3(t1 - 0.01, { scale: 0 }), kf3(t1 + 0.25, { scale: 1, easing: 'back(2)' })],
      children: [{ id: `${id}-fleche-cone`, geometry: { type: 'cone', radius: larg * 2.6, height: larg * 4, segments: 3 }, color: o.couleur ?? '#ffffff', rotateX: 90, scaleY: 1, outline: false }],
    });
  }
  return out;
}

/** Étiquette de carte (texte blanc encré). */
const etiquette = (id: string, content: string, p: { x: number; y: number }, t0: number, t1: number, o: { size?: number; color?: string } = {}): LayerInput => ({
  type: 'text', id, content, font: FT.title, size: o.size ?? 44, weight: 400, color: o.color ?? '#ffffff', stroke: PT.ink, strokeWidth: 8, anchor: { x: p.x, y: p.y },
  keyframes: [kf(t0, { opacity: 0, scale: 0.6 }), kf(t0 + 0.3, { opacity: 1, scale: 1, easing: 'back(1.6)' }), kf(t1 - 0.2, { opacity: 1 }), kf(t1, { opacity: 0, easing: 'ease-in' })],
});

/* ───────────── Décors ───────────── */

const ciel = (id: string, stops: [string, number][]): LayerInput => ({ type: 'path', id, shape: { type: 'rect', x: 0, y: 0, width: W, height: H }, fill: gradient(180, ...stops) });
const JOUR: [string, number][] = [[PT.skyTop, 0], [PT.skyMid, 0.42], [PT.horizon, 1]];
const COUCHANT: [string, number][] = [['#3a3a7a', 0], ['#c0607a', 0.45], ['#ffb36b', 0.75], ['#ffd9a0', 1]];
const AVIATEUR: Look = { haut: '#7a5232', bas: '#a8946a', coiffe: 'bonnet', coiffeCouleur: '#5a3a22', barbe: false };
const TAYLOR: Look = { haut: '#5a3a22', bas: '#a8946a', coiffe: 'cheveux', cheveux: '#3a2a1a', barbe: false };

/** Palmier ; origine au pied. */
function palmier(id: string, x: number, z: number, h: number, inclinaison = 8): Object3DInput {
  return {
    id, x, z, rotate: inclinaison, shadow: true,
    children: [
      { id: `${id}-tronc`, geometry: { type: 'cylinder', radiusTop: 0.16, radiusBottom: 0.26, height: h, segments: 6 }, color: '#9a7a52', y: h / 2 },
      ...Array.from({ length: 6 }, (_, k): Object3DInput => ({
        id: `${id}-palme-${k}`, y: h, rotateY: k * 60,
        children: [{ id: `${id}-feuille-${k}`, geometry: { type: 'box', width: 0.5, height: 0.08, depth: 2.6 }, color: '#3f9a4a', z: 1.2, rotateX: 22 }],
      })),
    ],
  };
}

/** Base aéronavale : piste, hangar, tour de contrôle, palmiers. */
function baseAeronavale(): Object3DInput[] {
  return [
    sol3D('sol', 3, { size: 200, height: 0.15, color: '#9ccf6a' }),
    { id: 'piste', geometry: { type: 'box', width: 120, height: 0.06, depth: 14 }, color: '#6f7377', x: -5, y: 0.03, ground: true, depthBias: -20 },
    ...Array.from({ length: 14 }, (_, k): Object3DInput => ({ id: `ligne-${k}`, geometry: { type: 'box', width: 3, height: 0.02, depth: 0.35 }, color: '#f4f1e8', x: -60 + k * 8, y: 0.07, ground: true, depthBias: -25, outline: false })),
    { id: 'tarmac', geometry: { type: 'box', width: 50, height: 0.05, depth: 22 }, color: '#8a8e92', x: -20, y: 0.025, z: -18, ground: true, depthBias: -15 },
    { id: 'hangar', geometry: { type: 'box', width: 22, height: 8, depth: 14 }, color: '#c9c2b0', x: -30, y: 4, z: -30 },
    { id: 'hangar-toit', geometry: { type: 'prism', points: [-11.5, 0, 11.5, 0, 0, 3], depth: 15 }, color: '#8f969c', x: -30, y: 8, z: -30 },
    { id: 'hangar-porte', geometry: { type: 'box', width: 16, height: 6.5, depth: 0.1 }, color: '#3a3f46', x: -30, y: 3.25, z: -22.95, depthBias: -0.3, outline: false },
    { id: 'tour', geometry: { type: 'box', width: 3, height: 10, depth: 3 }, color: '#e8e4dc', x: -2, y: 5, z: -26 },
    { id: 'tour-vigie', geometry: { type: 'box', width: 4, height: 2, depth: 4 }, color: VITRE, x: -2, y: 11, z: -26 },
    { id: 'tour-toit', geometry: { type: 'box', width: 4.6, height: 0.4, depth: 4.6 }, color: '#c0603a', x: -2, y: 12.2, z: -26 },
    { id: 'manche', geometry: { type: 'cone', radius: 0.5, height: 2, segments: 6 }, color: '#ff9f1c', x: 8, y: 6, z: -24, rotate: 80 },
    { id: 'manche-mat', geometry: { type: 'box', width: 0.12, height: 6, depth: 0.12 }, color: '#8a8f96', x: 9, y: 3, z: -24 },
    ...[[-44, -14], [-12, -16], [14, -20], [26, -14], [-50, -40], [-20, -44], [10, -42], [32, -38]].map(([x, z], k) => palmier(`palmier-${k}`, x!, z!, 6 + (k % 3), k % 2 ? 8 : -8)),
  ];
}

/** Pluie (traits obliques qui défilent en boucle). */
function pluie(id: string, duree: number, seed = 3): LayerInput {
  let a = seed;
  const rnd = () => ((a = (a * 16807) % 2147483647) / 2147483647);
  const d = Array.from({ length: 170 }, () => `M${Math.round(rnd() * (W + 300)) - 150},${Math.round(rnd() * (H + 500)) - 500} l-14,46`).join(' ');
  const P = 0.35;
  const n = Math.ceil(duree / P) + 1;
  return {
    type: 'path', id, d, fill: 'none', stroke: 'rgba(200,220,255,0.45)', strokeWidth: 4,
    keyframes: Array.from({ length: n }, (_, k) => [kf(k * P, { y: 0, x: 0 }), kf(k * P + P - 0.001, { y: 500, x: -150, easing: 'linear' })]).flat(),
  };
}

/* ───────────── Scènes ───────────── */

function sceneAccroche(): SceneInput {
  const s = 'accroche';
  const tDec = at(s, 'décollent');
  const tRev = at(s, 'reviendra');
  const fin = dureeScene(s);
  cue(s, tDec, 'whoosh');
  cue(s, tRev, 'stamp');
  const avions = [0, 1, 2, 3, 4].map((k) => {
    const x0 = -12 - k * 9, z0 = k === 0 ? 0 : k % 2 ? -2.5 : 2.5, t0 = Math.max(0.2, tDec - 2.4) + k * 0.5;
    return {
      id: `vol-${k}`, x: x0, y: 1.4 * 1.6, z: z0, rotateY: 90,
      keyframes: [kf3(t0, { x: x0, y: 2.24 }), kf3(t0 + 2.4, { x: x0 + 28, y: 2.24, easing: 'ease-in' }), kf3(t0 + 7, { x: x0 + 110, y: 22, easing: 'linear' })],
      children: [avenger(`avion-${k}`, { train: true, scale: 1.6, keyframes: [kf3(t0 + 2.2, { rotateX: 0 }), kf3(t0 + 3, { rotateX: -10, easing: 'ease-in-out' })] })],
    } satisfies Object3DInput;
  });
  const objets: Object3DInput[] = [...baseAeronavale(), ...avions];
  const ALIGNES: Plan = { targetX: -28, targetY: 2, targetZ: 0, orbit: 50, tilt: 6, distance: 36 };
  return sceneFor(s, [
    ciel('ciel', JOUR),
    monde3D('base', objets, ALIGNES, [
      kf(0, ALIGNES),
      kf(Math.max(0.4, tDec - 0.3), { targetX: -4, targetY: 2.5, targetZ: 0, orbit: 40, tilt: 6, distance: 34, easing: 'ease-in-out' }),
      kf(tDec + 1.5, { targetX: 20, targetY: 7, targetZ: 0, orbit: 10, tilt: 4, distance: 40, easing: 'ease-in-out' }),
      kf(tRev - 0.3, { targetX: 35, targetY: 10, targetZ: 0, orbit: -60, tilt: 6, distance: 50, easing: 'ease-in-out' }),
      kf(fin, { targetX: 45, targetY: 13, targetZ: 0, orbit: -62, tilt: 5, distance: 52 }),
    ], { fog: { color: PT.horizon, near: 60, far: 200 } }),
    {
      type: 'group', id: 'titres',
      keyframes: [kf(Math.max(0.5, tDec - 0.6), { opacity: 1, y: 0 }), kf(Math.max(0.9, tDec - 0.2), { opacity: 0, y: -60, easing: 'ease-in' })],
      layers: [titreToon('date', '5 DÉC. 1945', 560, 150, 0.1), titreToon('lieu', 'FLORIDE', 700, 80, 0.6, { color: PT.white })],
    },
    cartouche('avions-c', '5 AVIONS · 14 HOMMES', CX, 520, tDec, tRev - 0.1, { size: 56 }),
    stampAt('disparus', 'Disparus', tRev, CX, 520, '#e63946', { size: 130, rotate: -8 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneEquipage(): SceneInput {
  const s = 'equipage';
  const tQuatorze = at(s, 'quatorze');
  const tTaylor = at(s, 'taylor');
  const tNav = at(s, 'navigation');
  const fin = dureeScene(s);
  cue(s, tNav, 'hit');
  const aviateurs = Array.from({ length: 14 }, (_, k) => personnage3D(`aviateur-${k}`, {
    x: -6 + (k % 7) * 2, z: k < 7 ? 2 : 0.4, rotateY: 0, look: { ...AVIATEUR, coiffeCouleur: k % 3 ? '#5a3a22' : '#3a2a1a' },
    keyframes: [kf3(Math.max(0, tQuatorze - 0.2) + (k % 7) * 0.05, { scale: 0 }), kf3(tQuatorze + 0.25 + (k % 7) * 0.05, { scale: 1, easing: 'back(2)' })],
  }));
  const objets: Object3DInput[] = [
    ...baseAeronavale().filter((o) => !(o.id ?? '').startsWith('palmier-') || o.id === 'palmier-1'),
    ...[-12, 0, 12].map((x, k) => avenger(`gare-${k}`, { x, y: 1.4 * 1.6, z: -9, rotateY: 0, train: true, scale: 1.6, helice: { opacity: 0 } })),
    ...aviateurs,
    personnage3D('taylor', { x: 0, z: 5.2, rotateY: 0, look: TAYLOR, bras: { d: { keyframes: [kf3(tNav - 0.3, { rotateX: 0 }), kf3(tNav, { rotateX: -110, rotate: 20, easing: 'back(2)' })] } } }),
    { id: 'carte-main', geometry: { type: 'box', width: 0.6, height: 0.8, depth: 0.04 }, color: '#fff6dc', x: 0.35, y: 1.5, z: 5.9, keyframes: [kf3(tNav - 0.01, { scale: 0 }), kf3(tNav + 0.2, { scale: 1, easing: 'back(2)' })] },
  ];
  const LARGE: Plan = { targetX: 0, targetY: 2.6, targetZ: -2, orbit: 0, tilt: 9, distance: 38 };
  const PORTRAIT: Plan = { targetX: 0.2, targetY: 1.5, targetZ: 5.2, orbit: 12, tilt: 5, distance: 7.5 };
  return sceneFor(s, [
    ciel('ciel', JOUR),
    monde3D('tarmac', objets, LARGE, [
      kf(0, { ...LARGE, distance: 44 }),
      kf(tTaylor - 0.5, { ...LARGE, easing: 'ease-out' }),
      kf(tTaylor + 0.3, { ...PORTRAIT, easing: 'ease-in-out' }),
      kf(fin, { ...PORTRAIT, distance: 6.8 }),
    ], { fog: { color: PT.horizon, near: 60, far: 200 } }),
    cartouche('quatorze-c', '14 AVIATEURS', CX, 520, tQuatorze, tTaylor - 0.1, { size: 64 }),
    cartouche('taylor-c', 'LT CHARLES TAYLOR', CX, 470, tTaylor + 0.2, tNav - 0.1, { size: 64 }),
    cartouche('heures', 'INSTRUCTEUR · 2 500 H DE VOL', CX, 590, tTaylor + 0.5, tNav - 0.1, { size: 40, color: '#ffffff' }),
    cartouche('nav-c', 'EXERCICE DE NAVIGATION N°1', CX, 500, tNav, fin, { size: 50 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/** Boussole 2D affolée (cadran + aiguille qui tourne au hasard). */
function boussole(id: string, x: number, y: number, t0: number, t1: number): LayerInput {
  const r = 170;
  const angles = [0, 50, -40, 130, -70, 210, 95, 300, 160, 400, 250, 520];
  const lettre = (l: string, dx: number, dy: number): LayerInput => ({ type: 'text', id: `${id}-${l}`, content: l, font: FT.title, size: 46, weight: 400, color: PT.ink, anchor: { x: x + dx, y: y + dy } });
  return {
    type: 'group', id, pivot: { x, y },
    keyframes: [kf(t0, { scale: 0, opacity: 0 }), kf(t0 + 0.05, { opacity: 1, easing: 'linear' }), kf(t0 + 0.45, { scale: 1, easing: 'spring(240,12)' }), kf(t1 - 0.2, { opacity: 1 }), kf(t1, { opacity: 0, easing: 'ease-in' })],
    layers: [
      { type: 'path', id: `${id}-boitier`, shape: { type: 'circle', cx: x, cy: y, r: r + 26 }, fill: '#b8862a', stroke: PT.ink, strokeWidth: 9, shadow: { color: 'rgba(30,20,60,0.4)', blur: 0, x: 0, y: 12 } },
      { type: 'path', id: `${id}-cadran`, shape: { type: 'circle', cx: x, cy: y, r }, fill: '#fff6dc', stroke: PT.ink, strokeWidth: 6 },
      lettre('N', 0, -r + 42), lettre('S', 0, r - 38), lettre('E', r - 40, 2), lettre('O', -r + 40, 2),
      {
        type: 'group', id: `${id}-aiguille`, pivot: { x, y },
        keyframes: angles.map((a, k) => kf(t0 + k * 0.45, { rotate: a, easing: 'ease-in-out' })),
        layers: [
          { type: 'path', id: `${id}-nord`, shape: { type: 'polygon', points: [[x, y - r + 70], [x + 22, y], [x - 22, y]] }, fill: '#e63946', stroke: PT.ink, strokeWidth: 5 },
          { type: 'path', id: `${id}-sud`, shape: { type: 'polygon', points: [[x, y + r - 70], [x + 22, y], [x - 22, y]] }, fill: '#ffffff', stroke: PT.ink, strokeWidth: 5 },
          { type: 'path', id: `${id}-axe`, shape: { type: 'circle', cx: x, cy: y, r: 14 }, fill: PT.ink },
        ],
      },
    ],
  };
}

/** Îlots qui défilent sous la formation (impression de vitesse). */
function ilots(prefix: string, n: number, seed: number, duree: number, vitesse: number): Object3DInput {
  let a = seed;
  const rnd = () => ((a = (a * 16807) % 2147483647) / 2147483647);
  return {
    id: prefix, keyframes: [kf3(0, { x: 0 }), kf3(duree, { x: -vitesse * duree, easing: 'linear' })],
    children: Array.from({ length: n }, (_, k): Object3DInput => {
      const x = -60 + rnd() * 240, z = -90 + rnd() * 120, r = 2 + rnd() * 5;
      return {
        id: `${prefix}-${k}`, x: +x.toFixed(1), z: +z.toFixed(1),
        children: [
          { id: `${prefix}-${k}-banc`, geometry: { type: 'cylinder', radiusTop: r * 1.8, radiusBottom: r * 1.8, height: 0.05, segments: 12 }, color: '#8fe3ec', y: 0.03, ground: true, depthBias: 30, outline: false, scaleZ: 0.6 },
          { id: `${prefix}-${k}-sable`, geometry: { type: 'cylinder', radiusTop: r, radiusBottom: r * 1.1, height: 0.3, segments: 10 }, color: '#e6d49a', y: 0.15, ground: true, scaleZ: 0.6 },
        ],
      };
    }),
  };
}

function sceneCompas(): SceneInput {
  const s = 'compas';
  const tPerdu = at(s, 'perdu');
  const tRadio = at(s, 'radio');
  const tPanne = at(s, 'panne');
  const fin = dureeScene(s);
  cue(s, tPanne, 'hit');
  const objets: Object3DInput[] = [
    mer3D('mer', { taille: 400, teinte: '#2f8fd0' }),
    ilots('ilots', 14, 7, fin, 9),
    ...[0, 1, 2].map((k) => nuage3D(`nuage-${k}`, 11 + k, { x: 20 + k * 40, y: 30, z: -40 - k * 15, scale: 3, keyframes: [kf3(0, { x: 20 + k * 40 }), kf3(fin, { x: 20 + k * 40 - 6 * fin, easing: 'linear' })] })),
    formation('vol', { y: 22, cap: 90, ecart: 9, echelle: 1.2, avion: (k) => ({ keyframes: [0, 1, 2, 3].map((j) => kf3(j * 1.6 + k * 0.3, { y: j % 2 ? 0.5 : -0.5, easing: 'ease-in-out' })) }) }),
  ];
  const LARGE: Plan = { targetX: -6, targetY: 20, targetZ: 0, orbit: 55, tilt: 14, distance: 50 };
  const CHEF: Plan = { targetX: -4, targetY: 21, targetZ: 0, orbit: -115, tilt: 14, distance: 26 };
  return sceneFor(s, [
    ciel('ciel', JOUR),
    monde3D('vol', objets, LARGE, [
      kf(0, LARGE),
      kf(Math.max(0.3, tRadio - 0.6), { ...LARGE, orbit: 70, distance: 46, easing: 'ease-in-out' }),
      kf(tRadio + 0.3, { ...CHEF, easing: 'ease-in-out' }),
      kf(fin, { ...CHEF, orbit: -122, distance: 24 }),
    ], { fog: { color: PT.horizon, near: 70, far: 220 } }),
    cartouche('perdu-c', '15 H 45 · AU-DESSUS DE LA MER', CX, 470, Math.max(0.2, tPerdu - 0.4), tPanne - 0.1, { size: 46 }),
    boussole('boussole', CX, 1000, tPerdu, fin),
    bulle('compas-b', '« MES DEUX COMPAS SONT EN PANNE ! »', CX, 470, tPanne - 0.1, fin, { size: 50, width: 860 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneErreur(): SceneInput {
  const s = 'erreur';
  const tCroit = at(s, 'croit');
  const tRealite = at(s, 'réalité');
  const tBahamas = at(s, 'bahamas');
  const tLarge = at(s, 'large');
  const fin = dureeScene(s);
  cue(s, tBahamas, 'hit');
  const k = 10;
  const BASE = geo(-80.12, 26.08, k), CROIT = geo(-81.0, 24.8, k), REEL = geo(-78.0, 27.25, k);
  const largeDebut = tLarge - 1.2;
  const cap = (Math.atan2(30, -4) * 180) / Math.PI;
  const objets: Object3DInput[] = [
    ...carte(k, { keys: true }),
    epingle('base', BASE, '#ffffff', { scale: 0.8 }),
    epingle('croit', CROIT, '#e63946', { keyframes: [kf3(tCroit - 0.01, { scale: 0 }), kf3(tCroit + 0.3, { scale: 1, easing: 'back(2)' }), kf3(tRealite, { opacity: 1 }), kf3(tRealite + 0.4, { opacity: 0.35 })] }),
    epingle('reel', REEL, '#2a9d5c', { keyframes: [kf3(tBahamas - 0.31, { scale: 0 }), kf3(tBahamas, { scale: 1, easing: 'back(2)' })] }),
    // La formation apparaît aux Bahamas, puis file vers l'est (le large).
    formation('mini', {
      x: REEL.x - 1, y: 6, z: REEL.z + 1, cap, ecart: 2.6, echelle: 0.45,
      keyframes: [
        kf3(tRealite - 0.01, { scale: 0, x: REEL.x - 1, z: REEL.z + 1 }),
        kf3(tRealite + 0.3, { scale: 1, easing: 'back(2)' }),
        kf3(largeDebut, { x: REEL.x - 1, z: REEL.z + 1 }),
        kf3(fin, { x: REEL.x + 34, z: REEL.z - 4, easing: 'ease-in' }),
      ],
    }),
    ...tirets('cap-large', [{ x: REEL.x + 2, z: REEL.z - 1 }, { x: REEL.x + 32, z: REEL.z - 5 }], largeDebut, largeDebut + 1.6, { couleur: '#e63946', largeur: 0.9, pas: 2.2, y: 0.8, fleche: true }),
  ];
  const CARTE: Plan = { targetX: 11, targetY: 0, targetZ: 3, orbit: 0, tilt: 70, distance: 135 };
  const LARGE: Plan = { ...CARTE, targetX: 18, distance: 140 };
  const pBase = projette(CARTE, { ...BASE, y: 5 });
  const pCroit = projette(CARTE, { ...CROIT, y: 5 });
  const pReel = projette(CARTE, { ...REEL, y: 5 });
  const pLarge = projette(LARGE, { x: REEL.x + 26, y: 2, z: REEL.z - 4 });
  return sceneFor(s, [
    ciel('ciel', [['#1d5f9a', 0], ['#2f7fc1', 1]]),
    monde3D('carte', objets, CARTE, [
      kf(0, { ...CARTE, distance: 150, tilt: 66 }),
      kf(Math.max(0.5, tCroit - 0.2), { ...CARTE, easing: 'ease-out' }),
      kf(largeDebut, { ...CARTE, easing: 'linear' }),
      kf(fin, { ...LARGE, easing: 'ease-in-out' }),
    ], { fog: false }),
    etiquette('base-e', 'BASE', { x: pBase.x + 90, y: pBase.y - 30 }, 0.3, tCroit, { size: 40 }),
    etiquette('floride-e', 'FLORIDE', { x: pBase.x - 170, y: pBase.y - 160 }, 0.3, fin, { size: 50 }),
    etiquette('bahamas-e', 'BAHAMAS', { x: pReel.x + 40, y: pReel.y + 330 }, 0.3, fin, { size: 50 }),
    cartouche('croit-c', 'CE QU’IL CROIT', pCroit.x + 240, pCroit.y - 120, tCroit + 0.2, fin, { size: 46, color: '#ffd1d1' }),
    cartouche('reel-c', 'OÙ IL EST VRAIMENT', Math.min(W - 250, pReel.x), pReel.y - 140, tBahamas + 0.1, fin, { size: 46, color: '#c8f2d6' }),
    etiquette('large-e', 'VERS LE LARGE →', { x: Math.min(W - 230, pLarge.x), y: pLarge.y + 120 }, tLarge, fin, { size: 46, color: '#ffd1d1' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/** Jauge de carburant 2D (aiguille de F vers E). */
function jauge(id: string, x: number, y: number, t0: number, tVide: number, t1: number): LayerInput {
  const r = 120;
  return {
    type: 'group', id, pivot: { x, y },
    keyframes: [kf(t0, { scale: 0, opacity: 0 }), kf(t0 + 0.05, { opacity: 1, easing: 'linear' }), kf(t0 + 0.45, { scale: 1, easing: 'spring(240,12)' }), kf(t1 - 0.2, { opacity: 1 }), kf(t1, { opacity: 0, easing: 'ease-in' })],
    layers: [
      { type: 'path', id: `${id}-boitier`, shape: { type: 'circle', cx: x, cy: y, r: r + 18 }, fill: '#2a2a33', stroke: PT.ink, strokeWidth: 8 },
      { type: 'path', id: `${id}-rouge`, d: `M${x - r + 14},${y} A${r - 14},${r - 14} 0 0,1 ${x - (r - 14) * 0.7},${y - (r - 14) * 0.71} L${x},${y} Z`, fill: '#e63946' },
      { type: 'text', id: `${id}-e`, content: 'E', font: FT.title, size: 40, weight: 400, color: '#ffffff', anchor: { x: x - r + 40, y: y + 40 } },
      { type: 'text', id: `${id}-f`, content: 'F', font: FT.title, size: 40, weight: 400, color: '#ffffff', anchor: { x: x + r - 40, y: y + 40 } },
      { type: 'text', id: `${id}-t`, content: 'CARBURANT', font: FT.title, size: 26, weight: 400, color: '#ffd166', anchor: { x, y: y + 78 } },
      {
        type: 'group', id: `${id}-aiguille`, pivot: { x, y },
        keyframes: [kf(t0, { rotate: 70 }), kf(tVide, { rotate: -82, easing: 'ease-in-out' }), kf(tVide + 0.15, { rotate: -76, easing: 'ease-out' }), kf(tVide + 0.3, { rotate: -84, easing: 'ease-in-out' })],
        layers: [
          { type: 'path', id: `${id}-pointe`, shape: { type: 'polygon', points: [[x, y - r + 22], [x + 9, y], [x - 9, y]] }, fill: '#ffd166', stroke: PT.ink, strokeWidth: 4 },
          { type: 'path', id: `${id}-axe`, shape: { type: 'circle', cx: x, cy: y, r: 12 }, fill: '#ffd166', stroke: PT.ink, strokeWidth: 4 },
        ],
      },
    ],
  };
}

function sceneNuit(): SceneInput {
  const s = 'nuit';
  const tMer = at(s, 'mer');
  const tCarb = at(s, 'carburant');
  const tMessage = at(s, 'message');
  const tRien = at(s, 'rien');
  const fin = dureeScene(s);
  cue(s, tRien, 'hit');
  const amerrit = (k: number) => tMessage + 0.4 + k * ((tRien - tMessage - 0.6) / 5);
  const vol = formation('vol', {
    y: 9, cap: 90, ecart: 7, echelle: 1.15,
    avion: (k) => {
      const ta = amerrit(k);
      return { feux: true, keyframes: [kf3(0, { y: 0, opacity: 1 }), kf3(ta - 1.2, { y: 0, rotateX: 0 }), kf3(ta, { y: -8.2, rotateX: 12, opacity: 1, easing: 'ease-in' }), kf3(ta + 0.5, { y: -10.5, opacity: 0, easing: 'ease-in' })] };
    },
  });
  const gerbes = [0, 1, 2, 3, 4].map((k) => {
    const places = [[0, 0], [-1, -1], [1, -1], [-2, -2], [2, -2]][k]!;
    // Position monde de l'avion k (formation tournée de 90° : z local → x monde, x local → −z monde).
    const xm = places[1]! * 7 * 0.9, zm = -places[0]! * 7;
    const ta = amerrit(k);
    return brume3D(`gerbe-${k}`, { x: xm, y: 0.8, z: zm, teinte: '#c8d8ee', keyframes: [kf3(ta - 0.01, { scale: 0, opacity: 0.9 }), kf3(ta + 0.25, { scale: 3.2, easing: 'ease-out' }), kf3(ta + 1.6, { scale: 4.5, opacity: 0, easing: 'ease-in' })] });
  });
  const vagues: Object3DInput = {
    id: 'mer-houle', geometry: { type: 'terrain', width: 320, depth: 320, segments: 44, height: 2.2, seed: 9 }, color: '#2a5a8a', ground: true, depthBias: 60,
    keyframes: [kf3(0, { x: 0 }), kf3(fin, { x: -14 * fin, easing: 'linear' })],
  };
  const objets: Object3DInput[] = [...nocturne([vagues, vol]), ...gerbes];
  const VOL: Plan = { targetX: -7, targetY: 8, targetZ: 0, orbit: 40, tilt: 5, distance: 56 };
  return sceneFor(s, [
    ...cielNuitSansLune('ciel'),
    monde3D('tempete', objets, VOL, [
      kf(0, { ...VOL, distance: 62 }),
      kf(tMer, { ...VOL, orbit: 36, easing: 'ease-in-out' }),
      kf(tMessage, { ...VOL, orbit: 30, tilt: 4, distance: 54, easing: 'ease-in-out' }),
      kf(fin, { ...VOL, orbit: 27, tilt: 3, distance: 52 }),
    ], { nuit: true, fog: { color: '#1c2a3a', near: 40, far: 160 } }),
    pluie('pluie', fin),
    flash('eclair-1', Math.max(0.4, tMer - 0.2), 0.55, '#dfe8ff'),
    flash('eclair-2', tCarb + 1.4, 0.45, '#dfe8ff'),
    jauge('jauge', CX, 1600, tCarb, tMessage, tRien),
    cartouche('heure', '19 H 04 · DERNIER MESSAGE', CX, 470, tMessage, tRien - 0.1, { size: 48 }),
    bulle('ensemble', '« ON DESCENDRA TOUS ENSEMBLE »', CX, 620, tMessage + 0.3, tRien - 0.1, { size: 46, width: 940 }),
    cartouche('rien-c', 'PLUS RIEN.', CX, 520, tRien, fin, { size: 80, color: '#ffffff' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/** Ciel de tempête : `cielNuit` sans lune ni étoiles. */
const cielNuitSansLune = (id: string): LayerInput[] => [ciel(`${id}-fond`, [['#0b0f24', 0], ['#1c2540', 0.5], ['#2a3550', 0.62], ['#1c2a3a', 1]])];

function sceneSecours(): SceneInput {
  const s = 'secours';
  const tTreize = at(s, 'treize');
  const tPetrolier = at(s, 'pétrolier');
  const tFeu = at(s, 'feu');
  const tAussi = at(s, 'aussi');
  const fin = dureeScene(s);
  cue(s, tFeu, 'hit');
  cue(s, tAussi, 'stamp');
  const M = { x: 0, y: 16, z: 0 };
  const objets: Object3DInput[] = [
    ...nocturne([
      { id: 'mer', geometry: { type: 'terrain', width: 360, depth: 360, segments: 44, height: 1.4, seed: 4 }, color: '#2a5a8a', ground: true, depthBias: 60, keyframes: [kf3(0, { x: 0 }), kf3(fin, { x: -10 * fin, easing: 'linear' })] },
      mariner('mariner', { ...M, rotateY: 90, scale: 1.5, keyframes: [kf3(tFeu - 0.01, { opacity: 1 }), kf3(tFeu + 0.05, { opacity: 0 })] }),
      petrolier('gaines-mills', { x: -6, z: 46, rotateY: 75, scale: 1.2 }),
      personnage3D('veilleur', { x: -8.3, y: 3.1, z: 46.6, rotateY: 180, scale: 1.2, look: { haut: '#3a4a6a', bas: '#2a3040', coiffe: 'bonnet', coiffeCouleur: '#8a2a2a', barbe: '#4a3a2a' }, bras: { d: { keyframes: [kf3(tFeu - 0.1, { rotateX: 0 }), kf3(tFeu + 0.2, { rotateX: -110, easing: 'back(2)' })] } } }),
    ]),
    // La boule de feu, puis l'incendie sur l'eau (émissifs : pas assombris).
    { id: 'boule', geometry: { type: 'sphere', radius: 3, detail: 1 }, color: PT.fireOrange, emissive: true, outline: false, ...M, keyframes: [kf3(tFeu - 0.01, { scale: 0, opacity: 1 }), kf3(tFeu + 0.35, { scale: 2.2, opacity: 1, easing: 'ease-out' }), kf3(tFeu + 1.4, { scale: 2.8, opacity: 0, easing: 'ease-in' })] },
    { id: 'boule-coeur', geometry: { type: 'sphere', radius: 2, detail: 1 }, color: '#fff3a0', emissive: true, outline: false, ...M, keyframes: [kf3(tFeu - 0.01, { scale: 0, opacity: 1 }), kf3(tFeu + 0.25, { scale: 1.8, opacity: 1, easing: 'ease-out' }), kf3(tFeu + 0.9, { scale: 0.5, opacity: 0, easing: 'ease-in' })] },
    brume3D('fumee', { ...M, y: M.y + 2, teinte: '#4a4a55', keyframes: [kf3(tFeu, { scale: 0, opacity: 0.8 }), kf3(tFeu + 1, { scale: 5, easing: 'ease-out' }), kf3(fin, { scale: 7, y: M.y + 10, opacity: 0.2, easing: 'linear' })] }),
    { id: 'nappe-feu', geometry: { type: 'cylinder', radiusTop: 6, radiusBottom: 6, height: 0.1, segments: 14 }, color: '#ff7a2a', emissive: true, outline: false, x: M.x, y: 0.9, z: M.z, scaleZ: 0.6, keyframes: [kf3(tFeu + 0.5, { scale: 0 }), kf3(tFeu + 1.2, { scale: 1, easing: 'ease-out' })] },
    ...[-3, 0, 3].map((dx, j): Object3DInput => ({
      id: `incendie-${j}`, geometry: { type: 'cone', radius: 1.3, height: 2.6, segments: 6 }, color: j === 1 ? '#ffd166' : PT.fireOrange, emissive: true, outline: false, x: M.x + dx, y: 1.5, z: M.z + (j - 1) * 2,
      keyframes: [kf3(tFeu + 0.6, { scale: 0 }), ...Array.from({ length: 10 }, (_, i) => kf3(tFeu + 0.9 + i * 0.25, { scale: 1 + ((i + j) % 2) * 0.3, easing: 'ease-in-out' }))],
    })),
  ];
  const HYDRAVION: Plan = { targetX: 0, targetY: 15.5, targetZ: 0, orbit: 30, tilt: 4, distance: 48 };
  const DEPUIS_NAVIRE: Plan = { targetX: 0, targetY: 9, targetZ: 6, orbit: 8, tilt: 2, distance: 72 };
  return sceneFor(s, [
    ...cielNuitSansLune('ciel'),
    monde3D('nuit-secours', objets, HYDRAVION, [
      kf(0, { ...HYDRAVION, distance: 54 }),
      kf(tPetrolier - 0.4, { ...HYDRAVION, orbit: 40, easing: 'ease-in-out' }),
      kf(tPetrolier + 0.4, { ...DEPUIS_NAVIRE, easing: 'ease-in-out' }),
      ...[0, 1, -0.8, 0.6, -0.35, 0].map((v, i) => kf(tFeu + 0.05 + i * 0.06, { ...DEPUIS_NAVIRE, orbit: 8 + v * 1.2, easing: 'linear' })),
      kf(fin, { ...DEPUIS_NAVIRE, distance: 68 }),
    ], { nuit: true, fog: { color: '#1c2a3a', near: 50, far: 200 } }),
    pluie('pluie', fin, 11),
    flash('explosion', tFeu, 0.7, '#ffd9a0'),
    cartouche('mariner-c', 'HYDRAVION MARINER · 13 HOMMES', CX, 470, Math.max(0.2, tTreize - 0.6), tPetrolier - 0.1, { size: 44 }),
    cartouche('petrolier-c', '21 H 15 · LE PÉTROLIER GAINES MILLS', CX, 470, tPetrolier + 0.2, tAussi - 0.1, { size: 40 }),
    stampAt('aussi-s', 'Disparu aussi', tAussi, CX, 620, '#e63946', { size: 96, rotate: -7 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/** Couverture de magazine 2D (pulp des années 1960). */
function magazine(id: string, x: number, y: number, t0: number, t1: number): LayerInput {
  const w = 440, h = 600;
  return {
    type: 'group', id, pivot: { x, y },
    keyframes: [kf(t0, { opacity: 0, y: 260, rotate: 14 }), kf(t0 + 0.08, { opacity: 1, easing: 'linear' }), kf(t0 + 0.55, { y: 0, rotate: 6, easing: 'spring(200,14)' }), kf(t1 - 0.25, { opacity: 1, y: 0 }), kf(t1, { opacity: 0, y: -120, easing: 'ease-in' })],
    layers: [
      { type: 'path', id: `${id}-page`, shape: { type: 'rect', x: x - w / 2, y: y - h / 2, width: w, height: h, radius: 10 }, fill: gradient(180, ['#ffe08a', 0], ['#f4a14a', 1]), stroke: PT.ink, strokeWidth: 8, shadow: { color: 'rgba(20,10,40,0.45)', blur: 0, x: 14, y: 16 } },
      { type: 'path', id: `${id}-bandeau`, shape: { type: 'rect', x: x - w / 2 + 20, y: y - h / 2 + 22, width: w - 40, height: 120, radius: 6 }, fill: '#c0262f' },
      { type: 'text', id: `${id}-titre`, content: 'ARGOSY', font: FT.title, size: 96, weight: 400, color: '#fff6dc', anchor: { x, y: y - h / 2 + 84 } },
      { type: 'text', id: `${id}-date`, content: 'FÉVRIER 1964', font: FT.title, size: 34, weight: 400, color: PT.ink, anchor: { x, y: y - h / 2 + 180 } },
      { type: 'path', id: `${id}-triangle`, shape: { type: 'polygon', points: [[x - 120, y + 120], [x + 120, y + 120], [x, y - 80]] }, fill: '#2a2a33', stroke: '#c0262f', strokeWidth: 10 },
      { type: 'text', id: `${id}-une`, content: 'THE DEADLY BERMUDA TRIANGLE', font: FT.title, size: 40, weight: 400, color: PT.ink, anchor: { x, y: y + 210 }, maxWidth: w - 60, lineHeight: 1.1 },
    ],
  };
}

function sceneTriangle(): SceneInput {
  const s = 'triangle';
  const tEpave = at(s, 'épave');
  const tMagazine = at(s, 'magazine');
  const tTriangle = at(s, 'triangle');
  const fin = dureeScene(s);
  cue(s, tMagazine, 'whoosh');
  cue(s, tTriangle, 'riser');
  const k = 2.5;
  const MIAMI = geo(-80.2, 25.77, k), BERMUDES = geo(-64.75, 32.3, k), SAN_JUAN = geo(-66.1, 18.45, k), DISPARITION = geo(-79.2, 29.0, k);
  const tri = [MIAMI, BERMUDES, SAN_JUAN];
  const remplissage: Object3DInput = {
    id: 'triangle-zone', geometry: { type: 'prism', points: tri.flatMap((p) => [p.x, -p.z]), depth: 0.1 }, color: '#e63946', rotateX: -90, y: 0.3, ground: true, depthBias: -20, outline: false,
    opacity: 0, keyframes: [kf3(tTriangle + 0.9, { opacity: 0 }), kf3(tTriangle + 1.4, { opacity: 0.45, easing: 'ease-out' })],
  };
  const objets: Object3DInput[] = [
    ...carte(k, { caraibes: true }),
    terre('bermudes', [[-64.9, 32.4], [-64.6, 32.4], [-64.6, 32.2], [-64.9, 32.2]], k, { couleur: '#e6d49a', h: 0.1 }),
    remplissage,
    ...tirets('cote', [MIAMI, BERMUDES, SAN_JUAN, MIAMI], tTriangle, tTriangle + 0.9, { couleur: '#ff3b47', largeur: 0.8, pas: 1.2, plein: true, y: 0.5 }),
    epingle('disparition', DISPARITION, '#ffd166', { scale: 0.9, keyframes: [kf3(0.2, { scale: 0 }), kf3(0.5, { scale: 0.9, easing: 'back(2)' })] }),
    ...tri.map((p, i) => epingle(`sommet-${i}`, p, '#ffffff', { scale: 0.7, keyframes: [kf3(tTriangle + i * 0.3 - 0.01, { scale: 0 }), kf3(tTriangle + i * 0.3 + 0.25, { scale: 0.7, easing: 'back(2)' })] })),
  ];
  const CARTE: Plan = { targetX: 17, targetY: 0, targetZ: 3, orbit: 0, tilt: 76, distance: 150 };
  const pDisp = projette(CARTE, { ...DISPARITION, y: 3 });
  const pM = projette(CARTE, { ...MIAMI, y: 3 }), pB = projette(CARTE, { ...BERMUDES, y: 3 }), pS = projette(CARTE, { ...SAN_JUAN, y: 3 });
  return sceneFor(s, [
    ciel('ciel', [['#1d5f9a', 0], ['#2f7fc1', 1]]),
    monde3D('carte-triangle', objets, CARTE, [
      kf(0, { ...CARTE, distance: 120, targetX: 4, targetZ: -4 }),
      kf(Math.max(0.5, tMagazine - 0.3), { ...CARTE, distance: 140, targetX: 10, targetZ: 0, easing: 'ease-in-out' }),
      kf(tTriangle, { ...CARTE, easing: 'ease-in-out' }),
      kf(fin, { ...CARTE, distance: 144 }),
    ], { fog: false }),
    etiquette('disp-e', '?', { x: pDisp.x, y: pDisp.y - 110 }, 0.4, tTriangle, { size: 90, color: '#ffd166' }),
    cartouche('epave-c', 'AUCUNE ÉPAVE · AUCUN CORPS', CX, 470, Math.max(0.2, tEpave - 0.2), tMagazine - 0.1, { size: 48 }),
    magazine('argosy', 720, 980, tMagazine, tTriangle + 0.6),
    etiquette('miami-e', 'MIAMI', { x: pM.x - 20, y: pM.y + 60 }, tTriangle + 0.1, fin, { size: 40 }),
    etiquette('bermudes-e', 'BERMUDES', { x: Math.min(W - 150, pB.x), y: pB.y - 70 }, tTriangle + 0.4, fin, { size: 40 }),
    etiquette('porto-rico-e', 'PORTO RICO', { x: Math.min(W - 170, pS.x), y: pS.y + 70 }, tTriangle + 0.7, fin, { size: 40 }),
    cartouche('triangle-c', 'LE TRIANGLE DES BERMUDES', CX, 470, tTriangle + 0.8, fin, { size: 56, color: '#ffd1d1' }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

function sceneVerdict(): SceneInput {
  const s = 'verdict';
  const dur = A.total - seg(s).start;
  const objets: Object3DInput[] = [
    mer3D('mer', { taille: 400, teinte: '#3a7ab0' }),
    ilots('ilots', 10, 5, dur, 7),
    formation('vol', { y: 20, cap: 90, ecart: 9, echelle: 1.2, avion: (k) => ({ keyframes: [0, 1, 2, 3, 4].map((j) => kf3(j * 1.8 + k * 0.3, { y: j % 2 ? 0.5 : -0.5, easing: 'ease-in-out' })) }) }),
  ];
  const ORBITE: Plan = { targetX: -6, targetY: 19, targetZ: 0, orbit: 120, tilt: 8, distance: 52 };
  return verdictToon(A, s, [
    { label: 'Cinq avions disparus', stamp: 'PROUVÉ', word: 'prouvé' },
    { label: 'Une erreur de navigation', stamp: 'DÉBATTU', word: 'débattu' },
    { label: 'Un triangle maudit', stamp: 'LÉGENDE', word: 'légende' },
  ], [ciel('verdict-ciel', COUCHANT), monde3D('verdict-vol', objets, ORBITE, [kf(0, ORBITE), kf(dur, { ...ORBITE, orbit: 60, easing: 'linear' })], { fog: { color: '#ffd9a0', near: 70, far: 220 } })]);
}

/* ───────────── Storyboard ───────────── */

export function build() {
  CUES.length = 0;
  const scenes = [sceneAccroche(), sceneEquipage(), sceneCompas(), sceneErreur(), sceneNuit(), sceneSecours(), sceneTriangle(), sceneVerdict()];
  const storyboard = episode('L’Énigme Vraie — 18 · Le Vol 19', scenes, [...header('DOSSIER N°18 · LE VOL 19', A.total), ...A.captions()], { fonts: [FT.title], grain: 0.03 });
  return { storyboard, narration: NARRATION, cues: A.sortedCues(), total: A.total };
}

export const fiche = () => `# 18 — Le Vol 19 et le triangle des Bermudes (dessin animé 3D)

- **Titre (couverture)** : 5 avions décollent… aucun ne revient
- **Durée** : ${A.total} s (> 60 s : éligible Creator Rewards)
- **Verdict** : cinq avions disparus → PROUVÉ · une simple erreur de navigation → DÉBATTU · un triangle maudit → LÉGENDE
- **Production** : moteur de motion design, calque 3D « dessin animé » (scene3d) + voix ElevenLabs + musique originale

## Script (voix)

${NARRATION.map((s) => `**[${s.start.toFixed(1)}–${s.end.toFixed(1)} s]** ${s.text.replace(/\*/g, '')}`).join('\n\n')}

## Description

\`\`\`
5 décembre 1945 : cinq bombardiers de la marine américaine disparaissent au large de la Floride… puis l'hydravion parti les chercher. Naissance du « triangle des Bermudes ». 🔎 Sources en commentaire épinglé.
#histoirevraie #triangledesbermudes #vol19 #mystere #histoire #aviation #enigme #apprendresurtiktok #faitsreels
\`\`\`

## Commentaire à épingler

\`\`\`
📚 Sources : rapport de la commission d'enquête de l'US Navy (1946) et transcriptions radio ; Naval History and Heritage Command, « The Loss of Flight 19 » ; L. D. Kusche, The Bermuda Triangle Mystery—Solved (1975) ; V. Gaddis, « The Deadly Bermuda Triangle », Argosy (février 1964). Tu y crois ? 👇
\`\`\`

## Points vérifiés

- 5 décembre 1945, 14 h 10 : cinq TBM Avenger décollent de la base aéronavale de Fort Lauderdale pour l'exercice « Navigation Problem No. 1 » ; 14 hommes à bord (un équipier manquait à l'appel).
- Chef de vol : le lieutenant Charles C. Taylor, instructeur, environ 2 500 heures de vol, récemment arrivé de la base de Miami (il connaissait les Keys).
- Vers 15 h 45, Taylor annonce que ses deux compas sont en panne et croit survoler les Keys ; les relèvements radio placent la formation au nord des Bahamas.
- Croyant être à l'ouest de la Floride, il met le cap à l'est / nord-est : vers l'Atlantique. Mer forte, nuit, carburant épuisé ; dernières transmissions captées vers 19 h.
- Un hydravion PBM Mariner (13 hommes) décolle à 19 h 27 pour les chercher et disparaît ; vers 21 h 15, le pétrolier SS Gaines Mills signale des flammes puis une nappe de carburant sur la mer. Les Mariner étaient surnommés « réservoirs volants » (vapeurs d'essence).
- La commission accuse d'abord Taylor, puis, après le recours de sa mère, conclut à des « causes inconnues » → l'erreur de navigation reste l'explication majoritaire mais officiellement non tranchée : DÉBATTU.
- Aucune épave identifiée (les Avenger retrouvés au large de la Floride en 1991 n'étaient pas ceux du Vol 19).
- L'expression « triangle des Bermudes » naît sous la plume de Vincent Gaddis (Argosy, février 1964). Lloyd's et les garde-côtes américains n'y relèvent pas plus de pertes qu'ailleurs, vu le trafic → LÉGENDE.

## Miniature

Image extraite à l'apparition du tampon « Disparus » (fin de l'accroche) : \`miniature.jpg\`.
`;
