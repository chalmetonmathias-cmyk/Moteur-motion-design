/**
 * L'Énigme Vraie — n°12 en « dessin animé 3D » : EXTRAIT de validation du style
 * (accroche + témoin, ≈ 17 s), même voix et même minutage que 12_toungouska.
 *
 * Décors low-poly (calque scene3d), caméra qui bouge, forêt soufflée par
 * l'onde de choc (chaque sapin bascule à l'arrivée de l'onde), personnage
 * articulé projeté par le souffle.
 */
import type { LayerInput, Object3DInput, SceneInput } from '../../../src/types/storyboard.ts';
import { CX, F, W, X, alpha, atelier, drawn, episode, gradient, header, kf, stampAt, type Segment } from '../charte.ts';
import { HABILLAGE_TOON, FT, PT, cabane3D, foret3D, kf3, personnage3D, sol3D, titreToon } from '../toon.ts';
import { NARRATION as N12 } from './12_toungouska.ts';

export const ID = '12_toungouska_3d';

/** Les deux premiers segments du n°12 (copies : le recalage sur la voix les modifie). */
const NARRATION: Segment[] = N12.slice(0, 2).map((s) => ({ ...s }));
const A = atelier(NARRATION, 17.2, { habillage: HABILLAGE_TOON, minTotal: 0 });
export const applyVoice = A.applyVoice;
const { seg, at, sceneFor } = A;
const CUES = A.cues;
const cue = (id: string, tLocal: number, type: 'stamp' | 'hit' | 'riser') => CUES.push({ t: +(seg(id).start + tLocal).toFixed(3), type });

const LIGHT = { direction: { x: -0.55, y: 1, z: 0.75 }, ambient: 0.5, bands: 3, shadowColor: '#8c80d0' };
const FOG = { color: PT.horizon, near: 22, far: 75 };

/** Flash blanc plein écran. */
const flash = (id: string, t: number, max = 0.9): LayerInput => ({
  type: 'path',
  id,
  shape: { type: 'rect', x: 0, y: 0, width: W, height: 1920 },
  fill: '#fffbe8',
  keyframes: [kf(t - 0.03, { opacity: 0 }), kf(t + 0.04, { opacity: max, easing: 'linear' }), kf(t + 0.75, { opacity: 0, easing: 'ease-out' })],
});

/** Lueur chaude sur le ciel (s'allume à t). */
const lueur = (id: string, t: number, cy: number, max = 1): LayerInput => ({
  type: 'path',
  id,
  shape: { type: 'rect', x: 0, y: 0, width: W, height: 1920 },
  fill: { type: 'radial', center: { x: CX, y: cy }, radius: 1100, stops: [[alpha('#ffe08a', 95), 0], [alpha(PT.fireOrange, 55), 0.35], [alpha('#ff6b3d', 0), 1]] },
  blend: 'screen',
  keyframes: [kf(t - 0.05, { opacity: 0 }), kf(t + 0.25, { opacity: max, easing: 'ease-out' }), kf(t + 3.5, { opacity: max * 0.45, easing: 'ease-in-out' })],
});

/** Secousse de caméra : petits écarts d'orbite autour de `base`. */
const secousse = (t: number, base: number, amp = 2.2) => [0, 1, -0.8, 0.6, -0.35, 0].map((v, k) => kf(t + k * 0.06, { orbit: base + v * amp, easing: 'linear' }));

/* ───────────── Scène 1 : la taïga soufflée ───────────── */

/** Position caméra (sol) pour une orbite autour d'une cible : sert à dégager les sapins trop proches. */
const camSol = (tx: number, tz: number, orbit: number, distance: number, tilt: number) => {
  const a = (orbit * Math.PI) / 180, c = Math.cos((tilt * Math.PI) / 180);
  return { x: tx + distance * Math.sin(a) * c, z: tz + distance * Math.cos(a) * c };
};

