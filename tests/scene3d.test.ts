import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseStoryboard } from '../src/parser/parser.ts';
import { buildMesh, compileObjects, renderScene3D, type Mesh } from '../src/engine/mesh.ts';
import type { Scene3DLayer } from '../src/types/storyboard.ts';

/** Storyboard minimal avec un calque scene3d. */
const avec3D = (layer: Record<string, unknown>) => ({
  meta: { width: 1080, height: 1920, fps: 60 },
  scenes: [{ id: 's', duration: 2, layers: [{ id: 'monde', type: 'scene3d', ...layer }] }],
});

const parse3D = (layer: Record<string, unknown>): Scene3DLayer => {
  const r = parseStoryboard(avec3D(layer));
  assert.ok(r.ok, JSON.stringify(!r.ok && r.errors));
  return r.storyboard.scenes[0]!.layers[0] as Scene3DLayer;
};

/** Volume signé d'un maillage fermé (théorème de divergence) : > 0 si les faces regardent vers l'extérieur. */
function volume(m: Mesh): number {
  let v = 0;
  for (const f of m.faces)
    for (let i = 1; i + 1 < f.length; i++) {
      const [a, b, c] = [f[0]!, f[i]!, f[i + 1]!].map((k) => [m.pos[k * 3]!, m.pos[k * 3 + 1]!, m.pos[k * 3 + 2]!]);
      v += (a![0]! * (b![1]! * c![2]! - b![2]! * c![1]!) - a![1]! * (b![0]! * c![2]! - b![2]! * c![0]!) + a![2]! * (b![0]! * c![1]! - b![1]! * c![0]!)) / 6;
    }
  return v;
}

test('géométries fermées : faces orientées vers l’extérieur, volume attendu', () => {
  const cube = buildMesh({ type: 'box', width: 2, height: 3, depth: 4 });
  assert.ok(Math.abs(volume(cube) - 24) < 1e-9);
  assert.ok(cube.edges.every((e) => e.f2 >= 0), 'un cube est fermé : chaque arête a deux faces');
  const boule = buildMesh({ type: 'sphere', radius: 1, detail: 3 });
  assert.ok(volume(boule) > 4 && volume(boule) < (4 / 3) * Math.PI + 1e-9);
  const cone = buildMesh({ type: 'cylinder', radiusTop: 0, radiusBottom: 1, height: 2, segments: 32 });
  assert.ok(Math.abs(volume(cone) - (2 * Math.PI) / 3) < 0.05);
  const toit = buildMesh({ type: 'prism', points: [-1, 0, 1, 0, 0, 1], depth: 2 });
  assert.ok(Math.abs(volume(toit) - 2) < 1e-9);
});

test('rocher et terrain : déterministes (même graine → même maillage)', () => {
  const a = buildMesh({ type: 'rock', radius: 1, detail: 1, roughness: 0.3, seed: 7 });
  const b = buildMesh({ type: 'rock', radius: 1, detail: 1, roughness: 0.3, seed: 7 });
  const c = buildMesh({ type: 'rock', radius: 1, detail: 1, roughness: 0.3, seed: 8 });
  assert.deepEqual(a.pos, b.pos);
  assert.notDeepEqual(a.pos, c.pos);
  assert.ok(volume(a) > 0);
});

test('parser scene3d : défauts, cône → cylindre, cible de caméra animable', () => {
  const l = parse3D({
    camera: { target: { x: 1, y: 2, z: 3 }, orbit: 30 },
    keyframes: [{ t: 0, targetX: 1 }, { t: 1, targetX: 5, tilt: 40 }],
    objects: [{ id: 'sapin', geometry: { type: 'cone', radius: 1, height: 2 }, color: '#2f9a5e' }],
  });
  assert.equal(l.width, 1080);
  assert.equal(l.camera.fov, 40);
  assert.equal(l.base.orbit, 30);
  assert.equal(l.base.tilt, 15);
  assert.deepEqual([l.base.targetX, l.base.targetY, l.base.targetZ], [1, 2, 3]);
  assert.equal(l.light.bands, 3);
  assert.ok(l.outline && l.outline.crease === 50);
  const g = l.objects[0]!.geometry!;
  assert.equal(g.type, 'cylinder');
  assert.ok(g.type === 'cylinder' && g.radiusTop === 0 && g.radiusBottom === 1);
});

