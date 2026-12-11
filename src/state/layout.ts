/**
 * The arrangement — furniture, lights and finishes — as a file that can sit in the project and be
 * committed with it. What the browser remembers stays on one machine; this is the part that travels.
 *
 * Everything read from a file passes through the same checks as everything written to one, so a
 * layout always comes out in one canonical form: two layouts are equal exactly when their text is.
 */
import { LEVELS } from '../model/apartment.ts';
import { FURNITURE } from '../model/furniture.ts';
import { PRESETS, type Assignment } from '../materials/library';
import type { FurnitureItem, Lamp, LampKind, Product, ProductLink } from '../model/types.ts';

export const LAYOUT_FILE = 'layout.json';
const FORMAT = 'botanika-layout';
const VERSION = 1;

/** The part of the app's state that a layout covers. */
export interface LayoutSlice {
  furniture: FurnitureItem[];
  lamps: Lamp[];
  assignments: Record<string, Assignment>;
  products: Product[];
  sun: { on: boolean; hour: number; intensity: number };
  ambient: number;
  exposure: number;
}

export interface Layout {
  format: typeof FORMAT;
  version: number;
  light: { sun: LayoutSlice['sun']; ambient: number; exposure: number };
  furniture: FurnitureItem[];
  lamps: Lamp[];
  /** Only the surfaces whose finish differs from the one they come with. */
  finishes: Record<string, Assignment>;
  products: Product[];
}

const LIMIT = { furniture: 400, lamps: 200, finishes: 5000, products: 5000 };
const KINDS = new Map(FURNITURE.map((f) => [f.kind, f]));
const LAMP_KINDS: readonly LampKind[] = ['ceiling', 'pendant', 'spot', 'floor'];
const PRESET_IDS = new Set(PRESETS.map((p) => p.id));

type Fields = Record<string, unknown>;
const fields = (v: unknown): Fields | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Fields) : null);
const list = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : []);
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const mm = (v: number) => Math.round(v * 1000) / 1000;
const within = (v: unknown, min: number, max: number, fallback: number) =>
  mm(isNumber(v) ? Math.min(max, Math.max(min, v)) : fallback);
const words = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.slice(0, max) : undefined);
const colour = (v: unknown) =>
  typeof v === 'string' && (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) || /^(?:rgb|hsl)a?\([\d\s.,%/]+\)$/i.test(v))
    ? v.toLowerCase()
    : undefined;
/** Links are opened in a new tab, so only ordinary web addresses are let through. */
const webAddress = (v: unknown) => (typeof v === 'string' && /^https?:\/\//i.test(v) && v.length <= 2000 ? v : undefined);
const storey = (v: unknown) => (isNumber(v) && Number.isInteger(v) && v >= 0 && v < LEVELS.length ? v : null);

/** Names things apart; a repeated or unusable one gets a number added. */
function namer() {
  const taken = new Set<string>();
  return (v: unknown, fallback: string) => {
    const base = (typeof v === 'string' ? v.replace(/[^\w.:-]/g, '-').slice(0, 80) : '') || fallback;
    let id = base;
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
    taken.add(id);
    return id;
  };
}

function link(v: unknown): ProductLink | undefined {
  const o = fields(v);
  if (!o) return undefined;
  const out: ProductLink = {};
  const name = words(o.name, 200);
  const url = webAddress(o.url);
  if (name) out.name = name;
  if (url) out.url = url;
  if (isNumber(o.price) && o.price >= 0) out.price = Math.min(o.price, 1e7);
  return Object.keys(out).length ? out : undefined;
}

function furnitureItem(v: unknown, id: ReturnType<typeof namer>, index: number): FurnitureItem | null {
  const o = fields(v);
  const level = storey(o?.level);
  if (!o || level === null || !isNumber(o.x) || !isNumber(o.z)) return null;
  const def = KINDS.get(String(o.kind)) ?? KINDS.get('box')!;
  const item: FurnitureItem = {
    id: id(o.id, `item-${index + 1}`),
    kind: def.kind,
    level,
    x: within(o.x, -20, 40, 0),
    z: within(o.z, -20, 40, 0),
    rot: mm((((isNumber(o.rot) ? o.rot : 0) % 360) + 360) % 360),
    w: within(o.w, 0.05, 8, def.size[0]),
    d: within(o.d, 0.05, 8, def.size[1]),
    h: within(o.h, 0.02, 4, def.size[2]),
    color: colour(o.color) ?? def.color,
  };
  const name = words(o.name, 120);
  const product = link(o.product);
  if (name) item.name = name;
  if (product) item.product = product;
  return item;
}

function lamp(v: unknown, id: ReturnType<typeof namer>, index: number): Lamp | null {
  const o = fields(v);
  const level = storey(o?.level);
  const kind = LAMP_KINDS.find((k) => k === o?.kind);
  if (!o || level === null || !kind || !isNumber(o.x) || !isNumber(o.z)) return null;
  const out: Lamp = {
    id: id(o.id, `lamp-${index + 1}`),
    kind,
    level,
    x: within(o.x, -20, 40, 0),
    z: within(o.z, -20, 40, 0),
    on: o.on !== false,
    intensity: within(o.intensity, 0, 100, 6),
    color: colour(o.color) ?? '#ffd9a8',
  };
  if (isNumber(o.drop)) out.drop = within(o.drop, 0.05, 3, 0.8);
  if (isNumber(o.angle)) out.angle = within(o.angle, 5, 170, 60);
  const product = link(o.product);
  if (product) out.product = product;
  return out;
}

/** A finish the app can draw from its own library; null for anything else, such as an uploaded image. */
function finish(v: unknown): Assignment | null {
  const o = fields(v);
  if (!o || typeof o.preset !== 'string' || !PRESET_IDS.has(o.preset)) return null;
  const out: Assignment = { preset: o.preset };
  const tint = colour(o.tint);
  if (tint) out.tint = tint;
  if (isNumber(o.scale) && within(o.scale, 0.05, 20, 1) !== 1) out.scale = within(o.scale, 0.05, 20, 1);
  if (o.rot === true) out.rot = true;
  return out;
}

function product(v: unknown, id: ReturnType<typeof namer>, index: number): Product | null {
  const o = fields(v);
  const name = words(o?.name, 200);
  if (!o || !name) return null;
  const out: Product = { id: id(o.id, `product-${index + 1}`), name };
  const url = webAddress(o.url);
  if (url) out.url = url;
  if (isNumber(o.price) && o.price >= 0) out.price = Math.min(o.price, 1e7);
  for (const side of ['w', 'd', 'h'] as const) if (isNumber(o[side])) out[side] = within(o[side], 0.01, 10, 1);
  const kind = words(o.kind, 40);
  if (kind) out.kind = kind;
  return out;
}

function light(v: unknown, fallback?: Layout['light']): Layout['light'] {
  const o = fields(v) ?? {};
  const sun = fields(o.sun) ?? {};
  return {
    sun: {
      on: typeof sun.on === 'boolean' ? sun.on : (fallback?.sun.on ?? true),
      hour: within(sun.hour, 0, 24, fallback?.sun.hour ?? 14.5),
      intensity: within(sun.intensity, 0, 20, fallback?.sun.intensity ?? 3.4),
    },
    ambient: within(o.ambient, 0, 5, fallback?.ambient ?? 0.55),
    exposure: within(o.exposure, 0.05, 5, fallback?.exposure ?? 1),
  };
}

function checked(raw: Fields): Layout {
  const furnitureId = namer(), lampId = namer(), productId = namer();
  const keep = <T,>(items: (T | null)[]) => items.filter((i): i is T => i !== null);
  const finishes: Record<string, Assignment> = {};
  for (const [key, value] of Object.entries(fields(raw.finishes) ?? {}).slice(0, LIMIT.finishes)) {
    const f = key.length <= 160 ? finish(value) : null;
    if (f) finishes[key] = f;
  }
  return {
    format: FORMAT,
    version: VERSION,
    light: light(raw.light),
    furniture: keep(list(raw.furniture, LIMIT.furniture).map((v, i) => furnitureItem(v, furnitureId, i))),
    lamps: keep(list(raw.lamps, LIMIT.lamps).map((v, i) => lamp(v, lampId, i))),
    finishes: Object.fromEntries(Object.entries(finishes).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))),
    products: keep(list(raw.products, LIMIT.products).map((v, i) => product(v, productId, i))),
  };
}

