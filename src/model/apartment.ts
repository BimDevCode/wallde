/**
 * Botanika (osiedle Niezapominajek), building 5, flat M2/G9 — traced from the
 * developer's flat card (karta mieszkania).
 *
 * The card's drawing is 100 px per metre against its own 0–5 m scale bar, so
 * walls here sit within about a centimetre of the drawing. It is still a sales
 * drawing, not a survey: the card itself says arrangements are indicative.
 * Interior areas computed from these outlines, less the shafts, land within 4 %
 * of the card's schedule; balcony and terrace match it to the decimetre.
 *
 * Origin: north-west outer corner of the top floor. X = east, Z = south.
 */
import type { ContextBox, Level, Opening, Railing, Room, Slab, Stair, Wall } from './types.ts';

export const PROJECT = {
  name: 'Botanika 5M2',
  estate: 'Botanika — osiedle Niezapominajek',
  unit: 'M2/G9, budynek 5',
  /** Interior area on the flat card; the balcony and terrace are listed separately. */
  totalArea: 109.94,
};

/** Storey heights are not on the card; these are typical values for this building type. */
export const F2F = 2.9;
export const SLAB = 0.25;
export const CLEAR = F2F - SLAB;

export const LEVELS: Level[] = [
  { index: 0, id: 'parter', name: 'Parter', elevation: 0 },
  { index: 1, id: 'pietro-1', name: '1 piętro', elevation: F2F },
  { index: 2, id: 'pietro-2', name: '2 piętro', elevation: 2 * F2F },
];

const win = (id: string, from: number, to: number): Opening => ({ id, kind: 'window', from, to, sill: 0.85, head: 2.35 });
const balcony = (id: string, from: number, to: number): Opening => ({ id, kind: 'balconyDoor', from, to, sill: 0, head: 2.35 });
const door = (id: string, from: number, to: number): Opening => ({ id, kind: 'door', from, to, sill: 0, head: 2.05 });

