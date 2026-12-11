import { roomSize } from '../model/apartment.ts';
import type { Room } from '../model/types.ts';

/** "1.95 × 2.56 m" — for rooms that are not plain rectangles, the overall extent. */
export function sizeLabel(room: Room): string {
  const { w, d, rectangular } = roomSize(room);
  return `${w.toFixed(2)} × ${d.toFixed(2)} m${rectangular ? '' : ' overall'}`;
}
