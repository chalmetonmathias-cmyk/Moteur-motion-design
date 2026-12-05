/**
 * Charte « dessin animé 3D » de L'Énigme Vraie : décors low-poly (calque
 * `scene3d` du moteur), couleurs franches, contours encrés, titres façon BD.
 *
 * Les briques renvoient des objets 3D (`Object3DInput`) ou des calques 2D à
 * poser par-dessus (titres, ciel). L'habillage `HABILLAGE_TOON` remplace la
 * nuit dorée de la charte d'origine dans `atelier(…, { habillage })`.
 */
import type { Keyframe3DInput, KeyframeInput, LayerInput, Object3DInput, PaintInput, SceneInput } from '../../src/types/storyboard.ts';
import { alpha, atelier, gradient, H, kf, W, type Habillage, type VerdictRow } from './charte.ts';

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

/** Apparence d'un personnage. */
export interface Look {
  peau?: string;
  haut?: string;
  bas?: string;
  /** Couvre-chef : chapeau (défaut), feutre à large bord, casque militaire, bonnet, cheveux seuls, rien. */
  coiffe?: 'chapeau' | 'feutre' | 'casque' | 'bonnet' | 'cheveux' | 'aucune';
  coiffeCouleur?: string;
  cheveux?: string;
  /** Barbe (couleur) ou false. */
  barbe?: string | false;
  /** Robe longue à la place des jambes. */
  robe?: boolean;
  /** Échelle (enfant ≈ 0.6). */
  taille?: number;
}

type Membre = Partial<Object3DInput>;

/**
 * Personnage articulé (style figurine) ; origine aux pieds, regarde vers +z.
 * Pivots animables : `${id}-bras-g`, `${id}-bras-d` (épaules), `${id}-jambe-g`,
 * `${id}-jambe-d` (hanches, debout seulement), `${id}-tete`. `surTete` : objets ajoutés à la tête
 * (bandage, cache-œil…), repère de la tête (visage centré en y = 0,24, yeux en z ≈ 0,21).
 */
