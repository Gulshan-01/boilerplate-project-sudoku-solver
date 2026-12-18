const chai = require('chai');
const chaiHttp = require('chai-http');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

const PUZZLE   = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
const SOLUTION = '135762984946381257728459613694517832812936745357824196473298561581673429269145378';
const BAD      = '115..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';

const post = (url, body) => chai.request(server).post(url).send(body);

suite('Functional Tests', () => {
  suite('POST /api/solve', () => {
    test('Solve a puzzle with valid puzzle string', async () => {
      const res = await post('/api/solve', { puzzle: PUZZLE });
      assert.equal(res.status, 200);
      assert.deepEqual(res.body, { solution: SOLUTION });
    });

    test('Solve a puzzle with missing puzzle string', async () => {
      const res = await post('/api/solve', {});
      assert.deepEqual(res.body, { error: 'Required field missing' });
    });

    test('Solve a puzzle with invalid characters', async () => {
      const res = await post('/api/solve', { puzzle: 'a' + PUZZLE.slice(1) });
      assert.deepEqual(res.body, { error: 'Invalid characters in puzzle' });
    });

    test('Solve a puzzle with incorrect length', async () => {
      const res = await post('/api/solve', { puzzle: PUZZLE.slice(0, 80) });
      assert.deepEqual(res.body, { error: 'Expected puzzle to be 81 characters long' });
    });

    test('Solve a puzzle that cannot be solved', async () => {
      const res = await post('/api/solve', { puzzle: BAD });
      assert.deepEqual(res.body, { error: 'Puzzle cannot be solved' });
    });
  });

  suite('POST /api/check', () => {
    test('Check a puzzle placement with all fields', async () => {
      const res = await post('/api/check', { puzzle: PUZZLE, coordinate: 'A2', value: '3' });
      assert.deepEqual(res.body, { valid: true });
    });

    test('Check a puzzle placement with single placement conflict', async () => {
      const res = await post('/api/check', { puzzle: PUZZLE, coordinate: 'A2', value: '4' });
      assert.deepEqual(res.body, { valid: false, conflict: ['row'] });
    });

    test('Check a puzzle placement with multiple placement conflicts', async () => {
      const res = await post('/api/check', { puzzle: PUZZLE, coordinate: 'A2', value: '6' });
      assert.deepEqual(res.body, { valid: false, conflict: ['column', 'region'] });
    });

    test('Check a puzzle placement with all placement conflicts', async () => {
      const res = await post('/api/check', { puzzle: PUZZLE, coordinate: 'A2', value: '2' });
      assert.deepEqual(res.body, { valid: false, conflict: ['row', 'column', 'region'] });
    });

    test('Check a puzzle placement with missing required fields', async () => {
      const res = await post('/api/check', { puzzle: PUZZLE, coordinate: 'A2' });
      assert.deepEqual(res.body, { error: 'Required field(s) missing' });
    });

    test('Check a puzzle placement with invalid characters', async () => {
      const res = await post('/api/check', { puzzle: 'a' + PUZZLE.slice(1), coordinate: 'A2', value: '3' });
      assert.deepEqual(res.body, { error: 'Invalid characters in puzzle' });
    });

    test('Check a puzzle placement with incorrect length', async () => {
      const res = await post('/api/check', { puzzle: PUZZLE.slice(0, 80), coordinate: 'A2', value: '3' });
      assert.deepEqual(res.body, { error: 'Expected puzzle to be 81 characters long' });
    });

    test('Check a puzzle placement with invalid placement coordinate', async () => {
      const res = await post('/api/check', { puzzle: PUZZLE, coordinate: 'Z9', value: '3' });
      assert.deepEqual(res.body, { error: 'Invalid coordinate' });
    });

    test('Check a puzzle placement with invalid placement value', async () => {
      const res = await post('/api/check', { puzzle: PUZZLE, coordinate: 'A2', value: '10' });
      assert.deepEqual(res.body, { error: 'Invalid value' });
    });
  });
});