export const WALLS: Wall[] = [
  // ───────────── Parter: entrance vestibule and the stair up ─────────────
  {
    id: '0-vest-n', level: 0, exterior: true, rect: [5.24, 0.9, 7.31, 1.07],
    openings: [{ id: 'entrance', kind: 'entrance', from: 6.03, to: 7.05, sill: 0, head: 2.1 }],
  },
  { id: '0-vest-w', level: 0, exterior: true, rect: [5.24, 1.07, 5.4, 2.21] },
  { id: '0-vest-s', level: 0, exterior: true, rect: [5.24, 2.21, 6.02, 2.38] },
  { id: '0-east-vest', level: 0, exterior: true, rect: [7.12, 1.07, 7.31, 2.38] },
  { id: '0-east-stair', level: 0, exterior: true, rect: [7.12, 2.38, 7.31, 6.7], height: F2F },
  { id: '0-stair-w', level: 0, exterior: true, rect: [5.84, 2.38, 6.02, 6.7], height: F2F },
  { id: '0-stair-s', level: 0, exterior: true, rect: [6.02, 6.53, 7.12, 6.7] },

  // ───────────── 1 piętro: hall, WC, living room with kitchenette ─────────────
  { id: '1-west', level: 1, exterior: true, rect: [0, 7.66, 0.18, 12.0] },
  { id: '1-north', level: 1, exterior: true, rect: [0, 7.48, 3.35, 7.66] },
  { id: '1-wc-w', level: 1, exterior: true, rect: [3.35, 6.53, 3.53, 8.55] },
  { id: '1-hall-n', level: 1, exterior: true, rect: [3.53, 6.53, 5.84, 6.7] },
  { id: '1-tower-w', level: 1, exterior: true, rect: [5.84, 2.22, 6.02, 6.7] },
  { id: '1-tower-n', level: 1, exterior: true, rect: [6.02, 2.22, 7.31, 2.38] },
  { id: '1-east', level: 1, exterior: true, rect: [7.12, 2.38, 7.31, 13.2] },
  {
    id: '1-south', level: 1, exterior: true, rect: [2.83, 13.2, 7.31, 13.38],
    openings: [win('1-win-s', 3.69, 5.68)],
  },
  { id: '1-jog', level: 1, exterior: true, rect: [2.83, 12.18, 3.01, 13.2] },
  {
    id: '1-south-w', level: 1, exterior: true, rect: [0, 12.0, 3.01, 12.18],
    openings: [balcony('1-balcony-door', 0.69, 2.67)],
  },
  { id: '1-wc-e', level: 1, rect: [4.61, 6.7, 4.69, 8.47], openings: [door('1-door-wc', 7.44, 8.34)] },
  { id: '1-wc-s', level: 1, rect: [3.53, 8.47, 4.69, 8.55] },
  { id: '1-stair-w', level: 1, rect: [5.9, 8.55, 6.02, 12.0] },
  // Closes the low space under the upper flight (not drawn on the card).
  { id: '1-understair', level: 1, rect: [6.02, 8.55, 7.12, 8.65], height: 2.1 },
  { id: '1-chimney', level: 1, shaft: true, rect: [0.18, 7.66, 0.48, 8.24] },

  // ───────────── 2 piętro: three rooms, two bathrooms, utility room ─────────────
  {
    id: '2-north-ne', level: 2, exterior: true, rect: [3.79, 0, 7.31, 0.18],
    openings: [win('2-win-n-pokoj', 4.6, 6.61)],
  },
  { id: '2-west-ne', level: 2, exterior: true, rect: [3.79, 0.18, 3.97, 1.98] },
  {
    id: '2-north-nw', level: 2, exterior: true, rect: [0, 1.8, 3.79, 1.98],
    openings: [win('2-win-n-pokoj2', 0.88, 2.88)],
  },
  { id: '2-west', level: 2, exterior: true, rect: [0, 1.98, 0.18, 10.33] },
  {
    id: '2-south-w', level: 2, exterior: true, rect: [0, 10.33, 3.01, 10.51],
    openings: [balcony('2-balcony-door', 0.68, 2.68)],
  },
  { id: '2-jog', level: 2, exterior: true, rect: [2.83, 10.51, 3.01, 13.2] },
  {
    id: '2-south', level: 2, exterior: true, rect: [2.83, 13.2, 7.31, 13.38],
    openings: [win('2-win-s', 3.68, 5.69)],
  },
  { id: '2-east', level: 2, exterior: true, rect: [7.12, 0.18, 7.31, 13.2] },
  { id: '2-pokoj2-e', level: 2, rect: [3.89, 1.98, 3.97, 5.55], openings: [door('2-door-pokoj2', 4.04, 4.94)] },
  { id: '2-pokoj2-s', level: 2, rect: [0.18, 5.55, 3.97, 5.66] },
  { id: '2-util-e', level: 2, rect: [3.89, 5.66, 3.97, 7.65], openings: [door('2-door-util', 6.36, 7.26)] },
  { id: '2-pokoj-s', level: 2, rect: [3.97, 3.83, 7.12, 3.95], openings: [door('2-door-pokoj', 4.08, 4.98)] },
  { id: '2-bath-w', level: 2, rect: [5.08, 3.95, 5.16, 6.52], openings: [door('2-door-bath', 4.56, 5.46)] },
  { id: '2-bath-s', level: 2, rect: [5.08, 6.52, 7.12, 6.64] },
  { id: '2-small-div', level: 2, rect: [2.39, 5.66, 2.51, 7.65] },
  {
    id: '2-pokoj3-n', level: 2, rect: [0.18, 7.65, 6.02, 7.76],
    openings: [door('2-door-bath2', 0.93, 1.83), door('2-door-pokoj3', 4.38, 5.28)],
  },
  { id: '2-stair-w', level: 2, rect: [5.9, 7.76, 6.02, 12.12] },
  { id: '2-stair-s', level: 2, rect: [6.02, 12.0, 7.12, 12.12] },
  { id: '2-shaft-bath-n', level: 2, shaft: true, rect: [5.16, 3.95, 6.15, 4.21] },
  { id: '2-shaft-bath-s', level: 2, shaft: true, rect: [5.16, 6.25, 5.9, 6.52] },
  { id: '2-shaft-w-a', level: 2, shaft: true, rect: [0.18, 7.38, 0.48, 7.65] },
  { id: '2-shaft-w-b', level: 2, shaft: true, rect: [0.18, 7.76, 0.48, 8.23] },
  { id: '2-shaft-util', level: 2, shaft: true, rect: [3.48, 7.32, 3.89, 7.65] },
  { id: '2-shaft-pokoj2', level: 2, shaft: true, rect: [0.18, 5.28, 0.86, 5.55] },
];