export function personnage3D(id: string, o: Partial<Object3DInput> & { assis?: boolean; look?: Look; bras?: { g?: Membre; d?: Membre }; jambes?: { g?: Membre; d?: Membre }; tete?: Membre; surTete?: Object3DInput[] } = {}): Object3DInput {
  const { assis, bras, jambes: jambesO, tete, surTete, look = {}, ...rest } = o;
  const peau = look.peau ?? PT.skin, haut = look.haut ?? PT.shirt, bas = look.bas ?? PT.pants;
  const coiffe = look.coiffe ?? 'chapeau', cc = look.coiffeCouleur ?? PT.hat;
  const barbe = look.barbe === undefined ? '#7a5236' : look.barbe;
  const bassin = assis ? 0.55 : 0.85;
  const jambe = (side: 'g' | 'd', dx: number): Object3DInput => ({
    id: `${id}-jambe-${side}`,
    x: dx,
    y: 0.85,
    ...(jambesO?.[side] ?? {}),
    children: [{ id: `${id}-jambe-${side}-os`, geometry: { type: 'box', width: 0.22, height: 0.85, depth: 0.24 }, color: bas, y: -0.425 }],
  });
  const jambes: Object3DInput[] = look.robe
    ? [{ id: `${id}-robe`, geometry: { type: 'cylinder', radiusTop: 0.3, radiusBottom: 0.48, height: bassin + 0.05, segments: 10 }, color: bas, y: (bassin + 0.05) / 2 }]
    : assis
      ? [-0.14, 0.14].flatMap((dx, k): Object3DInput[] => [
          { id: `${id}-cuisse-${k}`, geometry: { type: 'box', width: 0.22, height: 0.22, depth: 0.55 }, color: bas, x: dx, y: bassin, z: 0.25 },
          { id: `${id}-tibia-${k}`, geometry: { type: 'box', width: 0.2, height: 0.5, depth: 0.22 }, color: bas, x: dx, y: bassin - 0.3, z: 0.48 },
        ])
      : [jambe('g', -0.14), jambe('d', 0.14)];
  const brasObj = (side: 'g' | 'd', dx: number): Object3DInput => ({
    id: `${id}-bras-${side}`,
    x: dx,
    y: bassin + 0.62,
    ...(bras?.[side] ?? {}),
    children: [
      { id: `${id}-manche-${side}`, geometry: { type: 'box', width: 0.17, height: 0.55, depth: 0.19 }, color: haut, y: -0.27 },
      { id: `${id}-main-${side}`, geometry: { type: 'sphere', radius: 0.1, detail: 0 }, color: peau, y: -0.6 },
    ],
  });
  const coiffeObjs: Object3DInput[] = [];
  const cheveux = look.cheveux ?? '#4a3020';
  if (coiffe === 'chapeau' || coiffe === 'feutre') {
    const bord = coiffe === 'feutre' ? 0.5 : 0.42;
    coiffeObjs.push(
      { id: `${id}-chapeau`, geometry: { type: 'cylinder', radiusTop: 0.24, radiusBottom: 0.3, height: 0.2, segments: 10 }, color: cc, y: 0.5 },
      { id: `${id}-bord`, geometry: { type: 'cylinder', radiusTop: bord, radiusBottom: bord, height: 0.04, segments: 12 }, color: cc, y: 0.41 },
    );
  } else if (coiffe === 'casque') {
    coiffeObjs.push(
      { id: `${id}-casque`, geometry: { type: 'cylinder', radiusTop: 0.16, radiusBottom: 0.3, height: 0.17, segments: 10 }, color: cc, y: 0.5 },
      { id: `${id}-casque-bord`, geometry: { type: 'cylinder', radiusTop: 0.4, radiusBottom: 0.4, height: 0.03, segments: 12 }, color: cc, y: 0.42 },
    );
  } else if (coiffe === 'bonnet') {
    coiffeObjs.push({ id: `${id}-bonnet`, geometry: { type: 'cylinder', radiusTop: 0.12, radiusBottom: 0.28, height: 0.32, segments: 10 }, color: cc, y: 0.52 });
  } else if (coiffe === 'cheveux') {
    coiffeObjs.push({ id: `${id}-cheveux`, geometry: { type: 'sphere', radius: 0.28, detail: 1 }, color: cheveux, y: 0.3, z: -0.05, scaleY: 0.85, depthBias: 0.05 });
  }
  return {
    id,
    shadow: true,
    ...(look.taille ? { scale: look.taille } : {}),
    ...rest,
    children: [
      ...jambes,
      { id: `${id}-corps`, geometry: { type: 'box', width: 0.58, height: 0.7, depth: 0.34 }, color: haut, y: bassin + 0.33 },
      { id: `${id}-ceinture`, geometry: { type: 'box', width: 0.6, height: 0.08, depth: 0.36 }, color: look.robe ? haut : PT.hat, y: bassin + 0.04 },
      brasObj('g', -0.39),
      brasObj('d', 0.39),
      {
        id: `${id}-tete`,
        y: bassin + 0.72,
        ...(tete ?? {}),
        children: [
          { id: `${id}-visage`, geometry: { type: 'sphere', radius: 0.26, detail: 1 }, color: peau, y: 0.24 },
          ...(barbe ? [{ id: `${id}-barbe`, geometry: { type: 'sphere' as const, radius: 0.2, detail: 1 }, color: barbe, y: 0.12, z: 0.1, scaleY: 0.7 }] : []),
          // Yeux : blanc + pupille (lisibles sur toutes les peaux, de jour comme de nuit).
          ...[-0.09, 0.09].flatMap((ex, k): Object3DInput[] => [
            { id: `${id}-blanc-${k}`, geometry: { type: 'sphere', radius: 0.06, detail: 0 }, color: '#ffffff', x: ex, y: 0.3, z: 0.21, outline: false, depthBias: -0.25 },
            { id: `${id}-oeil-${k}`, geometry: { type: 'sphere', radius: 0.035, detail: 0 }, color: PT.ink, x: ex, y: 0.3, z: 0.26, outline: false, depthBias: -0.32 },
          ]),
          ...coiffeObjs,
          ...(surTete ?? []),
        ],
      },
    ],
  };
}

