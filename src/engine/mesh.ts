/**
 * 3D low-poly "dessin animé" pour le calque `scene3d` — module PUR (aucun DOM).
 *
 * Chaîne : géométrie (générée une fois) → transformation des objets
 * (hiérarchie, keyframes) → caméra en orbite → projection perspective →
 * tri du peintre → polygones 2D prêts à peindre par le renderer.
 *
 * Style : ombrage par paliers (`bands`, cel-shading) teinté vers une couleur
 * d'ombre, contour encré sur la silhouette et les arêtes vives, brume de
 * profondeur optionnelle, ombres portées en tache au sol.
 *
 * Repère monde : y vers le haut, main droite. Angles en degrés.
 * Tout est fonction pure de t (aléatoire seedé) → rendu déterministe.
 */
import type { Geometry3D, NumberProp, Object3D, RGBA, Scene3DLayer, Vec3 } from '../types/storyboard.ts';
import { compileTracks, sampleNumber, type Tracks } from './keyframe.ts';

const DEG = Math.PI / 180;

/* ═══════════════════════════ Géométrie ═══════════════════════════ */

export interface Mesh {
  /** Positions xyz à plat. */
  pos: number[];
  /** Faces : indices de sommets, sens trigonométrique vu de l'extérieur. */
  faces: number[][];
  /** Arêtes : sommets a/b et faces adjacentes (f2 = -1 → bord libre). */
  edges: { a: number; b: number; f1: number; f2: number }[];
  /** Indices d'arêtes de chaque face (dans l'ordre de ses côtés). */
  faceEdges: number[][];
  /** Rayon englobant autour de l'origine de l'objet. */
  radius: number;
}

/** Générateur pseudo-aléatoire seedé (même suite que le reste du moteur). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Normale d'un polygone plan quelconque (méthode de Newell), non normalisée. */
function newell(pos: ArrayLike<number>, face: number[]): Vec3 {
  let x = 0, y = 0, z = 0;
  for (let i = 0; i < face.length; i++) {
    const a = face[i]! * 3, b = face[(i + 1) % face.length]! * 3;
    x += (pos[a + 1]! - pos[b + 1]!) * (pos[a + 2]! + pos[b + 2]!);
    y += (pos[a + 2]! - pos[b + 2]!) * (pos[a]! + pos[b]!);
    z += (pos[a]! - pos[b]!) * (pos[a + 1]! + pos[b + 1]!);
  }
  return { x, y, z };
}

/** Oriente les faces vers l'extérieur (objets fermés et à peu près convexes). */
function orientOutward(pos: number[], faces: number[][]): void {
  const n = pos.length / 3;
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < n; i++) { cx += pos[i * 3]!; cy += pos[i * 3 + 1]!; cz += pos[i * 3 + 2]!; }
  cx /= n; cy /= n; cz /= n;
  for (const f of faces) {
    const nm = newell(pos, f);
    let fx = 0, fy = 0, fz = 0;
    for (const i of f) { fx += pos[i * 3]!; fy += pos[i * 3 + 1]!; fz += pos[i * 3 + 2]!; }
    fx = fx / f.length - cx; fy = fy / f.length - cy; fz = fz / f.length - cz;
    if (nm.x * fx + nm.y * fy + nm.z * fz < 0) f.reverse();
  }
}

function finish(pos: number[], faces: number[][]): Mesh {
  const map = new Map<number, number>();
  const edges: Mesh['edges'] = [];
  const nv = pos.length / 3;
  const faceEdges = faces.map((f, fi) =>
    f.map((a, k) => {
      const b = f[(k + 1) % f.length]!;
      const key = Math.min(a, b) * nv + Math.max(a, b);
      const e = map.get(key);
      if (e === undefined) {
        map.set(key, edges.length);
        edges.push({ a, b, f1: fi, f2: -1 });
        return edges.length - 1;
      }
      if (edges[e]!.f2 === -1) edges[e]!.f2 = fi;
      return e;
    }),
  );
  let radius = 0;
  for (let i = 0; i < nv; i++) radius = Math.max(radius, Math.hypot(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!));
  return { pos, faces, edges, faceEdges, radius };
}

