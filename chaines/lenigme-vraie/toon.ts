/**
 * Charte « dessin animé 3D » de L'Énigme Vraie : décors low-poly (calque
 * `scene3d` du moteur), couleurs franches, contours encrés, titres façon BD.
 *
 * Les briques renvoient des objets 3D (`Object3DInput`) ou des calques 2D à
 * poser par-dessus (titres, ciel). L'habillage `HABILLAGE_TOON` remplace la
 * nuit dorée de la charte d'origine dans `atelier(…, { habillage })`.
 */
import type { Keyframe3DInput, LayerInput, Object3DInput, PaintInput } from '../../src/types/storyboard.ts';
import { alpha, gradient, H, kf, W, type Habillage } from './charte.ts';

export const PT = {
  skyTop: '#3f8fe6',
  skyMid: '#8fd0ff',
  horizon: '#ffe2ad',
  grass: '#79c25f',
  grassDark: '#4f9a45',
  pine: '#2f9a5e',
  pineDark: '#237a4b',
  trunk: '#8b5a3c',
  wood: '#c98a55',
  woodDark: '#8f5a34',
  roof: '#6d4a7d',
  skin: '#f2c29b',
  shirt: '#e2513b',
  pants: '#2f4a6d',
  hat: '#5b3a29',
  fire: '#fff1a8',
  fireOrange: '#ffad3b',
  ink: '#1c1430',
  yellow: '#ffd23f',
  white: '#ffffff',
};

/** Police des titres « dessin animé ». */
export const FT = { title: 'Lilita One' };

/** Ciel du matin (fond des scènes). */
export const skyMorning: PaintInput = gradient(180, [PT.skyTop, 0], [PT.skyMid, 0.42], [PT.horizon, 0.62], [PT.grass, 0.63], [PT.grassDark, 1]);

export const HABILLAGE_TOON: Habillage = {
  background: skyMorning,
  dessous: () => [],
  // Bandeau sombre derrière l'en-tête de marque + léger assombrissement des bords.
  dessus: (id) => [
    { type: 'path', id: `${id}-bandeau`, shape: { type: 'rect', x: 0, y: 0, width: W, height: 340 }, fill: gradient(180, ['rgba(20,14,40,0.55)', 0], ['rgba(20,14,40,0)', 1]) },
    { type: 'path', id: `${id}-vignette`, shape: { type: 'rect', x: 0, y: 0, width: W, height: H }, fill: { type: 'radial', center: { x: W / 2, y: H * 0.45 }, radius: H * 0.75, stops: [['rgba(20,14,40,0)', 0.6], ['rgba(20,14,40,0.45)', 1]] } },
  ],
};

/** Keyframe d'un objet 3D (temps négatif ramené à 0, arrondi à la ms). */
export const kf3 = (t: number, props: Omit<Keyframe3DInput, 't'> = {}): Keyframe3DInput => ({ t: Math.max(0, Math.round(t * 1000) / 1000), ...props });

/** Générateur seedé (positions de décor reproductibles). */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/* ═══════════════════════ Objets 3D ═══════════════════════ */

/** Sapin à 2 étages ; origine au pied (pour le faire basculer autour de sa base). */
export function sapin3D(id: string, x: number, z: number, h: number, o: Partial<Object3DInput> = {}, teinte = 0): Object3DInput {
  const col = teinte % 2 ? PT.pineDark : PT.pine;
  return {
    id,
    x,
    z,
    shadow: true,
    ...o,
    children: [
      { id: `${id}-tronc`, geometry: { type: 'cylinder', radiusTop: 0.1 * h, radiusBottom: 0.13 * h, height: 0.3 * h, segments: 6 }, color: PT.trunk, y: 0.15 * h },
      { id: `${id}-bas`, geometry: { type: 'cone', radius: 0.42 * h, height: 0.55 * h, segments: 8 }, color: col, y: 0.5 * h },
      { id: `${id}-haut`, geometry: { type: 'cone', radius: 0.3 * h, height: 0.45 * h, segments: 8 }, color: col, y: 0.82 * h },
    ],
  };
}