function sceneAccroche(): SceneInput {
  const s = 'accroche';
  const tB = at(s, 'explosion');
  const tAucun = at(s, 'aucun');
  const fin = seg(s).end - seg(s).start + X;
  cue(s, tB, 'hit');
  cue(s, tAucun + 0.1, 'stamp');

  // Explosion aérienne au-dessus de la taïga ; l'onde de choc couche les sapins
  // vers l'extérieur (motif « en papillon » vu d'en haut à la fin).
  const BX = 0, BY = 10, BZ = -44;
  const ONDE = 20; // vitesse de l'onde (unités/s), ralentie pour être lisible
  const arrivee = (x: number, z: number) => tB + 0.25 + Math.max(0, Math.hypot(x - BX, z - BZ) - 8) / ONDE;

  // Trois plans : face (bolide), côté (la vague couche la forêt), large (épicentre).
  const tCote = tB + 0.8, tLarge = tB + 1.9, tHaut = tAucun + 0.1;
  const FACE = { targetX: 0, targetY: 2, targetZ: -8, orbit: -4, tilt: 5, distance: 15 };
  const COTE = { targetX: -3, targetY: 1.2, targetZ: -13, orbit: 74, tilt: 5, distance: 11 };
  const COTE_FIN = { orbit: 64, distance: 10 };
  const HAUT = { targetX: 0, targetY: 0, targetZ: -42, orbit: 0, tilt: 72, distance: 32 };
  const cams = [camSol(FACE.targetX, FACE.targetZ, FACE.orbit, FACE.distance, FACE.tilt), camSol(COTE.targetX, COTE.targetZ, COTE.orbit, COTE.distance, COTE.tilt), camSol(COTE.targetX, COTE.targetZ, COTE_FIN.orbit, COTE_FIN.distance, COTE.tilt)];

  const soufflee = (prefix: string, seed: number, n: number, zone: { x0: number; x1: number; z0: number; z1: number }) => foret3D(prefix, seed, n, zone, {
    exclure: (x, z) => cams.some((c) => Math.hypot(x - c.x, z - c.z) < 5.5),
    extra: (x, z) => {
      const ta = arrivee(x, z);
      const pres = Math.hypot(x - BX, z - BZ) < 5;
      return {
        // Chaque sapin bascule dans le sens de l'onde (en s'éloignant de l'épicentre).
        rotateY: +((Math.atan2(x - BX, z - BZ) * 180) / Math.PI).toFixed(1),
        shadow: !pres,
        keyframes: pres ? [] : [kf3(ta, { rotateX: 0 }), kf3(ta + 0.38, { rotateX: 84, easing: 'ease-in' }), kf3(ta + 0.55, { rotateX: 78, easing: 'ease-out' })],
      };
    },
  });
  const arbres = [
    ...soufflee('pin', 11, 100, { x0: -30, x1: 30, z0: -74, z1: 4 }),
    ...soufflee('pin-c', 12, 45, { x0: -26, x1: 3, z0: -22, z1: -4 }), // bande vue de côté
    ...soufflee('pin-e', 13, 110, { x0: -13, x1: 13, z0: -57, z1: -27 }), // autour de l'épicentre (vue du dessus)
  ];
  // Sous l'explosion, les arbres restent debout mais perdent leurs branches.
  for (const a of arbres) {
    if (Math.hypot(a.x! - BX, a.z! - BZ) >= 5) continue;
    for (const c of a.children!.slice(1)) c.keyframes = [kf3(tB + 0.2, { scale: 1 }), kf3(tB + 0.45, { scale: 0, easing: 'ease-in' })];
  }

  // Boule de feu en couches (cœur clair devant) + fumée cartoon qui s'étale et monte.
  const couche = (id: string, color: string, taille: number, bias: number, opacite: number, retard: number): Object3DInput => ({
    id,
    geometry: { type: 'sphere', radius: 1, detail: 2 },
    color,
    emissive: true,
    outline: false,
    depthBias: bias,
    x: BX, y: BY, z: BZ,
    keyframes: [kf3(tB - 0.02, { scale: 0, opacity: opacite }), kf3(tB + retard, { scale: taille, easing: 'ease-out' }), kf3(tLarge, { scale: taille * 0.8, easing: 'ease-in-out' }), kf3(tLarge + 1, { scale: 0, easing: 'ease-in' })],
  });
  const fumees: Object3DInput[] = Array.from({ length: 9 }, (_, k) => {
    const a = (k / 9) * Math.PI * 2 + 0.3;
    const r = 6.5 + (k % 3) * 0.8;
    const dy = k % 2 ? 1.2 : -1.4;
    return {
      id: `fumee-${k}`,
      geometry: { type: 'rock', radius: 1, detail: 1, roughness: 0.3, seed: 40 + k },
      color: k % 2 ? '#6d5a7e' : '#8a7390',
      depthBias: 2,
      x: BX, y: BY, z: BZ,
      keyframes: [
        kf3(tB + 0.1, { scale: 0 }),
        kf3(tB + 0.9, { x: BX + Math.cos(a) * r, y: BY + dy, z: BZ + Math.sin(a) * r * 0.6, scale: 2.6 + (k % 3) * 0.5, rotateY: k * 40, easing: 'ease-out' }),
        kf3(tLarge + 0.2, { x: BX + Math.cos(a) * r * 0.8, y: BY + dy + 3, z: BZ + Math.sin(a) * r * 0.5, scale: 3 + (k % 3) * 0.5, rotateY: k * 40 + 30, easing: 'ease-in-out' }),
        kf3(tLarge + 1.1 + (k % 3) * 0.1, { y: BY + dy + 5, scale: 0, rotateY: k * 40 + 50, easing: 'ease-in' }),
      ],
    };
  });

  const objets: Object3DInput[] = [
    sol3D('sol', 3, { size: 130 }),
    ...arbres,
    // Le bolide (et sa traînée) plonge depuis le haut du cadre.
    ...[0, 0.05, 0.1, 0.16].map((d, k): Object3DInput => ({
      id: k ? `bolide-trainee-${k}` : 'bolide',
      geometry: { type: 'sphere', radius: 1.4 - k * 0.28, detail: 1 },
      color: k ? (k === 1 ? PT.fireOrange : '#ff7a3d') : PT.fire,
      emissive: true,
      outline: false,
      depthBias: k * 0.5,
      keyframes: [kf3(tB - 1.4 + d, { x: 13, y: 26, z: -74, opacity: 0 }), kf3(tB - 1.3 + d, { opacity: 1, easing: 'linear' }), kf3(tB + d * 0.3, { x: BX, y: BY, z: BZ, easing: 'ease-in' }), kf3(tB + 0.05, { opacity: 0, easing: 'linear' })],
    })),
    ...fumees,
    couche('boule-halo', '#ff7a3d', 7, 0, 0.45, 0.6),
    couche('boule', PT.fireOrange, 5, -6, 1, 0.45),
    couche('boule-coeur', PT.fire, 3.2, -12, 1, 0.3),
  ];
  const monde: LayerInput = {
    type: 'scene3d',
    id: 'taiga',
    camera: { fov: 42, target: { x: FACE.targetX, y: FACE.targetY, z: FACE.targetZ }, orbit: FACE.orbit, tilt: FACE.tilt, distance: FACE.distance },
    keyframes: [
      kf(0, { orbit: FACE.orbit }),
      kf(tB, { orbit: 1, easing: 'ease-in-out' }),
      ...secousse(tB + 0.05, 1, 2.6),
      // Coupe franche vers le plan de côté (la vague de l'onde de choc).
      kf(tCote - 0.001, { ...FACE, orbit: 1 }),
      kf(tCote, { ...COTE, easing: 'linear' }),
      ...secousse(tCote + 0.5, COTE.orbit + (COTE_FIN.orbit - COTE.orbit) * 0.3, 1.6),
      kf(tLarge, { ...COTE_FIN, targetX: COTE.targetX, targetY: COTE.targetY, targetZ: COTE.targetZ, tilt: COTE.tilt, easing: 'ease-out' }),
      // Grue : on s'élève au-dessus de l'épicentre — forêt couchée en étoile, et pas de trou.
      kf(tHaut, { ...HAUT, easing: 'ease-in-out' }),
      kf(fin, { orbit: HAUT.orbit + 10, distance: HAUT.distance + 3, easing: 'linear' }),
    ],
    light: LIGHT,
    fog: { color: PT.horizon, near: 26, far: 110 },
    objects: objets,
  };
  return sceneFor(s, [
    lueur('lueur', tB, 640),
    monde,
    {
      type: 'group',
      id: 'titres',
      keyframes: [kf(tB + 0.1, { opacity: 1, y: 0 }), kf(tB + 0.5, { opacity: 0, y: -60, easing: 'ease-in' })],
      layers: [
        titreToon('annee', '1908', 520, 230, 0.1),
        titreToon('lieu', 'SIBÉRIE · 30 JUIN', 680, 66, Math.max(0.4, at(s, 'sibérie') - 0.25), { color: PT.white }),
      ],
    },
    flash('eclair', tB),
    stampAt('aucun-cratere', 'Aucun cratère', tAucun + 0.1, CX, 1180, '#e63946', { size: 80, rotate: -8 }),
  ], { type: 'fade', duration: X, easing: 'ease-in-out' });
}