function box(w: number, h: number, d: number): Mesh {
  const pos: number[] = [];
  for (const x of [-w / 2, w / 2]) for (const y of [-h / 2, h / 2]) for (const z of [-d / 2, d / 2]) pos.push(x, y, z);
  // index = xi*4 + yi*2 + zi
  const faces = [[0, 4, 6, 2], [1, 3, 7, 5], [0, 1, 5, 4], [2, 6, 7, 3], [0, 2, 3, 1], [4, 5, 7, 6]];
  orientOutward(pos, faces);
  return finish(pos, faces);
}

function cylinder(rt: number, rb: number, h: number, seg: number): Mesh {
  const pos: number[] = [];
  const faces: number[][] = [];
  const ring = (r: number, y: number) => {
    const start = pos.length / 3;
    if (r <= 0) {
      pos.push(0, y, 0);
      return Array.from({ length: seg }, () => start);
    }
    for (let i = 0; i < seg; i++) pos.push(r * Math.cos((i / seg) * Math.PI * 2), y, r * Math.sin((i / seg) * Math.PI * 2));
    return Array.from({ length: seg }, (_, i) => start + i);
  };
  const bot = ring(rb, -h / 2);
  const top = ring(rt, h / 2);
  for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg;
    const f = [bot[i]!, bot[j]!, top[j]!, top[i]!].filter((v, k, a) => a.indexOf(v) === k);
    faces.push(f);
  }
  if (rb > 0) faces.push([...bot]);
  if (rt > 0) faces.push([...top]);
  orientOutward(pos, faces);
  return finish(pos, faces);
}

/** Icosphère : icosaèdre subdivisé `detail` fois (sommets partagés). */
function icosphere(r: number, detail: number, jitter?: (i: number) => number): Mesh {
  const t = (1 + Math.sqrt(5)) / 2;
  const v: number[][] = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let d = 0; d < detail; d++) {
    const cache = new Map<string, number>();
    const mid = (a: number, b: number) => {
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      let m = cache.get(key);
      if (m === undefined) {
        m = v.length;
        v.push([(v[a]![0]! + v[b]![0]!) / 2, (v[a]![1]! + v[b]![1]!) / 2, (v[a]![2]! + v[b]![2]!) / 2]);
        cache.set(key, m);
      }
      return m;
    };
    faces = faces.flatMap(([a, b, c]) => {
      const ab = mid(a!, b!), bc = mid(b!, c!), ca = mid(c!, a!);
      return [[a!, ab, ca], [b!, bc, ab], [c!, ca, bc], [ab, bc, ca]];
    });
  }
  const pos: number[] = [];
  v.forEach(([x, y, z], i) => {
    const l = Math.hypot(x!, y!, z!);
    const k = (r * (jitter ? jitter(i) : 1)) / l;
    pos.push(x! * k, y! * k, z! * k);
  });
  orientOutward(pos, faces);
  return finish(pos, faces);
}

/** Terrain : grille triangulée, collines douces (somme de sinusoïdes seedées). */
function terrain(w: number, d: number, seg: number, h: number, seed: number): Mesh {
  const r = rng(seed);
  const waves = Array.from({ length: 4 }, (_, k) => ({ fx: (0.6 + r() * 1.2) * (k + 1), fz: (0.6 + r() * 1.2) * (k + 1), p: r() * Math.PI * 2, a: 1 / (k + 1.5) }));
  const pos: number[] = [];
  for (let j = 0; j <= seg; j++)
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, vv = j / seg;
      let y = 0;
      for (const wv of waves) y += wv.a * Math.sin(u * wv.fx * Math.PI + wv.p) * Math.cos(vv * wv.fz * Math.PI + wv.p * 0.7);
      pos.push((u - 0.5) * w, y * h, (vv - 0.5) * d);
    }
  const faces: number[][] = [];
  const at = (i: number, j: number) => j * (seg + 1) + i;
  for (let j = 0; j < seg; j++)
    for (let i = 0; i < seg; i++) {
      // Diagonale alternée : facettes moins régulières.
      if ((i + j) % 2) faces.push([at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]);
      else faces.push([at(i, j), at(i + 1, j), at(i, j + 1)], [at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
    }
  for (const f of faces) if (newell(pos, f).y < 0) f.reverse();
  return finish(pos, faces);
}

/** Extrusion d'un polygone (x, y) le long de z, centrée. */
function prism(points: number[], depth: number): Mesh {
  const n = points.length / 2;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += points[i * 2]! * points[j * 2 + 1]! - points[j * 2]! * points[i * 2 + 1]!;
  }
  const order = Array.from({ length: n }, (_, i) => i);
  if (area < 0) order.reverse(); // polygone remis dans le sens trigonométrique
  const pos: number[] = [];
  for (const z of [-depth / 2, depth / 2]) for (const i of order) pos.push(points[i * 2]!, points[i * 2 + 1]!, z);
  const back = Array.from({ length: n }, (_, i) => i);
  const front = Array.from({ length: n }, (_, i) => n + i);
  const faces: number[][] = [front, [...back].reverse()];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    faces.push([back[i]!, back[j]!, front[j]!, front[i]!]);
  }
  return finish(pos, faces);
}