/** Forêt seedée sur un rectangle ; `exclure(x, z)` = zones à laisser vides. */
export function foret3D(prefix: string, seed: number, n: number, zone: { x0: number; x1: number; z0: number; z1: number }, o: { hMin?: number; hMax?: number; exclure?: (x: number, z: number) => boolean; extra?: (x: number, z: number, k: number) => Partial<Object3DInput> } = {}): Object3DInput[] {
  const rnd = seeded(seed);
  const out: Object3DInput[] = [];
  for (let k = 0; out.length < n && k < n * 6; k++) {
    const x = +(zone.x0 + rnd() * (zone.x1 - zone.x0)).toFixed(2);
    const z = +(zone.z0 + rnd() * (zone.z1 - zone.z0)).toFixed(2);
    const h = +((o.hMin ?? 1.6) + rnd() * ((o.hMax ?? 2.8) - (o.hMin ?? 1.6))).toFixed(2);
    if (o.exclure?.(x, z)) continue;
    out.push(sapin3D(`${prefix}-${out.length}`, x, z, h, { rotateY: Math.round(rnd() * 360), ...o.extra?.(x, z, out.length) }, out.length));
  }
  return out;
}

/** Sol vallonné (dessiné avant tout le reste). */
export const sol3D = (id: string, seed: number, o: { size?: number; height?: number; color?: string } = {}): Object3DInput => ({
  id,
  geometry: { type: 'terrain', width: o.size ?? 70, depth: o.size ?? 70, segments: 18, height: o.height ?? 0.7, seed },
  color: o.color ?? PT.grass,
  ground: true,
  outline: false,
});

/** Cabane en rondins (comptoir de traite) ; origine au sol, porte vers +z. */
export function cabane3D(id: string, o: Partial<Object3DInput> = {}): Object3DInput {
  return {
    id,
    shadow: true,
    ...o,
    children: [
      { id: `${id}-murs`, geometry: { type: 'box', width: 3.2, height: 1.8, depth: 2.4 }, color: PT.wood, y: 0.9 },
      { id: `${id}-toit`, geometry: { type: 'prism', points: [-1.9, 0, 1.9, 0, 0, 1.25], depth: 2.8 }, color: PT.roof, y: 1.8 },
      { id: `${id}-porte`, geometry: { type: 'box', width: 0.7, height: 1.2, depth: 0.06 }, color: PT.woodDark, x: -0.7, y: 0.6, z: 1.22, depthBias: -0.35 },
      { id: `${id}-fenetre`, geometry: { type: 'box', width: 0.7, height: 0.55, depth: 0.06 }, color: '#9fd8ff', x: 0.75, y: 1.05, z: 1.22, depthBias: -0.35 },
      { id: `${id}-perron`, geometry: { type: 'box', width: 3.4, height: 0.18, depth: 0.9 }, color: PT.woodDark, y: 0.09, z: 1.65 },
      { id: `${id}-banc`, geometry: { type: 'box', width: 1.3, height: 0.12, depth: 0.4 }, color: PT.woodDark, x: 0.7, y: 0.55, z: 1.75 },
      { id: `${id}-banc-pied`, geometry: { type: 'box', width: 1.1, height: 0.38, depth: 0.3 }, color: PT.trunk, x: 0.7, y: 0.36, z: 1.75 },
    ],
  };
}

/**
 * Personnage articulé (style figurine) ; origine aux pieds, regarde vers +z.
 * Pivots animables : `${id}-bras-g`, `${id}-bras-d` (épaules), `${id}-tete`.
 */
