const chai = require('chai');
const assert = chai.assert;
const Solver = require('../controllers/sudoku-solver.js');

const PUZZLE   = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
const SOLUTION = '135762984946381257728459613694517832812936745357824196473298561581673429269145378';
// Two 1s in row A, so it can never be solved
const BAD      = '115..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';

let solver;

suite('Unit Tests', () => {
  setup(() => {
    solver = new Solver();
  });

  test('Logic handles a valid puzzle string of 81 characters', () => {
    assert.isTrue(solver.validate(PUZZLE));
  });

  test('Logic handles a puzzle string with invalid characters (not 1-9 or .)', () => {
    const res = solver.validate('a' + PUZZLE.slice(1));
    assert.deepEqual(res, { error: 'Invalid characters in puzzle' });
  });

  test('Logic handles a puzzle string that is not 81 characters in length', () => {
    const res = solver.validate(PUZZLE.slice(0, 80));
    assert.deepEqual(res, { error: 'Expected puzzle to be 81 characters long' });
  });

  test('Logic handles a valid row placement', () => {
    assert.isTrue(solver.checkRowPlacement(PUZZLE, 'A', 2, '3'));
  });

  test('Logic handles an invalid row placement', () => {
    assert.isFalse(solver.checkRowPlacement(PUZZLE, 'A', 2, '4'));
  });

  test('Logic handles a valid column placement', () => {
    assert.isTrue(solver.checkColPlacement(PUZZLE, 'A', 2, '3'));
  });

  test('Logic handles an invalid column placement', () => {
    assert.isFalse(solver.checkColPlacement(PUZZLE, 'A', 2, '2'));
  });

  test('Logic handles a valid region (3x3 grid) placement', () => {
    assert.isTrue(solver.checkRegionPlacement(PUZZLE, 'A', 2, '3'));
  });

  test('Logic handles an invalid region (3x3 grid) placement', () => {
    assert.isFalse(solver.checkRegionPlacement(PUZZLE, 'A', 2, '6'));
  });

  test('Valid puzzle strings pass the solver', () => {
    assert.isOk(solver.solve(PUZZLE));
  });

  test('Invalid puzzle strings fail the solver', () => {
    assert.isFalse(solver.solve(BAD));
    assert.isFalse(solver.solve(PUZZLE.slice(0, 80)));
  });

  test('Solver returns the expected solution for an incomplete puzzle', () => {
    assert.equal(solver.solve(PUZZLE), SOLUTION);
  });
});