export function buildMesh(g: Geometry3D): Mesh {
  switch (g.type) {
    case 'box':
      return box(g.width, g.height, g.depth);
    case 'cylinder':
      return cylinder(g.radiusTop, g.radiusBottom, g.height, g.segments);
    case 'sphere':
      return icosphere(g.radius, g.detail);
    case 'rock': {
      const r = rng(g.seed);
      const amp: number[] = [];
      return icosphere(g.radius, g.detail, (i) => (amp[i] ??= 1 + g.roughness * (r() * 2 - 1)));
    }
    case 'terrain':
      return terrain(g.width, g.depth, g.segments, g.height, g.seed);
    case 'prism':
      return prism(g.points, g.depth);
  }
}

/* ═══════════════════════════ Objets compilés ═══════════════════════════ */

export interface RObject3D {
  model: Object3D;
  tracks: Tracks;
  mesh?: Mesh;
  children: RObject3D[];
  /** Rayon de l'empreinte au sol (plan xz, repère local) — taille de l'ombre portée. */
  footprint: number;
  /** Bas et haut de l'objet (y local) : l'ombre suit le milieu de cet axe quand l'objet bascule. */
  yMin: number;
  yMax: number;
}

export function compileObjects(objects: Object3D[]): RObject3D[] {
  return objects.map((o) => {
    const mesh = o.geometry ? buildMesh(o.geometry) : undefined;
    const children = compileObjects(o.children);
    let footprint = 0, yMin = Infinity, yMax = -Infinity;
    if (mesh)
      for (let i = 0; i < mesh.pos.length; i += 3) {
        footprint = Math.max(footprint, Math.hypot(mesh.pos[i]!, mesh.pos[i + 2]!));
        yMin = Math.min(yMin, mesh.pos[i + 1]!);
        yMax = Math.max(yMax, mesh.pos[i + 1]!);
      }
    for (const c of children) {
      const b = c.model.base;
      footprint = Math.max(footprint, Math.hypot(b.x, b.z) + c.footprint * b.scale * Math.max(b.scaleX, b.scaleZ));
      if (c.yMin <= c.yMax) {
        const k = b.scale * b.scaleY;
        yMin = Math.min(yMin, b.y + c.yMin * k);
        yMax = Math.max(yMax, b.y + c.yMax * k);
      }
    }
    return { model: o, tracks: compileTracks(o.keyframes), mesh, children, footprint, yMin, yMax };
  });
}

function onum(o: RObject3D, prop: NumberProp, t: number): number {
  const tr = o.tracks.numbers[prop];
  return tr ? sampleNumber(tr, t) : o.model.base[prop];
}

/** Matrice affine 3×4 (lignes) : [m00 m01 m02 tx, m10 m11 m12 ty, m20 m21 m22 tz]. */
type M34 = number[];
const IDENTITY: M34 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];

function mul(a: M34, b: M34): M34 {
  const o = new Array<number>(12);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) o[r * 4 + c] = a[r * 4]! * b[c]! + a[r * 4 + 1]! * b[4 + c]! + a[r * 4 + 2]! * b[8 + c]!;
    o[r * 4 + 3] = a[r * 4]! * b[3]! + a[r * 4 + 1]! * b[7]! + a[r * 4 + 2]! * b[11]! + a[r * 4 + 3]!;
  }
  return o;
}

