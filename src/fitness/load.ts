// How a weight is typed in. Storage is always the TOTAL load in kg (both dumbbells, bar + plates, both
// sides), so volume, PRs and graphs compare like with like; these helpers split it for entry and display.
import type { Equipment, LoadMode } from './catalog-types.ts';
import type { Units } from './db/profile.ts';
import { toDisplay } from './units.ts';

/** Catalog entries carry their mode (scripts/load-modes.json); custom exercises fall back to equipment. */
export const loadMode = (e: { load?: LoadMode; equipment: Equipment }): LoadMode =>
  e.load ?? (e.equipment === 'dumbbell' ? 'pair' : e.equipment === 'barbell' || e.equipment === 'ez-bar' ? 'bar' : 'single');

/** Modes with two equal weights, which get the "per dumbbell / per side" toggle. */
export const isTwoSided = (mode: LoadMode) => mode === 'pair' || mode === 'sides';

/** One overload step on the total: two dumbbells or two stacks each go up a full step. */
export const stepKg = (mode: LoadMode, step: number) => (isTwoSided(mode) ? step * 2 : step);

/** Usual empty bar, in the user's units. */
export const defaultBar = (equipment: Equipment, units: Units) =>
  equipment === 'ez-bar' ? (units === 'kg' ? 10 : 25) : units === 'kg' ? 20 : 45;

export const platesPerSide = (total: number, bar: number) => Math.max(0, (total - bar) / 2);

/** "2 × 15 kg", "15 kg per side", "60 kg (20 bar + 20 per side)" or plain "60 kg". */
export function formatLoad(totalKg: number, mode: LoadMode, units: Units, barKg?: number | null): string {
  if (totalKg > 0 && mode === 'pair') return `2 × ${toDisplay(totalKg / 2, units)} ${units}`;
  if (totalKg > 0 && mode === 'sides') return `${toDisplay(totalKg / 2, units)} ${units} per side`;
  const total = `${toDisplay(totalKg, units)} ${units}`;
  if (mode !== 'bar' || barKg == null) return total;
  return `${total} (${toDisplay(barKg, units)} bar + ${toDisplay(platesPerSide(totalKg, barKg), units)} per side)`;
}