/** Cycle de marche : keyframes des jambes et des bras entre t0 et t1 (pas de `pas` s). */
export function marche(t0: number, t1: number, pas = 0.5, amp = 28) {
  const n = Math.max(1, Math.round((t1 - t0) / pas));
  const cycle = (sign: number, a: number) => [
    kf3(t0, { rotateX: 0 }),
    ...Array.from({ length: n }, (_, k) => kf3(t0 + (k + 0.5) * ((t1 - t0) / n), { rotateX: (k % 2 ? -1 : 1) * sign * a, easing: 'ease-in-out' })),
    kf3(t1 + 0.2, { rotateX: 0, easing: 'ease-out' }),
  ];
  return { jambes: { g: { keyframes: cycle(1, amp) }, d: { keyframes: cycle(-1, amp) } }, bras: { g: { keyframes: cycle(-1, amp * 0.8) }, d: { keyframes: cycle(1, amp * 0.8) } } };
}

/* ═══════════════════════ Nature & décors ═══════════════════════ */

/** Colline (tronc de cône low-poly, sans partie sous le sol). */
export const colline3D = (id: string, x: number, z: number, r: number, h: number, o: Partial<Object3DInput> & { teinte?: string; sommet?: number } = {}): Object3DInput => {
  const { teinte, sommet, ...rest } = o;
  return { id, geometry: { type: 'cylinder', radiusTop: r * (sommet ?? 0.35), radiusBottom: r, height: h, segments: 9 }, color: teinte ?? PT.grassDark, x, y: h / 2, z, ...rest };
};

/** Plan d'eau (disque) posé au sol, dessiné au-dessus du terrain. */
export const eau3D = (id: string, x: number, z: number, r: number, o: Partial<Object3DInput> & { teinte?: string } = {}): Object3DInput => {
  const { teinte, ...rest } = o;
  return { id, geometry: { type: 'cylinder', radiusTop: r, radiusBottom: r, height: 0.04, segments: 28 }, color: teinte ?? '#3fa7d6', x, y: 0.42, z, ground: true, outline: false, depthBias: -80, ...rest };
};

/**
 * Mer : grille plate (origine au niveau de l'eau). Contrairement à un grand disque,
 * chaque case prend son propre brouillard : la mer se fond dans l'horizon.
 */
export const mer3D = (id: string, o: Partial<Object3DInput> & { teinte?: string; taille?: number } = {}): Object3DInput => {
  const { teinte, taille, ...rest } = o;
  return { id, geometry: { type: 'terrain', width: taille ?? 260, depth: taille ?? 260, segments: 30, height: 0, seed: 1 }, color: teinte ?? '#3d9bd1', ground: true, outline: false, depthBias: 60, ...rest };
};

/** Bouffée de fumée / nuage (rocher clair, contour encré). */
export const nuage3D = (id: string, seed: number, o: Partial<Object3DInput> & { teinte?: string } = {}): Object3DInput => {
  const { teinte, ...rest } = o;
  return { id, geometry: { type: 'rock', radius: 1, detail: 1, roughness: 0.28, seed }, color: teinte ?? '#f4f1ff', ...rest };
};

/** Lumières types : jour (soleil d'après-midi), nuit (lune bleutée). */
export const LUMIERE = {
  jour: { direction: { x: -0.55, y: 1, z: 0.75 }, ambient: 0.5, bands: 3, shadowColor: '#8c80d0' },
  nuit: { direction: { x: 0.5, y: 1, z: 0.4 }, ambient: 0.42, bands: 3, shadowColor: '#3a3d8a' },
};