export const ROOMS: Room[] = [
  // Parter
  {
    id: 'wiatrolap-parter', level: 0, name: 'Wiatrołap (parter)', type: 'hall', area: 3.0,
    polygon: [[5.4, 1.07], [7.12, 1.07], [7.12, 2.47], [6.02, 2.47], [6.02, 2.21], [5.4, 2.21]],
    lights: [[6.26, 1.64]],
  },
  {
    id: 'klatka-0', level: 0, name: 'Klatka schodowa', type: 'stairs', group: 'klatka',
    polygon: [[6.02, 2.47], [7.12, 2.47], [7.12, 6.53], [6.02, 6.53]],
    floor: false, ceiling: false,
  },

  // 1 piętro
  {
    id: 'klatka-1', level: 1, name: 'Klatka schodowa', type: 'stairs', group: 'klatka',
    polygon: [[6.02, 2.38], [7.12, 2.38], [7.12, 6.52], [6.02, 6.52]],
    floor: false, lights: [[6.57, 4.4]],
  },
  {
    id: 'wc', level: 1, name: 'WC', type: 'bath', area: 1.83,
    polygon: [[3.53, 6.7], [4.61, 6.7], [4.61, 8.47], [3.53, 8.47]],
    lights: [[4.07, 7.6]],
  },
  {
    id: 'wiatrolap', level: 1, name: 'Wiatrołap', type: 'hall', area: 7.98,
    polygon: [[4.69, 6.7], [6.02, 6.7], [6.02, 6.52], [7.12, 6.52], [7.12, 8.55], [4.69, 8.55]],
    // The upper flight passes over the east end, so the ceiling stops short of it.
    ceilingPolygon: [[4.69, 6.7], [6.02, 6.7], [6.02, 6.52], [7.12, 6.52], [7.12, 7.68], [6.02, 7.68], [6.02, 8.55], [4.69, 8.55]],
    lights: [[5.4, 7.6]],
  },
  {
    id: 'schody-1', level: 1, name: 'Schody na 2 piętro', type: 'stairs', group: 'wiatrolap',
    polygon: [[6.02, 8.65], [7.12, 8.65], [7.12, 12.0], [6.02, 12.0]],
    floor: false, ceiling: false,
  },
  {
    id: 'salon', level: 1, name: 'Salon z aneksem kuchennym', type: 'living', area: 27.47,
    polygon: [
      [0.18, 7.66], [3.35, 7.66], [3.35, 8.55], [5.9, 8.55], [5.9, 12.0], [7.12, 12.0],
      [7.12, 13.2], [3.01, 13.2], [3.01, 12.0], [0.18, 12.0],
    ],
    lights: [[1.75, 9.8], [4.7, 11.1]],
  },
  {
    id: 'balkon-1', level: 1, name: 'Balkon', type: 'balcony', outdoor: true, ceiling: false, area: 4.15,
    polygon: [[0.24, 12.18], [2.56, 12.18], [2.56, 13.96], [0.24, 13.96]],
  },

  // 2 piętro
  {
    id: 'pokoj', level: 2, name: 'Pokój', type: 'bedroom', area: 11.21,
    polygon: [[3.97, 0.18], [7.12, 0.18], [7.12, 3.83], [3.97, 3.83]],
    lights: [[5.55, 2.0]],
  },
  {
    id: 'pokoj-2', level: 2, name: 'Pokój 2', type: 'bedroom', area: 12.88,
    polygon: [[0.18, 1.98], [3.89, 1.98], [3.89, 5.55], [0.18, 5.55]],
    lights: [[2.03, 3.76]],
  },
  {
    id: 'lazienka', level: 2, name: 'Łazienka', type: 'bath', area: 4.42,
    polygon: [[5.16, 3.95], [7.12, 3.95], [7.12, 6.52], [5.16, 6.52]],
    lights: [[6.2, 5.25]],
  },
  {
    id: 'lazienka-2', level: 2, name: 'Łazienka 2', type: 'bath', area: 4.17,
    polygon: [[0.18, 5.66], [2.39, 5.66], [2.39, 7.65], [0.18, 7.65]],
    lights: [[1.3, 6.6]],
  },
  {
    id: 'pom-gosp', level: 2, name: 'Pom. gospodarcze', type: 'utility', area: 2.49,
    polygon: [[2.51, 5.66], [3.89, 5.66], [3.89, 7.65], [2.51, 7.65]],
    lights: [[3.2, 6.6]],
  },
  {
    id: 'korytarz', level: 2, name: 'Korytarz', type: 'hall', area: 10.73,
    polygon: [[3.97, 3.95], [5.08, 3.95], [5.08, 6.64], [7.12, 6.64], [7.12, 7.68], [6.02, 7.68], [6.02, 7.65], [3.97, 7.65]],
    lights: [[4.52, 5.7]],
  },
  {
    id: 'schody-2', level: 2, name: 'Schody', type: 'stairs', group: 'korytarz',
    polygon: [[6.02, 7.68], [7.12, 7.68], [7.12, 12.0], [6.02, 12.0]],
    floor: false, lights: [[6.57, 10.1]],
  },
  {
    id: 'pokoj-3', level: 2, name: 'Pokój 3', type: 'bedroom', area: 23.76,
    polygon: [
      [0.18, 7.76], [5.9, 7.76], [5.9, 12.12], [7.12, 12.12],
      [7.12, 13.2], [3.01, 13.2], [3.01, 10.33], [0.18, 10.33],
    ],
    lights: [[2.2, 9.05], [4.5, 11.9]],
  },
  {
    id: 'balkon-2', level: 2, name: 'Taras', type: 'balcony', outdoor: true, ceiling: false, area: 6.14,
    polygon: [[0.17, 10.51], [2.63, 10.51], [2.63, 13.01], [0.17, 13.01]],
  },
];

