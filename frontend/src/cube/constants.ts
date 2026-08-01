/**
 * Generated data — DO NOT hand-edit.
 *
 * These permutation tables and cubie groupings were derived from an
 * explicit 3D rotation model of the cube (see docs/architecture) and
 * verified computationally before being written here:
 *   - every move^4 === identity
 *   - every move is a valid bijection on 54 facelets
 *   - (R U R' U')^6 === identity (a well-known cube fact)
 *   - every move followed by its inverse === identity
 *
 * BASE_MOVE_PERM[face] is the facelet permutation for one CLOCKWISE
 * quarter turn of that face, in the form: newState[i] = oldState[perm[i]].
 */

import type { Face } from './types';

export const BASE_MOVE_PERM: Record<Face, number[]> = {
  U: [6, 3, 0, 7, 4, 1, 8, 5, 2, 20, 19, 18, 12, 13, 14, 15, 16, 17, 38, 37, 36, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 47, 46, 45, 39, 40, 41, 42, 43, 44, 11, 10, 9, 48, 49, 50, 51, 52, 53],
  R: [18, 1, 2, 21, 4, 5, 24, 7, 8, 15, 12, 9, 16, 13, 10, 17, 14, 11, 27, 19, 20, 30, 22, 23, 33, 25, 26, 53, 28, 29, 50, 31, 32, 47, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 6, 48, 49, 3, 51, 52, 0],
  F: [0, 1, 2, 3, 4, 5, 38, 41, 44, 8, 10, 11, 7, 13, 14, 6, 16, 17, 20, 23, 26, 19, 22, 25, 18, 21, 24, 9, 12, 15, 30, 31, 32, 33, 34, 35, 36, 37, 29, 39, 40, 28, 42, 43, 27, 45, 46, 47, 48, 49, 50, 51, 52, 53],
  D: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 53, 52, 51, 18, 19, 20, 21, 22, 23, 17, 16, 15, 33, 30, 27, 34, 31, 28, 35, 32, 29, 36, 37, 38, 39, 40, 41, 26, 25, 24, 45, 46, 47, 48, 49, 50, 44, 43, 42],
  L: [0, 1, 51, 3, 4, 48, 6, 7, 45, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 2, 21, 22, 5, 24, 25, 8, 27, 28, 20, 30, 31, 23, 33, 34, 26, 42, 39, 36, 43, 40, 37, 44, 41, 38, 35, 46, 47, 32, 49, 50, 29, 52, 53],
  B: [17, 14, 11, 3, 4, 5, 6, 7, 8, 9, 10, 33, 12, 13, 34, 15, 16, 35, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 42, 39, 36, 0, 37, 38, 1, 40, 41, 2, 43, 44, 47, 50, 53, 46, 49, 52, 45, 48, 51],
};

/**
 * Each of the 8 corner slots, listed in a consistent cyclic order derived
 * from a genuine 120° rotation about that corner's own diagonal axis
 * (always the same rotational sense — counterclockwise as viewed from
 * outside the cube looking toward the origin). This specific ordering
 * (not just "U/D, then L/R, then F/B") is what makes the corner
 * orientation invariant (sum of twists ≡ 0 mod 3) hold correctly in
 * validate.ts — it was verified against real scrambled states, not
 * assumed.
 */
export const CORNER_SLOTS: [number, number, number][] = [
  [0, 11, 47],
  [2, 45, 36],
  [6, 18, 9],
  [8, 38, 20],
  [27, 15, 24],
  [29, 26, 44],
  [33, 53, 17],
  [35, 42, 51],
];

/** Each of the 12 edge slots, as [primaryFacelet, other]. Primary is U/D-facing if touched, else F/B-facing. */
export const EDGE_SLOTS: [number, number][] = [
  [1, 46],
  [3, 10],
  [5, 37],
  [7, 19],
  [28, 25],
  [30, 16],
  [32, 43],
  [34, 52],
  [21, 12],
  [23, 41],
  [48, 39],
  [50, 14],
];

/** Facelet index of each face's center sticker (fixed reference for that face's color). */
export const CENTER_INDEX: Record<Face, number> = {
  U: 4,
  R: 13,
  F: 22,
  D: 31,
  L: 40,
  B: 49,
};