/** Ciel de nuit (fond) : dégradé bleu nuit + étoiles + lune. */
export function cielNuit(id: string, o: { lune?: { x: number; y: number } | false; seed?: number; horizon?: number } = {}): LayerInput[] {
  const rnd = seeded(o.seed ?? 5);
  const etoiles = Array.from({ length: 70 }, () => {
    const x = Math.round(rnd() * W), y = Math.round(260 + rnd() * ((o.horizon ?? 900) - 300)), r = +(1.5 + rnd() * 2.5).toFixed(1);
    return `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
  }).join(' ');
  const out: LayerInput[] = [
    { type: 'path', id: `${id}-ciel`, shape: { type: 'rect', x: 0, y: 0, width: W, height: H }, fill: gradient(180, ['#0e1236', 0], ['#26306b', 0.4], ['#5a4f8c', 0.58], ['#2a3a55', 0.6], ['#1c2a3a', 1]) },
    { type: 'path', id: `${id}-etoiles`, d: etoiles, fill: 'rgba(255,255,240,0.85)' },
  ];
  if (o.lune !== false) {
    const l = o.lune ?? { x: 820, y: 480 };
    out.push(
      { type: 'path', id: `${id}-lune-halo`, shape: { type: 'circle', cx: l.x, cy: l.y, r: 190 }, fill: { type: 'radial', center: { x: l.x, y: l.y }, radius: 190, stops: [['rgba(255,247,200,0.35)', 0], ['rgba(255,247,200,0)', 1]] } },
      { type: 'path', id: `${id}-lune`, shape: { type: 'circle', cx: l.x, cy: l.y, r: 62 }, fill: '#fff6c8', stroke: PT.ink, strokeWidth: 5 },
    );
  }
  return out;
}

/** Arbre feuillu (tronc + boule) ; origine au pied. */
export const arbreRond3D = (id: string, x: number, z: number, h: number, o: Partial<Object3DInput> & { teinte?: string } = {}): Object3DInput => {
  const { teinte, ...rest } = o;
  return {
    id, x, z, shadow: true, ...rest,
    children: [
      { id: `${id}-tronc`, geometry: { type: 'cylinder', radiusTop: 0.09 * h, radiusBottom: 0.13 * h, height: 0.5 * h, segments: 6 }, color: PT.trunk, y: 0.25 * h },
      { id: `${id}-feuilles`, geometry: { type: 'sphere', radius: 0.38 * h, detail: 1 }, color: teinte ?? '#3fa34d', y: 0.72 * h },
    ],
  };
};

/**
 * Case ronde (murs de terre, toit de chaume) ; porte vers +z.
 * `lumiere` : porte éclairée de l'intérieur (la nuit), qui s'éteint à `extinction`.
 */
export function case3D(id: string, x: number, z: number, o: Partial<Object3DInput> & { lumiere?: boolean; extinction?: number; echelle?: number } = {}): Object3DInput {
  const { lumiere, extinction, echelle = 1, ...rest } = o;
  const children: Object3DInput[] = [
    { id: `${id}-murs`, geometry: { type: 'cylinder', radiusTop: 1.15, radiusBottom: 1.2, height: 1.4, segments: 12 }, color: '#c98a5a', y: 0.7 },
    { id: `${id}-toit`, geometry: { type: 'cone', radius: 1.65, height: 1.5, segments: 12 }, color: '#e3b35b', y: 2.1 },
    { id: `${id}-porte`, geometry: { type: 'box', width: 0.55, height: 0.9, depth: 0.08 }, color: '#5b3a29', y: 0.45, z: 1.16, depthBias: -0.3 },
  ];
  if (lumiere)
    children.push({
      id: `${id}-lueur`,
      geometry: { type: 'box', width: 0.5, height: 0.85, depth: 0.08 },
      color: '#ffd77a',
      emissive: true,
      outline: false,
      y: 0.45,
      z: 1.2,
      depthBias: -0.35,
      ...(extinction !== undefined ? { keyframes: [kf3(extinction, { opacity: 1 }), kf3(extinction + 0.5, { opacity: 0, easing: 'ease-in' })] } : {}),
    });
  return { id, x, z, shadow: true, ...(echelle !== 1 ? { scale: echelle } : {}), ...rest, children };
}

/** Vache (zébu) ; origine au sol, tête vers +z. `chute` : se couche sur le flanc à cet instant. */
export function vache3D(id: string, x: number, z: number, o: Partial<Object3DInput> & { robe?: string; chute?: number } = {}): Object3DInput {
  const { robe, chute, ...rest } = o;
  const c = robe ?? '#f3efe6';
  const patte = (k: number, px: number, pz: number): Object3DInput => ({ id: `${id}-patte-${k}`, geometry: { type: 'box', width: 0.18, height: 0.6, depth: 0.18 }, color: c, x: px, y: 0.3, z: pz });
  return {
    id, x, z, shadow: true, ...rest,
    ...(chute !== undefined ? { keyframes: [kf3(chute, { rotate: 0, y: 0 }), kf3(chute + 0.6, { rotate: 88, y: 0.35, easing: 'ease-in' })] } : {}),
    children: [
      { id: `${id}-corps`, geometry: { type: 'box', width: 0.75, height: 0.6, depth: 1.4 }, color: c, y: 0.85 },
      { id: `${id}-bosse`, geometry: { type: 'sphere', radius: 0.25, detail: 0 }, color: c, y: 1.2, z: 0.45 },
      { id: `${id}-tete`, geometry: { type: 'box', width: 0.42, height: 0.42, depth: 0.5 }, color: c, y: 1.05, z: 0.9 },
      { id: `${id}-museau`, geometry: { type: 'box', width: 0.34, height: 0.2, depth: 0.12 }, color: '#e8a99a', y: 0.95, z: 1.18, depthBias: -0.1 },
      { id: `${id}-corne-g`, geometry: { type: 'cone', radius: 0.07, height: 0.35, segments: 5 }, color: '#f6e7c1', x: -0.2, y: 1.38, z: 0.85, rotate: 35 },
      { id: `${id}-corne-d`, geometry: { type: 'cone', radius: 0.07, height: 0.35, segments: 5 }, color: '#f6e7c1', x: 0.2, y: 1.38, z: 0.85, rotate: -35 },
      { id: `${id}-tache`, geometry: { type: 'box', width: 0.77, height: 0.35, depth: 0.5 }, color: '#7a5236', y: 0.95, z: -0.25 },
      patte(0, -0.24, 0.5), patte(1, 0.24, 0.5), patte(2, -0.24, -0.5), patte(3, 0.24, -0.5),
    ],
  };
}

/** Scène de verdict de la charte, posée sur un panneau sombre (lisible sur les décors clairs). */
export function verdictToon(A: ReturnType<typeof atelier>, id: string, rows: VerdictRow[], decor: LayerInput[] = []): SceneInput {
  const sc = A.verdictScene(id, rows);
  const panneau: LayerInput = {
    type: 'path',
    id: 'verdict-panneau',
    shape: { type: 'rect', x: 50, y: 345, width: W - 100, height: 820, radius: 48 },
    fill: 'rgba(24,18,48,0.84)',
    stroke: PT.ink,
    strokeWidth: 8,
    pivot: { x: W / 2, y: 755 },
    keyframes: [kf(0, { opacity: 0, scale: 0.9 }), kf(0.35, { opacity: 1, scale: 1, easing: 'back(1.6)' })],
  };
  sc.layers = [...decor, panneau, ...(sc.layers ?? [])];
  return sc;
}

/** Version « de nuit » d'objets 3D : couleurs multipliées par une teinte bleutée (sauf objets émissifs). */
export function nocturne(objs: Object3DInput[], f: [number, number, number] = [0.55, 0.6, 0.9]): Object3DInput[] {
  const sombre = (c: string) => '#' + [1, 3, 5].map((i, k) => Math.round(parseInt(c.slice(i, i + 2), 16) * f[k]!).toString(16).padStart(2, '0')).join('');
  return objs.map((o) => ({
    ...o,
    ...(typeof o.color === 'string' && /^#[0-9a-f]{6}$/i.test(o.color) && !o.emissive ? { color: sombre(o.color) } : {}),
    ...(o.children ? { children: nocturne(o.children, f) } : {}),
  }));
}

/** Bouffée de gaz / brume basse (sphère aplatie, translucide). */
export const brume3D = (id: string, o: Partial<Object3DInput> & { teinte?: string } = {}): Object3DInput => {
  const { teinte, ...rest } = o;
  return { id, geometry: { type: 'sphere', radius: 1, detail: 1 }, color: teinte ?? '#d6efe6', opacity: 0.72, scaleY: 0.5, ...rest };
};

/* ═══════════════════════ Effets & caméra ═══════════════════════ */

/** Flash plein écran. */
export const flash = (id: string, t: number, max = 0.9, color = '#fffbe8'): LayerInput => ({
  type: 'path',
  id,
  shape: { type: 'rect', x: 0, y: 0, width: W, height: H },
  fill: color,
  keyframes: [kf(t - 0.03, { opacity: 0 }), kf(t + 0.04, { opacity: max, easing: 'linear' }), kf(t + 0.75, { opacity: 0, easing: 'ease-out' })],
});

/** Secousse de caméra : petits écarts d'orbite autour de `base` (keyframes de calque scene3d). */
export const secousse = (t: number, base: number, amp = 2.2) => [0, 1, -0.8, 0.6, -0.35, 0].map((v, k) => kf(t + k * 0.06, { orbit: base + v * amp, easing: 'linear' }));

/** Position au sol d'une caméra en orbite (pour dégager le décor trop proche). */
export const camSol = (tx: number, tz: number, orbit: number, distance: number, tilt: number) => {
  const a = (orbit * Math.PI) / 180, c = Math.cos((tilt * Math.PI) / 180);
  return { x: tx + distance * Math.sin(a) * c, z: tz + distance * Math.cos(a) * c };
};

/** Plan de caméra (valeurs d'une keyframe de calque scene3d). */
export interface Plan { targetX?: number; targetY?: number; targetZ?: number; orbit?: number; tilt?: number; distance?: number }

/**
 * Position à l'écran (px) d'un point 3D vu depuis un plan fixe — mêmes formules que le moteur
 * (`renderScene3D`) : sert à poser une étiquette 2D sur un lieu du décor.
 */
export function projette(p: Plan, q: { x: number; y?: number; z: number }, fov = 40): { x: number; y: number } {
  const D = Math.PI / 180, yaw = (p.orbit ?? 0) * D, pitch = (p.tilt ?? 12) * D, d = p.distance ?? 10;
  const T = { x: p.targetX ?? 0, y: p.targetY ?? 0, z: p.targetZ ?? 0 };
  const C = { x: T.x + d * Math.sin(yaw) * Math.cos(pitch), y: T.y + d * Math.sin(pitch), z: T.z + d * Math.cos(yaw) * Math.cos(pitch) };
  let fx = T.x - C.x, fy = T.y - C.y, fz = T.z - C.z;
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;
  let rx = -fz, rz = fx;
  const rl = Math.hypot(rx, rz) || 1;
  rx /= rl; rz /= rl;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  const focal = H / 2 / Math.tan((fov * D) / 2);
  const dx = q.x - C.x, dy = (q.y ?? 0) - C.y, dz = q.z - C.z;
  const z = dx * fx + dy * fy + dz * fz;
  return { x: Math.round(W / 2 + ((dx * rx + dz * rz) * focal) / z), y: Math.round(H / 2 - ((dx * ux + dy * uy + dz * uz) * focal) / z) };
}

/** Calque scene3d avec les réglages de la charte (lumière, brouillard, contour). */
export function monde3D(id: string, objets: Object3DInput[], plan: Plan, keyframes: KeyframeInput[] = [], o: { nuit?: boolean; fog?: { color: string; near: number; far: number } | false; fov?: number } = {}): LayerInput {
  return {
    type: 'scene3d',
    id,
    camera: { fov: o.fov ?? 40, target: { x: plan.targetX ?? 0, y: plan.targetY ?? 0, z: plan.targetZ ?? 0 }, orbit: plan.orbit ?? 0, tilt: plan.tilt ?? 12, distance: plan.distance ?? 10 },
    keyframes,
    light: o.nuit ? LUMIERE.nuit : LUMIERE.jour,
    ...(o.fog === false ? {} : { fog: o.fog ?? (o.nuit ? { color: '#26306b', near: 18, far: 70 } : { color: PT.horizon, near: 22, far: 80 }) }),
    objects: objets,
  };
}

/** Bulle de texte BD (fond clair, contour encré). */
export function bulle(id: string, content: string, x: number, y: number, t0: number, t1: number, o: { size?: number; width?: number } = {}): LayerInput {
  const size = o.size ?? 52, w = o.width ?? 760;
  const lines = Math.max(1, Math.ceil((content.length * size * 0.5) / (w - 80)));
  const h = Math.round(lines * size * 1.25 + 70);
  return {
    type: 'group',
    id,
    pivot: { x, y },
    keyframes: [kf(t0, { scale: 0, opacity: 0 }), kf(t0 + 0.05, { opacity: 1, easing: 'linear' }), kf(t0 + 0.4, { scale: 1, easing: 'spring(260,14)' }), kf(t1 - 0.2, { opacity: 1, scale: 1 }), kf(t1, { opacity: 0, scale: 0.9, easing: 'ease-in' })],
    layers: [
      { type: 'path', id: `${id}-fond`, shape: { type: 'rect', x: x - w / 2, y: y - h / 2, width: w, height: h, radius: 36 }, fill: '#fffdf4', stroke: PT.ink, strokeWidth: 7, shadow: { color: alpha(PT.ink, 60), blur: 0, x: 0, y: 10 } },
      { type: 'text', id: `${id}-texte`, content, font: FT.title, size, weight: 400, color: PT.ink, anchor: { x, y }, maxWidth: w - 80, lineHeight: 1.2 },
    ],
  };
}

/** Étiquette BD (date, lieu) : cartouche jaune encré. */
export function cartouche(id: string, content: string, x: number, y: number, t0: number, t1: number, o: { size?: number; color?: string } = {}): LayerInput {
  const size = o.size ?? 56;
  const w = Math.round(content.length * size * 0.56 + 70), h = Math.round(size * 1.6);
  return {
    type: 'group',
    id,
    pivot: { x, y },
    keyframes: [kf(t0, { scale: 0, opacity: 0, rotate: -6 }), kf(t0 + 0.05, { opacity: 1, easing: 'linear' }), kf(t0 + 0.45, { scale: 1, rotate: -3, easing: 'spring(240,12)' }), kf(t1 - 0.2, { opacity: 1 }), kf(t1, { opacity: 0, easing: 'ease-in' })],
    layers: [
      { type: 'path', id: `${id}-fond`, shape: { type: 'rect', x: x - w / 2, y: y - h / 2, width: w, height: h, radius: 14 }, fill: o.color ?? PT.yellow, stroke: PT.ink, strokeWidth: 6, shadow: { color: alpha(PT.ink, 70), blur: 0, x: 0, y: 8 } },
      { type: 'text', id: `${id}-texte`, content, font: FT.title, size, weight: 400, color: PT.ink, anchor: { x, y: y + 2 } },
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