/**
 * Tread lines on the card are 27 cm apart: 16 risers in the lower flight and 17
 * in the upper one. The lower flight fills the whole stair tower, so the
 * vestibule is a single-storey volume in front of it.
 */
export const STAIRS: Stair[] = [
  { id: 'schody-a', name: 'Schody parter → 1 piętro', level: 0, x0: 6.02, x1: 7.12, zBottom: 2.47, zTop: 6.52, risers: 16 },
  { id: 'schody-b', name: 'Schody 1 → 2 piętro', level: 1, x0: 6.02, x1: 7.12, zBottom: 12.0, zTop: 7.68, risers: 17 },
];

export const SLABS: Slab[] = [
  {
    id: 'slab-parter', name: 'Płyta parteru', level: 0, capOf: null, kind: 'base', top: 0, thickness: SLAB,
    outline: [[5.24, 0.9], [7.31, 0.9], [7.31, 6.7], [5.84, 6.7], [5.84, 2.38], [5.24, 2.38]],
  },
  {
    id: 'slab-vest-roof', name: 'Dach wiatrołapu', level: 0, capOf: 0, kind: 'roof', top: F2F, thickness: SLAB,
    outline: [[5.24, 0.9], [7.31, 0.9], [7.31, 2.38], [5.24, 2.38]],
  },
  {
    id: 'slab-1', name: 'Strop nad parterem', level: 1, capOf: 0, kind: 'floor', top: F2F, thickness: SLAB,
    outline: [
      [0, 7.48], [3.35, 7.48], [3.35, 6.53], [5.84, 6.53], [5.84, 6.7], [6.02, 6.7], [6.02, 6.52],
      [7.12, 6.52], [7.12, 6.7], [7.31, 6.7], [7.31, 13.38], [2.83, 13.38], [2.83, 12.18], [0, 12.18],
    ],
  },
  {
    id: 'slab-balkon-1', name: 'Płyta balkonu', level: 1, capOf: null, kind: 'balcony', top: F2F, thickness: 0.2,
    outline: [[0.12, 12.18], [2.68, 12.18], [2.68, 14.13], [0.12, 14.13]],
  },
  {
    // Floor of the top storey; its south-west corner is the terrace over the living room.
    id: 'slab-2', name: 'Strop nad 1 piętrem', level: 2, capOf: 1, kind: 'floor', top: 2 * F2F, thickness: SLAB,
    outline: [[3.79, 0], [7.31, 0], [7.31, 13.38], [2.83, 13.38], [2.83, 13.15], [0, 13.15], [0, 1.8], [3.79, 1.8]],
    holes: [[[6.02, 7.68], [7.12, 7.68], [7.12, 12.0], [6.02, 12.0]]],
  },
  {
    id: 'roof', name: 'Dach', level: 2, capOf: 2, kind: 'roof', top: 3 * F2F, thickness: SLAB,
    outline: [[3.79, 0], [7.31, 0], [7.31, 13.38], [2.83, 13.38], [2.83, 10.51], [0, 10.51], [0, 1.8], [3.79, 1.8]],
  },
];