export function personnage3D(id: string, o: Partial<Object3DInput> & { assis?: boolean; bras?: { g?: Partial<Object3DInput>; d?: Partial<Object3DInput> }; tete?: Partial<Object3DInput> } = {}): Object3DInput {
  const { assis, bras, tete, ...rest } = o;
  const bassin = assis ? 0.55 : 0.85;
  const jambes: Object3DInput[] = assis
    ? [-0.14, 0.14].flatMap((dx, k): Object3DInput[] => [
        { id: `${id}-cuisse-${k}`, geometry: { type: 'box', width: 0.22, height: 0.22, depth: 0.55 }, color: PT.pants, x: dx, y: bassin, z: 0.25 },
        { id: `${id}-tibia-${k}`, geometry: { type: 'box', width: 0.2, height: 0.5, depth: 0.22 }, color: PT.pants, x: dx, y: bassin - 0.3, z: 0.48 },
      ])
    : [-0.14, 0.14].map((dx, k): Object3DInput => ({ id: `${id}-jambe-${k}`, geometry: { type: 'box', width: 0.22, height: 0.85, depth: 0.24 }, color: PT.pants, x: dx, y: 0.43 }));
  const brasObj = (side: 'g' | 'd', dx: number): Object3DInput => ({
    id: `${id}-bras-${side}`,
    x: dx,
    y: bassin + 0.62,
    ...(bras?.[side] ?? {}),
    children: [
      { id: `${id}-manche-${side}`, geometry: { type: 'box', width: 0.17, height: 0.55, depth: 0.19 }, color: PT.shirt, y: -0.27 },
      { id: `${id}-main-${side}`, geometry: { type: 'sphere', radius: 0.1, detail: 0 }, color: PT.skin, y: -0.6 },
    ],
  });
  return {
    id,
    shadow: true,
    ...rest,
    children: [
      ...jambes,
      { id: `${id}-corps`, geometry: { type: 'box', width: 0.58, height: 0.7, depth: 0.34 }, color: PT.shirt, y: bassin + 0.33 },
      { id: `${id}-ceinture`, geometry: { type: 'box', width: 0.6, height: 0.08, depth: 0.36 }, color: PT.hat, y: bassin + 0.04 },
      brasObj('g', -0.39),
      brasObj('d', 0.39),
      {
        id: `${id}-tete`,
        y: bassin + 0.72,
        ...(tete ?? {}),
        children: [
          { id: `${id}-visage`, geometry: { type: 'sphere', radius: 0.26, detail: 1 }, color: PT.skin, y: 0.24 },
          { id: `${id}-barbe`, geometry: { type: 'sphere', radius: 0.2, detail: 1 }, color: '#7a5236', y: 0.12, z: 0.1, scaleY: 0.7 },
          { id: `${id}-oeil-g`, geometry: { type: 'sphere', radius: 0.035, detail: 0 }, color: PT.ink, x: -0.09, y: 0.3, z: 0.24, outline: false, depthBias: -0.3 },
          { id: `${id}-oeil-d`, geometry: { type: 'sphere', radius: 0.035, detail: 0 }, color: PT.ink, x: 0.09, y: 0.3, z: 0.24, outline: false, depthBias: -0.3 },
          { id: `${id}-chapeau`, geometry: { type: 'cylinder', radiusTop: 0.24, radiusBottom: 0.3, height: 0.2, segments: 10 }, color: PT.hat, y: 0.5 },
          { id: `${id}-bord`, geometry: { type: 'cylinder', radiusTop: 0.42, radiusBottom: 0.42, height: 0.04, segments: 12 }, color: PT.hat, y: 0.41 },
        ],
      },
    ],
  };
}

/* ═══════════════════════ Calques 2D par-dessus ═══════════════════════ */

/** Titre façon BD : jaune, gros contour encré, ombre portée nette. */
export function titreToon(id: string, content: string, y: number, size: number, t0: number, o: { color?: PaintInput; x?: number } = {}): LayerInput {
  return {
    type: 'text',
    id,
    content,
    font: FT.title,
    size,
    weight: 400,
    color: o.color ?? gradient(180, ['#fff3a0', 0], [PT.yellow, 0.55], ['#ff9f1c', 1]),
    stroke: PT.ink,
    strokeWidth: Math.round(size / 11),
    shadow: { color: alpha(PT.ink, 85), blur: 0, x: 0, y: Math.round(size / 18) },
    anchor: { x: o.x ?? W / 2, y },
    keyframes: [kf(t0, { scale: 0, opacity: 0 }), kf(t0 + 0.06, { opacity: 1, easing: 'linear' }), kf(t0 + 0.55, { scale: 1, easing: 'spring(260,12)' })],
  };
}
