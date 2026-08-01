import { describe, it, expect } from 'vitest';
import {
  createSolvedCube,
  applyMove,
  applyMoves,
  inverseMove,
  inverseMoves,
  parseScramble,
  statesEqual,
  isSolved,
} from '../moves';
import { validateCubeState, isValidCubeState } from '../validate';
import { ALL_MOVES } from '../types';
import type { Move } from '../types';

describe('createSolvedCube', () => {
  it('creates a 54-facelet solved state', () => {
    const cube = createSolvedCube();
    expect(cube.length).toBe(54);
    expect(isSolved(cube)).toBe(true);
  });
});

describe('move + inverse = identity', () => {
  it.each(ALL_MOVES)('applying %s then its inverse returns to the original state', (move) => {
    const solved = createSolvedCube();
    const afterMove = applyMove(solved, move as Move);
    const back = applyMove(afterMove, inverseMove(move as Move));
    expect(statesEqual(back, solved)).toBe(true);
  });
});

describe('four quarter turns = identity', () => {
  const baseFaces: Move[] = ['U', 'D', 'L', 'R', 'F', 'B'];
  it.each(baseFaces)('applying %s four times returns to the original state', (move) => {
    const solved = createSolvedCube();
    let state = solved;
    for (let i = 0; i < 4; i++) {
      state = applyMove(state, move);
    }
    expect(statesEqual(state, solved)).toBe(true);
  });
});

describe('double turn equals two quarter turns', () => {
  it.each(['U', 'D', 'L', 'R', 'F', 'B'] as Move[])('%s2 equals applying %s twice', (face) => {
    const solved = createSolvedCube();
    const viaDouble = applyMove(solved, `${face}2` as Move);
    const viaTwoQuarters = applyMove(applyMove(solved, face), face);
    expect(statesEqual(viaDouble, viaTwoQuarters)).toBe(true);
  });
});

describe('known scramble facts', () => {
  it('(R U R\' U\')^6 returns to solved (well-known cube fact)', () => {
    const sequence = parseScramble("R U R' U'");
    let state = createSolvedCube();
    for (let i = 0; i < 6; i++) {
      state = applyMoves(state, sequence);
    }
    expect(isSolved(state)).toBe(true);
  });

  it('a scramble followed by its inverse sequence returns to solved', () => {
    const scramble = parseScramble("R U2 F' L D B' R2 U' F L2");
    const scrambled = applyMoves(createSolvedCube(), scramble);
    expect(isSolved(scrambled)).toBe(false); // sanity: scramble actually changed the cube

    const solvedAgain = applyMoves(scrambled, inverseMoves(scramble));
    expect(isSolved(solvedAgain)).toBe(true);
  });

  it("applying U four times in a row via U U U U also equals identity via parseScramble", () => {
    const state = applyMoves(createSolvedCube(), parseScramble('U U U U'));
    expect(isSolved(state)).toBe(true);
  });
});

describe('parseScramble', () => {
  it('parses a standard scramble string into moves', () => {
    const moves = parseScramble("R U R' U' F2 D2 L B'");
    expect(moves).toEqual(['R', 'U', "R'", "U'", 'F2', 'D2', 'L', "B'"]);
  });

  it('throws on an invalid move token', () => {
    expect(() => parseScramble('R X U')).toThrow(/Invalid move token/);
  });

  it('throws on a nonsense token', () => {
    expect(() => parseScramble('R3')).toThrow(/Invalid move token/);
  });
});

describe('cube state validation', () => {
  it('accepts a solved cube', () => {
    const result = validateCubeState(createSolvedCube());
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('accepts states reached via legal scrambles', () => {
    const scrambles = [
      "R U R' U' F2 D2 L B'",
      "F R U R' U' F' U2 B D2 L' R2",
      "L2 D' B U F' R D2 L U' B2",
    ];
    for (const scramble of scrambles) {
      const state = applyMoves(createSolvedCube(), parseScramble(scramble));
      const result = validateCubeState(state);
      expect(result.valid).toBe(true);
    }
  });

  it('accepts states reached via many random legal scrambles (stress test)', () => {
    const moves: Move[] = ['U', "U'", 'U2', 'D', "D'", 'D2', 'L', "L'", 'L2', 'R', "R'", 'R2', 'F', "F'", 'F2', 'B', "B'", 'B2'];
    let seed = 42;
    const nextRandom = () => {
      // simple deterministic PRNG so failures are reproducible
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };

    for (let trial = 0; trial < 200; trial++) {
      let state = createSolvedCube();
      const scrambleLength = 15 + Math.floor(nextRandom() * 10);
      for (let i = 0; i < scrambleLength; i++) {
        const move = moves[Math.floor(nextRandom() * moves.length)];
        state = applyMove(state, move);
      }
      const result = validateCubeState(state);
      expect(result.valid).toBe(true);
    }
  });

  it('rejects a state with wrong color counts', () => {
    const state = createSolvedCube();
    state[0] = 'R'; // now U has 8, R has 10
    const result = validateCubeState(state);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('appears'))).toBe(true);
  });

  it('rejects a single corner twist (impossible in isolation)', () => {
    // Manually rotate one corner's 3 stickers among themselves without
    // moving anything else -- this preserves color counts but violates
    // the corner orientation invariant, which is exactly the kind of
    // "looks locally fine but is physically impossible" state this
    // check exists to catch.
    const state = createSolvedCube();
    // Corner slot 0 = [0, 11, 47] per CORNER_SLOTS.
    const a = state[0];
    const b = state[11];
    const c = state[47];
    state[0] = c;
    state[11] = a;
    state[47] = b;

    const result = validateCubeState(state);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('orientation'))).toBe(true);
  });

  it('rejects a single edge flip (impossible in isolation)', () => {
    const state = createSolvedCube();
    // Edge slot 0 = [1, 46] per EDGE_SLOTS.
    const a = state[1];
    const b = state[46];
    state[1] = b;
    state[46] = a;

    const result = validateCubeState(state);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('orientation'))).toBe(true);
  });

  it('rejects an impossible sticker combination on a corner', () => {
    const state = createSolvedCube();
    // Force a corner slot to show three colors that can never appear
    // together on a real cube (e.g. two opposite-face colors).
    state[0] = 'U';
    state[11] = 'D'; // U and D can never be adjacent on the same corner
    state[47] = 'B';
    const result = validateCubeState(state);
    expect(result.valid).toBe(false);
  });

  it('isValidCubeState matches validateCubeState.valid', () => {
    expect(isValidCubeState(createSolvedCube())).toBe(true);
    const broken = createSolvedCube();
    broken[0] = 'R';
    expect(isValidCubeState(broken)).toBe(false);
  });
});

describe('inverseMoves', () => {
  it('reverses order and inverts each move', () => {
    const moves = parseScramble("R U R' U'");
    expect(inverseMoves(moves)).toEqual(['U', 'R', "U'", "R'"]);
  });
});