export const RAILINGS: Railing[] = [
  { id: 'rail-1-w', level: 1, rect: [0.12, 12.18, 0.24, 14.13], height: 1.1 },
  { id: 'rail-1-s', level: 1, rect: [0.24, 13.96, 2.56, 14.13], height: 1.1 },
  { id: 'rail-1-e', level: 1, rect: [2.56, 12.18, 2.68, 14.13], height: 1.1 },
  { id: 'rail-2-w', level: 2, rect: [0.12, 10.51, 0.17, 13.06], height: 1.1 },
  { id: 'rail-2-s', level: 2, rect: [0.17, 13.01, 2.68, 13.06], height: 1.1 },
  { id: 'rail-2-e', level: 2, rect: [2.63, 10.51, 2.68, 13.01], height: 1.1 },
];

/** Rest of the building around the flat — unknown, so shown only as plain volumes. */
export const CONTEXT: ContextBox[] = [
  // Under the first floor
  { rect: [0, 7.48, 3.35, 12.18], y0: 0, y1: CLEAR },
  { rect: [2.83, 12.18, 3.35, 13.38], y0: 0, y1: CLEAR },
  { rect: [3.35, 6.7, 5.84, 13.38], y0: 0, y1: CLEAR },
  { rect: [5.84, 6.7, 7.31, 13.38], y0: 0, y1: CLEAR },
  // Under the parts of the second floor that overhang the first
  { rect: [0, 0, 3.79, 1.8], y0: 0, y1: 2 * F2F - SLAB },
  { rect: [0, 1.8, 3.35, 7.48], y0: 0, y1: 2 * F2F - SLAB },
  { rect: [3.35, 1.8, 5.24, 6.53], y0: 0, y1: 2 * F2F - SLAB },
  { rect: [5.24, 2.38, 5.84, 6.53], y0: 0, y1: 2 * F2F - SLAB },
  { rect: [3.79, 0, 7.31, 0.9], y0: 0, y1: 2 * F2F - SLAB },
  { rect: [3.79, 0.9, 5.24, 1.8], y0: 0, y1: 2 * F2F - SLAB },
  { rect: [5.24, 0.9, 7.31, 2.22], y0: F2F, y1: 2 * F2F - SLAB },
  { rect: [5.24, 2.22, 5.84, 2.38], y0: F2F, y1: 2 * F2F - SLAB },
];

/** Overall plan extents, used to frame cameras, lights and the minimap. */
export const BOUNDS = { x0: 0, x1: 7.31, z0: 0, z1: 14.13, height: 3 * F2F };

export const roomById = (id: string): Room | undefined => ROOMS.find((r) => r.id === id);
export const groupOf = (room: Room): string => room.group ?? room.id;

export function polygonArea(poly: readonly (readonly [number, number])[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, z1] = poly[i];
    const [x2, z2] = poly[(i + 1) % poly.length];
    a += x1 * z2 - x2 * z1;
  }
  return Math.abs(a) / 2;
}

export function pointInPolygon(x: number, z: number, poly: readonly (readonly [number, number])[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function roomAt(level: number, x: number, z: number): Room | undefined {
  return ROOMS.find((r) => r.level === level && pointInPolygon(x, z, r.polygon));
}

/** Overall width (east–west) and depth (north–south) of a room, and whether it is a plain rectangle. */
export function roomSize(room: Room): { w: number; d: number; rectangular: boolean } {
  const xs = room.polygon.map((p) => p[0]), zs = room.polygon.map((p) => p[1]);
  return { w: Math.max(...xs) - Math.min(...xs), d: Math.max(...zs) - Math.min(...zs), rectangular: room.polygon.length === 4 };
}

export function polygonCentroid(poly: readonly (readonly [number, number])[]): [number, number] {
  let a = 0, cx = 0, cz = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, z1] = poly[i];
    const [x2, z2] = poly[(i + 1) % poly.length];
    const f = x1 * z2 - x2 * z1;
    a += f;
    cx += (x1 + x2) * f;
    cz += (z1 + z2) * f;
  }
  return [cx / (3 * a), cz / (3 * a)];
}