/** Transformation locale : translation · Ry · Rx · Rz · échelle. */
function localMatrix(o: RObject3D, t: number): M34 {
  const ry = onum(o, 'rotateY', t) * DEG, rx = onum(o, 'rotateX', t) * DEG, rz = onum(o, 'rotate', t) * DEG;
  const s = onum(o, 'scale', t);
  const sx = s * onum(o, 'scaleX', t), sy = s * onum(o, 'scaleY', t), sz = s * onum(o, 'scaleZ', t);
  const cy = Math.cos(ry), sY = Math.sin(ry), cx = Math.cos(rx), sX = Math.sin(rx), cz = Math.cos(rz), sZ = Math.sin(rz);
  // R = Ry · Rx · Rz
  const r00 = cy * cz + sY * sX * sZ, r01 = -cy * sZ + sY * sX * cz, r02 = sY * cx;
  const r10 = cx * sZ, r11 = cx * cz, r12 = -sX;
  const r20 = -sY * cz + cy * sX * sZ, r21 = sY * sZ + cy * sX * cz, r22 = cy * cx;
  return [r00 * sx, r01 * sy, r02 * sz, onum(o, 'x', t), r10 * sx, r11 * sy, r12 * sz, onum(o, 'y', t), r20 * sx, r21 * sy, r22 * sz, onum(o, 'z', t)];
}

/* ═══════════════════════════ Rendu d'une frame ═══════════════════════════ */

export interface Camera3D {
  orbit: number;
  tilt: number;
  distance: number;
  /** Point visé (animable via targetX/Y/Z). */
  target: Vec3;
}

export interface Poly2D {
  /** Points 2D à plat (coordonnées locales du calque, origine = centre de la vue). */
  pts: number[];
  fill: RGBA;
  /** Couples d'indices de points (dans `pts`) à encrer. */
  ink: number[];
  depth: number;
}

export interface Frame3D {
  ground: Poly2D[];
  shadows: Poly2D[];
  polys: Poly2D[];
}

const mix = (a: RGBA, b: RGBA, k: number): RGBA => ({ r: a.r + (b.r - a.r) * k, g: a.g + (b.g - a.g) * k, b: a.b + (b.b - a.b) * k, a: a.a + (b.a - a.a) * k });
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Calcule les polygones d'une frame. `objects` = objets compilés du calque,
 * `t` = temps local du calque, `cam` = caméra échantillonnée par le renderer.
 */