test('parser scene3d : erreurs avec chemin JSON et suggestion', () => {
  const r = parseStoryboard(
    avec3D({
      camera: { tilt: 120 },
      objects: [
        { id: 'a', geometry: { type: 'sphere', radius: -1 } },
        { id: 'b', geometry: { type: 'spher' } },
        { id: 'c', geometry: { type: 'prism', points: [0, 0, 1, 0] } },
      ],
    }),
  );
  assert.equal(r.ok, false);
  if (r.ok) return;
  const byPath = Object.fromEntries(r.errors.map((e) => [e.path, e.message]));
  assert.ok(byPath['scenes[0].layers[0].camera.tilt'], JSON.stringify(byPath));
  assert.ok(byPath['scenes[0].layers[0].objects[0].geometry.radius']);
  assert.match(byPath['scenes[0].layers[0].objects[1].geometry.type'] ?? '', /Vouliez-vous dire « sphere »/);
  assert.ok(Object.keys(byPath).some((p) => p.startsWith('scenes[0].layers[0].objects[2].geometry')));

  const w = parseStoryboard(avec3D({ objects: [{ id: 'a', geometry: { type: 'box' }, rotationY: 10 }] }));
  assert.ok(w.ok);
  assert.ok(w.warnings.some((x) => x.path === 'scenes[0].layers[0].objects[0].rotationY' && /« rotateY »/.test(x.message)));
});

test('rendu 3D : un cube visé est centré, encré, et la projection est déterministe', () => {
  const l = parse3D({ camera: { orbit: 20, tilt: 25, distance: 6 }, objects: [{ id: 'cube', geometry: { type: 'box' }, color: '#ff0000' }] });
  const objs = compileObjects(l.objects);
  const cam = { orbit: 20, tilt: 25, distance: 6, target: { x: 0, y: 0, z: 0 } };
  const f = renderScene3D(l, objs, cam, 0);
  assert.equal(f.polys.length, 3, 'trois faces visibles en vue de trois quarts');
  const xs = f.polys.flatMap((p) => p.pts.filter((_, i) => i % 2 === 0));
  const ys = f.polys.flatMap((p) => p.pts.filter((_, i) => i % 2 === 1));
  assert.ok(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2) < 40, 'centré horizontalement');
  assert.ok(Math.abs((Math.min(...ys) + Math.max(...ys)) / 2) < 60, 'centré verticalement');
  assert.ok(f.polys.every((p) => p.ink.length > 0), 'contours de silhouette encrés');
  // Cel-shading : les faces visibles ont des teintes différentes, sans dépasser la couleur d'origine.
  assert.equal(new Set(f.polys.map((p) => Math.round(p.fill.r))).size > 1, true);
  assert.ok(f.polys.every((p) => p.fill.r <= 255 && p.fill.g === 0));
  assert.deepEqual(renderScene3D(l, objs, cam, 0), f);
});

test('rendu 3D : faces hors champ ignorées, biais de profondeur hérité', () => {
  const l = parse3D({
    camera: { distance: 8, tilt: 0 },
    objects: [
      { id: 'loin', geometry: { type: 'box' }, x: 400 },
      { id: 'mur', geometry: { type: 'box', width: 4, height: 4, depth: 0.2 }, z: 0 },
      { id: 'groupe', z: -1, depthBias: -5, children: [{ id: 'devant', geometry: { type: 'box', width: 0.5, height: 0.5, depth: 0.5 }, color: '#00ff00' }] },
    ],
  });
  const f = renderScene3D(l, compileObjects(l.objects), { orbit: 0, tilt: 0, distance: 8, target: { x: 0, y: 0, z: 0 } }, 0);
  const xs = f.polys.flatMap((p) => p.pts.filter((_, i) => i % 2 === 0));
  assert.ok(Math.max(...xs) < 1000, 'le cube hors champ n’est pas émis');
  // Le petit cube est derrière le mur, mais le biais du groupe le fait dessiner en dernier.
  assert.equal(f.polys[f.polys.length - 1]!.fill.g > 0, true);
});

