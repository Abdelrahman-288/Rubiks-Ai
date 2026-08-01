import type { CubeState, Face, Move } from './types';
import { FACE_ORDER } from './types';
import { BASE_MOVE_PERM } from './constants';

/** Returns a fresh solved cube state: each face filled with its own color label. */
export function createSolvedCube(): CubeState {
  const state: CubeState = new Array(54);
  FACE_ORDER.forEach((face, faceIndex) => {
    for (let i = 0; i < 9; i++) {
      state[faceIndex * 9 + i] = face;
    }
  });
  return state;
}

function applyPermutation(state: CubeState, perm: number[]): CubeState {
  const next: CubeState = new Array(54);
  for (let i = 0; i < 54; i++) {
    next[i] = state[perm[i]];
  }
  return next;
}

/** Apply `perm` `times` times (1 = clockwise, 2 = double turn, 3 = counter-clockwise). */
function applyPermutationTimes(state: CubeState, perm: number[], times: number): CubeState {
  let result = state;
  for (let t = 0; t < times; t++) {
    result = applyPermutation(result, perm);
  }
  return result;
}

const FACE_FROM_MOVE = (move: Move): Face => move[0] as Face;

/** How many clockwise quarter-turns a given move notation represents. */
function turnsForMove(move: Move): number {
  if (move.endsWith('2')) return 2;
  if (move.endsWith("'")) return 3; // 3 clockwise turns == 1 counter-clockwise turn
  return 1;
}

/** Applies a single move (one of the 18 legal notations) to a cube state, returning a new state. */
export function applyMove(state: CubeState, move: Move): CubeState {
  const face = FACE_FROM_MOVE(move);
  const perm = BASE_MOVE_PERM[face];
  const times = turnsForMove(move);
  return applyPermutationTimes(state, perm, times);
}

/** Applies a sequence of moves in order, returning the resulting state. */
export function applyMoves(state: CubeState, moves: Move[]): CubeState {
  return moves.reduce((s, m) => applyMove(s, m), state);
}

/** Returns the inverse of a single move (e.g. U -> U', U2 -> U2, R' -> R). */
export function inverseMove(move: Move): Move {
  if (move.endsWith('2')) return move;
  if (move.endsWith("'")) return move[0] as Move;
  return (move + "'") as Move;
}

/** Returns the inverse of a full move sequence (reversed order, each move inverted). */
export function inverseMoves(moves: Move[]): Move[] {
  return [...moves].reverse().map(inverseMove);
}

/** Parses a scramble string like "R U R' U' F2 D2" into a Move[] array. Throws on invalid tokens. */
export function parseScramble(scramble: string): Move[] {
  const tokens = scramble.trim().split(/\s+/).filter(Boolean);
  return tokens.map((token) => {
    const valid = /^[URFDLB](2|')?$/.test(token);
    if (!valid) {
      throw new Error(`Invalid move token: "${token}"`);
    }
    return token as Move;
  });
}

/** Two cube states are equal if every facelet matches. */
export function statesEqual(a: CubeState, b: CubeState): boolean {
  if (a.length !== 54 || b.length !== 54) return false;
  return a.every((color, i) => color === b[i]);
}

export function isSolved(state: CubeState): boolean {
  return statesEqual(state, createSolvedCube());
}