/** Reads a layout file. Throws with a message fit to show if the text is not one. */
export function parseLayout(text: string): Layout {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('That file is not a layout: it is not valid JSON.');
  }
  const o = fields(raw);
  if (!o || o.format !== FORMAT) throw new Error('That file is not a layout saved from this app.');
  if (isNumber(o.version) && o.version > VERSION) throw new Error('That layout was saved by a newer version of the app.');
  return checked(o);
}

/**
 * The layout for a piece of app state. `uploads` counts the surfaces finished with an image the user
 * uploaded: the image lives only in that browser tab, so those surfaces are left to their own finish.
 */
export function layoutOf(slice: LayoutSlice, defaults: Record<string, Assignment>): { layout: Layout; uploads: number } {
  let uploads = 0;
  const finishes: Record<string, Assignment> = {};
  for (const [key, value] of Object.entries(slice.assignments)) {
    const f = finish(value);
    if (!f) uploads += 1;
    else if (JSON.stringify(f) !== JSON.stringify(finish(defaults[key]))) finishes[key] = f;
  }
  const layout = checked({
    light: { sun: slice.sun, ambient: slice.ambient, exposure: slice.exposure },
    furniture: slice.furniture,
    lamps: slice.lamps,
    finishes,
    products: slice.products,
  });
  return { layout, uploads };
}

/** The app state a layout stands for: its finishes laid over the ones every surface comes with. */
export function resolveLayout(layout: Layout, defaults: Record<string, Assignment>): LayoutSlice {
  const assignments = { ...defaults };
  for (const [key, value] of Object.entries(layout.finishes)) if (key in assignments) assignments[key] = value;
  return {
    furniture: layout.furniture,
    lamps: layout.lamps,
    assignments,
    products: layout.products,
    sun: layout.light.sun,
    ambient: layout.light.ambient,
    exposure: layout.light.exposure,
  };
}

/** One thing per line, so that moving a chair shows up in version control as one changed line. */
export function serializeLayout(layout: Layout): string {
  const rows = (items: unknown[]) => (items.length ? `[\n${items.map((i) => `    ${JSON.stringify(i)}`).join(',\n')}\n  ]` : '[]');
  const finishes = Object.entries(layout.finishes);
  return [
    '{',
    `  "format": ${JSON.stringify(layout.format)},`,
    `  "version": ${layout.version},`,
    `  "light": ${JSON.stringify(layout.light)},`,
    `  "furniture": ${rows(layout.furniture)},`,
    `  "lamps": ${rows(layout.lamps)},`,
    `  "finishes": ${finishes.length ? `{\n${finishes.map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n  }` : '{}'},`,
    `  "products": ${rows(layout.products)}`,
    '}',
    '',
  ].join('\n');
}

/** A short fingerprint of a layout's text, enough to tell whether it has changed. */
export function fingerprint(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return `${text.length.toString(36)}-${(h >>> 0).toString(36)}`;
}