test('ombre portée : suit le milieu d’un objet couché', () => {
  const sapin = (rotateX: number) =>
    parse3D({ objects: [{ id: 'sapin', shadow: true, rotateX, children: [{ id: 'fut', geometry: { type: 'cylinder', radiusTop: 0.2, radiusBottom: 0.2, height: 4 }, y: 2 }] }] });
  const cam = { orbit: 0, tilt: 89, distance: 20, target: { x: 0, y: 0, z: 0 } };
  const centre = (l: Scene3DLayer) => {
    const p = renderScene3D(l, compileObjects(l.objects), cam, 0).shadows[0]!.pts;
    return p.filter((_, i) => i % 2 === 1).reduce((a, b) => a + b, 0) / (p.length / 2);
  };
  const debout = centre(sapin(0));
  const couche = centre(sapin(90));
  assert.ok(Math.abs(debout) < 5);
  assert.ok(Math.abs(couche - debout) > 100, `l'ombre doit se déplacer (${debout} → ${couche})`);
});

test('plan proche : un sol qui passe derrière la caméra est découpé, pas supprimé', () => {
  const l = parse3D({ objects: [{ id: 'sol', geometry: { type: 'box', width: 60, height: 0.1, depth: 60 }, color: '#55aa55' }] });
  const f = renderScene3D(l, compileObjects(l.objects), { orbit: 0, tilt: 20, distance: 3, target: { x: 0, y: 0, z: 0 } }, 0);
  assert.ok(f.polys.length > 0, 'le dessus du sol doit rester visible');
  const ys = f.polys.flatMap((p) => p.pts.filter((_, i) => i % 2 === 1));
  assert.ok(Math.max(...ys) > l.height / 2, 'le sol découpé descend jusqu’au bas de l’image');
  assert.ok(f.polys.every((p) => p.pts.every(Number.isFinite)));
});

test('brouillard : le biais de profondeur change l’ordre de tri, pas la teinte', () => {
  const l = parse3D({
    fog: { color: '#ffffff', near: 5, far: 20 },
    camera: { distance: 8, tilt: 30 },
    objects: [{ id: 'eau', geometry: { type: 'box', width: 2, height: 0.1, depth: 2 }, color: '#0000ff', ground: true, depthBias: 60 }],
  });
  const f = renderScene3D(l, compileObjects(l.objects), { orbit: 0, tilt: 30, distance: 8, target: { x: 0, y: 0, z: 0 } }, 0);
  const dessus = f.ground.reduce((a, p) => (p.fill.b > a.fill.b ? p : a));
  assert.ok(dessus.fill.r < 120, `l'eau à 8 m ne doit pas être noyée dans le brouillard (r = ${Math.round(dessus.fill.r)})`);
  assert.ok(dessus.depth > 60, 'le biais reste appliqué au tri');
});

test('projette (toon.ts) : même position à l’écran que le moteur', async () => {
  const { projette } = await import('../chaines/lenigme-vraie/toon.ts');
  const p = { x: 1, y: 0.8, z: 1 };
  const plan = { targetX: 0.5, targetY: 0.2, targetZ: 0, orbit: 30, tilt: 20, distance: 9 };
  const l = parse3D({ camera: { orbit: 30, tilt: 20, distance: 9 }, objects: [{ id: 'repere', geometry: { type: 'box', width: 0.05, height: 0.05, depth: 0.05 }, ...p }] });
  const f = renderScene3D(l, compileObjects(l.objects), { orbit: 30, tilt: 20, distance: 9, target: { x: 0.5, y: 0.2, z: 0 } }, 0);
  const xs = f.polys.flatMap((q) => q.pts.filter((_, i) => i % 2 === 0));
  const ys = f.polys.flatMap((q) => q.pts.filter((_, i) => i % 2 === 1));
  const e = projette(plan, p);
  assert.ok(Math.abs(540 + (Math.min(...xs) + Math.max(...xs)) / 2 - e.x) <= 3, `x : ${e.x}`);
  assert.ok(Math.abs(960 + (Math.min(...ys) + Math.max(...ys)) / 2 - e.y) <= 3, `y : ${e.y}`);
  assert.deepEqual(projette(plan, { x: 0.5, y: 0.2, z: 0 }), { x: 540, y: 960 }, 'la cible tombe au centre');
});