/* ───────────── Scène 2 : le témoin de Vanavara ───────────── */

/** Bras qui se plient vers la poitrine (« sa chemise semble prendre feu »), tapotent, puis se lèvent au souffle. */
const mainsSurChemise = (tChemise: number, tSouffle: number, cote: 1 | -1) => [
  kf3(tChemise - 0.3, { rotateX: 0, rotateY: 0, rotate: 0 }),
  kf3(tChemise + 0.15, { rotateX: -70, rotateY: 42 * cote, easing: 'back(1.6)' }),
  ...[0.3, 0.45, 0.6, 0.75, 0.9].map((d, k) => kf3(tChemise + d, { rotateX: k % 2 ? -70 : -58, easing: 'ease-in-out' })),
  kf3(tSouffle, { rotateX: -70, rotateY: 42 * cote }),
  kf3(tSouffle + 0.3, { rotateX: -170, rotateY: 0, rotate: -60 * cote, easing: 'ease-out' }),
];

function sceneTemoin(): SceneInput {
  const s = 'temoin';
  const tFend = at(s, 'fendre');
  const tChemise = at(s, 'chemise');
  const tSouffle = at(s, 'souffle');
  const fin = seg(s).end - seg(s).start + X;
  cue(s, tFend, 'hit');
  cue(s, tSouffle + 0.1, 'hit');

  const semenov = personnage3D('semenov', {
    assis: true,
    x: 0.7,
    y: 0.08,
    z: 1.6,
    depthBias: -0.6, // toujours devant la façade de la cabane
    keyframes: [
      kf3(tSouffle, { y: 0.08, z: 1.6, rotateX: 0 }),
      kf3(tSouffle + 0.35, { x: 1.7, y: 1.2, z: 2.9, rotateX: 45, easing: 'ease-out' }),
      kf3(tSouffle + 0.75, { x: 2.5, y: 0.12, z: 4, rotateX: 86, easing: 'ease-in' }),
      kf3(tSouffle + 0.9, { y: 0.32, easing: 'ease-out' }),
      kf3(tSouffle + 1.05, { y: 0.12, easing: 'ease-in' }),
    ],
    // Il lève la tête vers le ciel qui se fend, puis porte les mains à sa chemise brûlante.
    tete: { keyframes: [kf3(tFend - 0.3, { rotateX: 0 }), kf3(tFend + 0.2, { rotateX: -28, easing: 'ease-out' }), kf3(tChemise, { rotateX: -10, easing: 'ease-in-out' })] },
    bras: {
      g: { keyframes: mainsSurChemise(tChemise, tSouffle, 1) },
      d: { keyframes: mainsSurChemise(tChemise, tSouffle, -1) },
    },
  });
  const objets: Object3DInput[] = [
    sol3D('sol-2', 8, { size: 80 }),
    ...foret3D('pin2', 21, 46, { x0: -18, x1: 18, z0: -22, z1: 6 }, { exclure: (x, z) => (Math.abs(x) < 5 && z > -4) || (Math.abs(x) < 2.5 && z > -7) }),
    cabane3D('comptoir', { rotateY: -18 }),
  ];
  objets[objets.length - 1]!.children!.push(semenov); // assis sur le banc du perron
  const monde: LayerInput = {
    type: 'scene3d',
    id: 'vanavara',
    camera: { fov: 40, target: { x: 0.4, y: 1.3, z: 1 }, orbit: -30, tilt: 9, distance: 9 },
    keyframes: [
      kf(0, { orbit: -30, distance: 9 }),
      // Lente orbite pendant le récit, puis on passe de côté pour voir le souffle le projeter.
      kf(tSouffle - 0.15, { orbit: -48, distance: 9.5, targetX: 0.6, targetZ: 1.6, easing: 'ease-in-out' }),
      kf(tSouffle + 0.5, { orbit: -62, distance: 12, targetX: 1.5, targetZ: 3.4, easing: 'ease-out' }),
      ...secousse(tSouffle + 0.08, -60, 3),
      kf(fin, { orbit: -57, distance: 12, targetX: 2, targetZ: 4, easing: 'ease-in-out' }),
    ],
    light: LIGHT,
    fog: FOG,
    objects: objets,
  };
  const crack = 'M40,560 L170,520 L250,590 L370,512 L460,572 L580,500 L690,586 L790,516 L900,570 L1040,526';
  return sceneFor(s, [
    lueur('lueur-2', tFend, 540, 0.9),
    monde,
    drawn('fissure-halo', crack, tFend - 0.2, 0.45, { width: 30, color: alpha(PT.fireOrange, 70), easing: 'ease-out' }),
    drawn('fissure', crack, tFend - 0.2, 0.45, { width: 9, color: '#fffbe8', easing: 'ease-out' }),
    {
      type: 'text',
      id: 'distance',
      content: '{value} KM',
      font: FT.title,
      size: 150,
      weight: 400,
      color: gradient(180, ['#fff3a0', 0], [PT.yellow, 0.55], ['#ff9f1c', 1]),
      stroke: PT.ink,
      strokeWidth: 14,
      shadow: { color: alpha(PT.ink, 85), blur: 0, x: 0, y: 8 },
      anchor: { x: CX, y: 430 },
      keyframes: [kf(0, { value: 0, scale: 0.4, opacity: 0 }), kf(0.35, { scale: 1, opacity: 1, easing: 'spring(240,13)' }), kf(1.6, { value: 65, easing: 'ease-out' }), kf(tFend - 0.4, { opacity: 1 }), kf(tFend, { opacity: 0, easing: 'ease-in' })],
    },
    {
      type: 'component',
      ref: 'lower-third',
      start: Math.max(0.2, at(s, 'témoin') - 0.3),
      props: { name: 'S. Semenov', role: 'Témoin, à 65 km', font: F.title, roleFont: F.ui, size: 48, accent: PT.yellow, y: 1215, duration: 3 },
    },
    flash('souffle-flash', tSouffle, 0.55),
  ]);
}

/* ───────────── Storyboard ───────────── */

export function build() {
  CUES.length = 0;
  const scenes = [sceneAccroche(), sceneTemoin()];
  const storyboard = episode('L’Énigme Vraie — 12 · La Toungouska (3D, extrait)', scenes, [...header('DOSSIER N°12 · LA TOUNGOUSKA', A.total), ...A.captions()], { fonts: [FT.title], grain: 0.03 });
  return { storyboard, narration: NARRATION, cues: A.sortedCues(), total: A.total };
}

export const fiche = () => `# 12 — La Toungouska, style « dessin animé 3D » (extrait de validation)

- **Durée** : ${A.total} s (accroche + témoin)
- **But** : valider le nouveau style visuel avant de convertir les épisodes complets.
`;