export function renderScene3D(layer: Scene3DLayer, objects: RObject3D[], cam: Camera3D, t: number): Frame3D {
  const { fov } = layer.camera;
  const { target } = cam;
  const yaw = cam.orbit * DEG, pitch = cam.tilt * DEG;
  const C = {
    x: target.x + cam.distance * Math.sin(yaw) * Math.cos(pitch),
    y: target.y + cam.distance * Math.sin(pitch),
    z: target.z + cam.distance * Math.cos(yaw) * Math.cos(pitch),
  };
  // Base caméra : f (avant), r (droite), u (haut).
  let fx = target.x - C.x, fy = target.y - C.y, fz = target.z - C.z;
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;
  let rx = -fz, rz = fx; // cross(f, up=(0,1,0))
  const rl = Math.hypot(rx, rz) || 1;
  rx /= rl; rz /= rl;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  const focal = layer.height / 2 / Math.tan((fov * DEG) / 2);
  const NEAR = 0.05;
  const margin = (layer.outline?.width ?? 0) + 2;
  const halfW = layer.width / 2 + margin, halfH = layer.height / 2 + margin;

  const L = layer.light.direction;
  const ll = Math.hypot(L.x, L.y, L.z) || 1;
  const lx = L.x / ll, ly = L.y / ll, lz = L.z / ll;
  const { ambient, bands, shadowColor } = layer.light;
  const cosCrease = layer.outline ? Math.cos(layer.outline.crease * DEG) : 1;

  const out: Frame3D = { ground: [], shadows: [], polys: [] };

  // Le biais de profondeur s'additionne le long de la hiérarchie (un groupe entier peut passer devant).
  const visit = (o: RObject3D, parent: M34, parentAlpha: number, parentBias: number) => {
    const alpha = clamp01(onum(o, 'opacity', t)) * parentAlpha;
    if (alpha <= 0.002) return;
    const M = mul(parent, localMatrix(o, t));
    const bias = parentBias + o.model.depthBias;
    if (o.model.shadow) castShadow(o, M, alpha);
    const mesh = o.mesh;
    if (mesh) emit(o, mesh, M, alpha, bias);
    for (const c of o.children) visit(c, M, alpha, bias);
  };

  // Ombre portée : tache elliptique sur le plan y = 0, sous l'objet (s'estompe avec la hauteur).
  const castShadow = (o: RObject3D, M: M34, alpha: number) => {
    // Centre : milieu de l'axe vertical local (un sapin couché projette son ombre sous son tronc, pas sous son pied).
    const mid = o.yMin <= o.yMax ? (o.yMin + o.yMax) / 2 : 0;
    const ox = M[1]! * mid + M[3]!, oy = M[7]!, oz = M[9]! * mid + M[11]!;
    const sc = Math.max(Math.hypot(M[0]!, M[4]!, M[8]!), Math.hypot(M[2]!, M[6]!, M[10]!));
    const r = o.footprint * sc * 1.05;
    if (r <= 0) return;
    const fade = clamp01(1 - Math.max(0, oy) / (r * 6 + 1e-6));
    if (fade <= 0) return;
    const pts: number[] = [];
    let depth = 0;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const dx = ox + r * Math.cos(a) - C.x, dy = 0.002 - C.y, dz = oz + r * Math.sin(a) - C.z;
      const z = dx * fx + dy * fy + dz * fz;
      if (z < NEAR) return;
      depth += z;
      pts.push(((dx * rx + dz * rz) * focal) / z, (-(dx * ux + dy * uy + dz * uz) * focal) / z);
    }
    out.shadows.push({ pts, fill: { ...shadowColor, a: 0.45 * fade * alpha }, ink: [], depth: depth / 20 });
  };

  const emit = (o: RObject3D, mesh: Mesh, M: M34, alpha: number, bias: number) => {
    const n = mesh.pos.length / 3;
    const w = new Array<number>(n * 3); // monde
    const c = new Array<number>(n * 3); // caméra (x droite, y haut, z profondeur)
    for (let i = 0; i < n; i++) {
      const x = mesh.pos[i * 3]!, y = mesh.pos[i * 3 + 1]!, z = mesh.pos[i * 3 + 2]!;
      const wx = M[0]! * x + M[1]! * y + M[2]! * z + M[3]!;
      const wy = M[4]! * x + M[5]! * y + M[6]! * z + M[7]!;
      const wz = M[8]! * x + M[9]! * y + M[10]! * z + M[11]!;
      w[i * 3] = wx; w[i * 3 + 1] = wy; w[i * 3 + 2] = wz;
      const dx = wx - C.x, dy = wy - C.y, dz = wz - C.z;
      c[i * 3] = dx * rx + dz * rz;
      c[i * 3 + 1] = dx * ux + dy * uy + dz * uz;
      c[i * 3 + 2] = dx * fx + dy * fy + dz * fz;
    }
    // Normales monde + orientation vers la caméra.
    const normals = mesh.faces.map((f) => {
      const nm = newell(w, f);
      const l = Math.hypot(nm.x, nm.y, nm.z) || 1;
      return { x: nm.x / l, y: nm.y / l, z: nm.z / l };
    });
    const front = mesh.faces.map((f, k) => {
      const v = f[0]! * 3;
      const nm = normals[k]!;
      return nm.x * (C.x - w[v]!) + nm.y * (C.y - w[v + 1]!) + nm.z * (C.z - w[v + 2]!) > 0;
    });
    const m = o.model;
    const inked = !!layer.outline && m.outline;

    mesh.faces.forEach((f, k) => {
      if (!front[k]) return;
      // Sommets en repère caméra ; une face qui traverse le plan proche est découpée
      // (Sutherland–Hodgman) au lieu d'être jetée : pas de trou dans le sol près de la caméra.
      // from[j] = côté d'origine de l'arête (sommet j → j+1) du polygone obtenu, -1 = coupe.
      const n = f.length;
      let nIn = 0;
      for (const i of f) if (c[i * 3 + 2]! >= NEAR) nIn++;
      if (nIn === 0) return;
      const vx: number[] = [], vy: number[] = [], vz: number[] = [], from: number[] = [];
      for (let j = 0; j < n; j++) {
        const a = f[j]!, b = f[(j + 1) % n]!;
        const az = c[a * 3 + 2]!, bz = c[b * 3 + 2]!;
        const coupe = () => {
          const u = (NEAR - az) / (bz - az);
          vx.push(c[a * 3]! + (c[b * 3]! - c[a * 3]!) * u);
          vy.push(c[a * 3 + 1]! + (c[b * 3 + 1]! - c[a * 3 + 1]!) * u);
          vz.push(NEAR);
        };
        if (az >= NEAR) {
          vx.push(c[a * 3]!); vy.push(c[a * 3 + 1]!); vz.push(az); from.push(j);
          if (bz < NEAR) { coupe(); from.push(-1); }
        } else if (bz >= NEAR) {
          coupe(); from.push(j);
        }
      }
      if (vz.length < 3) return;
      let depth = 0;
      const pts: number[] = [];
      for (let j = 0; j < vz.length; j++) {
        depth += vz[j]!;
        pts.push((vx[j]! * focal) / vz[j]!, (-vy[j]! * focal) / vz[j]!);
      }
      // Face entièrement hors champ (d'un même côté du cadre) : rien à dessiner.
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let p = 0; p < pts.length; p += 2) {
        const px = pts[p]!, py = pts[p + 1]!;
        if (px < x0) x0 = px;
        if (px > x1) x1 = px;
        if (py < y0) y0 = py;
        if (py > y1) y1 = py;
      }
      if (x1 < -halfW || x0 > halfW || y1 < -halfH || y0 > halfH) return;
      // Profondeur réelle (brouillard) ; le biais ne sert qu'au tri du peintre.
      depth /= vz.length;

      let col: RGBA;
      if (m.emissive) col = m.color;
      else {
        const nm = normals[k]!;
        const lam = Math.max(0, nm.x * lx + nm.y * ly + nm.z * lz);
        const q = bands > 1 ? Math.min(bands - 1, Math.floor(lam * bands)) / (bands - 1) : lam;
        // Cel-shading : la face non éclairée est la couleur MULTIPLIÉE par la teinte
        // d'ombre (garde la saturation, comme une ombre de dessin animé).
        const lit = ambient + (1 - ambient) * q;
        const tone = (ch: number, tint: number) => ch * (tint / 255 + (1 - tint / 255) * lit);
        col = { r: tone(m.color.r, shadowColor.r), g: tone(m.color.g, shadowColor.g), b: tone(m.color.b, shadowColor.b), a: m.color.a };
      }
      if (layer.fog && !m.emissive) col = { ...mix(col, layer.fog.color, clamp01((depth - layer.fog.near) / Math.max(1e-6, layer.fog.far - layer.fog.near)) * layer.fog.color.a), a: col.a };
      col = { ...col, a: col.a * alpha };

      // Encrage : bord libre, silhouette (voisine de dos) ou arête vive.
      const ink: number[] = [];
      if (inked) {
        const encre = mesh.faceEdges[k]!.map((e) => {
          const ed = mesh.edges[e]!;
          const other = ed.f1 === k ? ed.f2 : ed.f1;
          if (other < 0 || !front[other]) return true;
          const a = normals[k]!, b = normals[other]!;
          return a.x * b.x + a.y * b.y + a.z * b.z < cosCrease;
        });
        for (let j = 0; j < from.length; j++) if (from[j]! >= 0 && encre[from[j]!]) ink.push(j, (j + 1) % from.length);
      }
      (m.ground ? out.ground : out.polys).push({ pts, fill: col, ink, depth: depth + bias });
    });

  };

  for (const o of objects) visit(o, IDENTITY, 1, 0);
  const far = (a: Poly2D, b: Poly2D) => b.depth - a.depth;
  out.ground.sort(far);
  out.polys.sort(far);
  return out;
}
