import * as THREE from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { SURFACE_BY_KEY, useStore, type Point3 } from '../state/store';
import { sceneRegistry } from './registry';

const raycaster = new THREE.Raycaster();
const vertex = new THREE.Vector3();

export interface ViewHit {
  point: THREE.Vector3;
  /** The mesh that was hit. */
  object: THREE.Object3D;
  /** The surface, lamp or piece of furniture it belongs to. */
  owner: THREE.Object3D | null;
}

/**
 * What lies under a point of the view (0,0 = screen centre), ignoring glass and
 * the grey neighbours — and, when measuring, light fittings, which hang in the
 * way of the walls and floors you actually want to reach.
 */
export function hitAt(camera: THREE.Camera, ndcX: number, ndcY: number, skipLamps = false): ViewHit | null {
  raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
  const surfaces = [...sceneRegistry.meshes.values()].filter((m) => {
    const kind = SURFACE_BY_KEY.get(m.userData.key)?.kind;
    return m.visible && kind !== 'glass' && kind !== 'context' && !m.userData.decal;
  });
  const objects = [...sceneRegistry.objects.values()].filter((o) => !skipLamps || o.userData.pick?.type !== 'lamp');
  const hit = raycaster.intersectObjects([...surfaces, ...objects], true)[0];
  if (!hit) return null;
  // A hit lands on a part; the thing it belongs to is the first ancestor that says what it is.
  let owner: THREE.Object3D | null = hit.object;
  while (owner && !owner.userData.pick && !owner.userData.key) owner = owner.parent;
  return { point: hit.point, object: hit.object, owner };
}

const outlines = new WeakMap<THREE.BufferGeometry, Uint32Array>();

/** Edges that belong to one triangle only: the outline of each face, without the diagonals inside it. */
function outlineOf(geometry: THREE.BufferGeometry): Uint32Array {
  let edges = outlines.get(geometry);
  if (edges) return edges;
  const index = geometry.getIndex();
  const count = index ? index.count : geometry.getAttribute('position').count;
  const at = (i: number) => (index ? index.getX(i) : i);
  const seen = new Map<string, [number, number, number]>();
  for (let i = 0; i + 2 < count; i += 3) {
    for (let k = 0; k < 3; k++) {
      const a = at(i + k), b = at(i + ((k + 1) % 3));
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      const entry = seen.get(key);
      if (entry) entry[2] += 1;
      else seen.set(key, [a, b, 1]);
    }
  }
  edges = new Uint32Array([...seen.values()].filter((e) => e[2] === 1).flatMap((e) => [e[0], e[1]]));
  outlines.set(geometry, edges);
  return edges;
}

const edgeA = new THREE.Vector3();
const edgeB = new THREE.Vector3();
const onEdge = new THREE.Vector3();
const segment = new THREE.Line3();

/**
 * Pulls a clicked point onto the thing that was hit: a corner if one is close,
 * otherwise the nearest edge, so measurements start and end exactly on wall
 * lines and furniture edges. The catch radius is a fixed number of screen
 * pixels, so it feels the same zoomed in or out.
 */
export function snapToCorner(point: THREE.Vector3, object: THREE.Object3D, camera: THREE.Camera): THREE.Vector3 {
  const geometry = (object as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
  const position = geometry?.getAttribute('position');
  if (!geometry || !position) return point.clone();
  // How much of the scene one screen pixel covers at that distance; corners catch within ~22 px, edges ~15.
  const fov = (camera as THREE.PerspectiveCamera).fov ?? 50;
  const perPixel = (2 * camera.position.distanceTo(point) * Math.tan(THREE.MathUtils.degToRad(fov / 2))) / window.innerHeight;
  const reach = Math.max(0.03, perPixel * 22);

  let best: THREE.Vector3 | null = null;
  let bestD = reach * reach;
  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i).applyMatrix4(object.matrixWorld);
    const d = vertex.distanceToSquared(point);
    if (d < bestD) {
      bestD = d;
      best = vertex.clone();
    }
  }
  if (best) return best;

  const edges = outlineOf(geometry);
  bestD = (reach * 0.68) ** 2;
  for (let i = 0; i < edges.length; i += 2) {
    edgeA.fromBufferAttribute(position, edges[i]).applyMatrix4(object.matrixWorld);
    edgeB.fromBufferAttribute(position, edges[i + 1]).applyMatrix4(object.matrixWorld);
    segment.set(edgeA, edgeB).closestPointToPoint(point, true, onEdge);
    const d = onEdge.distanceToSquared(point);
    if (d < bestD) {
      bestD = d;
      best = onEdge.clone();
    }
  }
  return best ?? point.clone();
}

const asPoint = (v: THREE.Vector3): Point3 => [v.x, v.y, v.z];

/** A measuring click or hover on something in the scene. Alt turns corner snapping off, Shift squares the line. */
export function measureAt(hit: { point: THREE.Vector3; object: THREE.Object3D }, camera: THREE.Camera, keys: { alt: boolean; shift: boolean }, commit: boolean): void {
  const state = useStore.getState();
  const p = asPoint(keys.alt ? hit.point : snapToCorner(hit.point, hit.object, camera));
  if (commit) {
    state.measureClick(p, keys.shift);
  } else if (state.measureStart) {
    const h = state.measureHover;
    if (!h || Math.hypot(h[0] - p[0], h[1] - p[1], h[2] - p[2]) > 0.004) state.patch({ measureHover: p });
  }
}

export function measureFromEvent(e: ThreeEvent<MouseEvent | PointerEvent>, commit: boolean): void {
  measureAt(e, e.camera, { alt: e.nativeEvent.altKey, shift: e.nativeEvent.shiftKey }, commit);
}
