import type { CubeState } from './types';
import { FACE_ORDER } from './types';
import { CORNER_SLOTS, EDGE_SLOTS } from './constants';
import { createSolvedCube } from './moves';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const REFERENCE = createSolvedCube();
const REF_CORNER_COLORS = CORNER_SLOTS.map((slot) => slot.map((i) => REFERENCE[i]));
const REF_EDGE_COLORS = EDGE_SLOTS.map((slot) => slot.map((i) => REFERENCE[i]));

/** Sign of a permutation given as an array of distinct indices 0..n-1. Returns +1 or -1. */
function permutationParity(perm: number[]): number {
  const n = perm.length;
  const visited = new Array(n).fill(false);
  let parity = 1;
  for (let i = 0; i < n; i++) {
    if (visited[i]) continue;
    let cycleLength = 0;
    let j = i;
    while (!visited[j]) {
      visited[j] = true;
      j = perm[j];
      cycleLength++;
    }
    if (cycleLength % 2 === 0) parity *= -1;
  }
  return parity;
}

/**
 * Validates a cube state for physical legality:
 *  - exactly 54 facelets, each a valid color
 *  - each color appears exactly 9 times
 *  - the 6 centers are 6 distinct colors (fixes the color scheme)
 *  - every corner/edge slot's color combination matches exactly one
 *    reference cubie (no impossible sticker combinations, no duplicates)
 *  - corner permutation parity === edge permutation parity
 *  - sum of corner orientations ≡ 0 (mod 3)
 *  - sum of edge orientations ≡ 0 (mod 2)
 */
export function validateCubeState(state: CubeState): ValidationResult {
  const errors: string[] = [];

  if (state.length !== 54) {
    return { valid: false, errors: [`Expected 54 facelets, got ${state.length}`] };
  }

  const validColors = new Set(FACE_ORDER);
  const counts: Record<string, number> = {};
  for (const color of state) {
    if (!validColors.has(color)) {
      errors.push(`Invalid color found: "${color}"`);
    }
    counts[color] = (counts[color] ?? 0) + 1;
  }
  if (errors.length > 0) return { valid: false, errors };

  for (const face of FACE_ORDER) {
    if (counts[face] !== 9) {
      errors.push(`Color ${face} appears ${counts[face] ?? 0} times, expected 9`);
    }
  }
  if (errors.length > 0) return { valid: false, errors };

  // Corner identity + orientation matching.
  const cornerPerm: number[] = new Array(8).fill(-1);
  const cornerOrientation: number[] = new Array(8).fill(0);
  const usedCorners = new Set<number>();

  CORNER_SLOTS.forEach((slot, slotIndex) => {
    const currentColors = slot.map((i) => state[i]);
    const currentSorted = [...currentColors].sort().join('');

    const matchIndex = REF_CORNER_COLORS.findIndex(
      (ref, refIndex) =>
        !usedCorners.has(refIndex) && [...ref].sort().join('') === currentSorted,
    );

    if (matchIndex === -1) {
      errors.push(
        `Corner slot ${slotIndex} has an impossible color combination: ${currentColors.join(',')}`,
      );
      return;
    }

    usedCorners.add(matchIndex);
    cornerPerm[slotIndex] = matchIndex;

    const primaryRefColor = REF_CORNER_COLORS[matchIndex][0];
    const orientation = currentColors.indexOf(primaryRefColor);
    cornerOrientation[slotIndex] = orientation;
  });

  if (errors.length > 0) return { valid: false, errors };

  // Edge identity + orientation matching.
  const edgePerm: number[] = new Array(12).fill(-1);
  const edgeOrientation: number[] = new Array(12).fill(0);
  const usedEdges = new Set<number>();

  EDGE_SLOTS.forEach((slot, slotIndex) => {
    const currentColors = slot.map((i) => state[i]);
    const currentSorted = [...currentColors].sort().join('');

    const matchIndex = REF_EDGE_COLORS.findIndex(
      (ref, refIndex) =>
        !usedEdges.has(refIndex) && [...ref].sort().join('') === currentSorted,
    );

    if (matchIndex === -1) {
      errors.push(
        `Edge slot ${slotIndex} has an impossible color combination: ${currentColors.join(',')}`,
      );
      return;
    }

    usedEdges.add(matchIndex);
    edgePerm[slotIndex] = matchIndex;

    const primaryRefColor = REF_EDGE_COLORS[matchIndex][0];
    const orientation = currentColors.indexOf(primaryRefColor);
    edgeOrientation[slotIndex] = orientation;
  });

  if (errors.length > 0) return { valid: false, errors };

  const cornerParity = permutationParity(cornerPerm);
  const edgeParity = permutationParity(edgePerm);
  if (cornerParity !== edgeParity) {
    errors.push(
      'Corner and edge permutation parity do not match — this combination of piece positions is physically impossible to reach.',
    );
  }

  const cornerOrientationSum = cornerOrientation.reduce((a, b) => a + b, 0) % 3;
  if (cornerOrientationSum !== 0) {
    errors.push(
      `Corner orientation sum is ${cornerOrientationSum} mod 3 (must be 0) — at least one corner is twisted in isolation, which is physically impossible.`,
    );
  }

  const edgeOrientationSum = edgeOrientation.reduce((a, b) => a + b, 0) % 2;
  if (edgeOrientationSum !== 0) {
    errors.push(
      `Edge orientation sum is ${edgeOrientationSum} mod 2 (must be 0) — at least one edge is flipped in isolation, which is physically impossible.`,
    );
  }

  return { valid: errors.length === 0, errors };
}

export function isValidCubeState(state: CubeState): boolean {
  return validateCubeState(state).valid;
}
