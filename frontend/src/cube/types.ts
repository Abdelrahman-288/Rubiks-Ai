/**
 * Core types for the Rubik's AI cube engine (Stage 2).
 *
 * Facelet indexing: 54 stickers, numbered 0-53, grouped by face in the
 * order U(0-8) R(9-17) F(18-26) D(27-35) L(36-44) B(45-53), each face
 * numbered row-major (0,1,2 / 3,4,5 / 6,7,8) as viewed directly facing
 * that face from outside the cube.
 *
 * This indexing and every move permutation in constants.ts was derived
 * from an explicit 3D rotation model (not hand-transcribed) and verified
 * against known cube facts (e.g. (R U R' U')^6 === identity) before ever
 * being written down as a lookup table. See docs/architecture for the
 * derivation notes if you need to regenerate it.
 */

export type Color = 'U' | 'R' | 'F' | 'D' | 'L' | 'B';

/** A cube state is exactly 54 facelet colors, indexed as described above. */
export type CubeState = Color[];

export type Face = 'U' | 'R' | 'F' | 'D' | 'L' | 'B';

/** All 18 legal quarter/half/counter-turn moves. */
export type Move =
  | 'U' | "U'" | 'U2'
  | 'D' | "D'" | 'D2'
  | 'L' | "L'" | 'L2'
  | 'R' | "R'" | 'R2'
  | 'F' | "F'" | 'F2'
  | 'B' | "B'" | 'B2';

export const FACE_ORDER: Face[] = ['U', 'R', 'F', 'D', 'L', 'B'];

export const ALL_MOVES: Move[] = [
  'U', "U'", 'U2',
  'D', "D'", 'D2',
  'L', "L'", 'L2',
  'R', "R'", 'R2',
  'F', "F'", 'F2',
  'B', "B'", 'B2',
];
