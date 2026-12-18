'use strict';
const express = require('express');
const SudokuSolver = require('../controllers/sudoku-solver.js');

module.exports = function (app) {
  // Safe to add even if server.js already parses bodies
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  const solver = new SudokuSolver();

  app.route('/api/check').post((req, res) => {
    const { puzzle, coordinate, value } = req.body;

    if (!puzzle || !coordinate || value === undefined || value === null || value === '') {
      return res.json({ error: 'Required field(s) missing' });
    }

    const check = solver.validate(String(puzzle));
    if (check !== true) return res.json(check);

    if (!/^[A-I][1-9]$/i.test(String(coordinate))) {
      return res.json({ error: 'Invalid coordinate' });
    }
    if (!/^[1-9]$/.test(String(value))) {
      return res.json({ error: 'Invalid value' });
    }

    const row = String(coordinate)[0].toUpperCase();
    const col = Number(String(coordinate)[1]);
    const val = String(value);

    const conflict = [];
    if (!solver.checkRowPlacement(puzzle, row, col, val)) conflict.push('row');
    if (!solver.checkColPlacement(puzzle, row, col, val)) conflict.push('column');
    if (!solver.checkRegionPlacement(puzzle, row, col, val)) conflict.push('region');

    if (conflict.length === 0) return res.json({ valid: true });
    res.json({ valid: false, conflict });
  });

  app.route('/api/solve').post((req, res) => {
    const puzzle = req.body.puzzle;
    const check = solver.validate(puzzle);
    if (check !== true) return res.json(check);

    const solution = solver.solve(puzzle);
    if (!solution) return res.json({ error: 'Puzzle cannot be solved' });
    res.json({ solution });
  });
};
