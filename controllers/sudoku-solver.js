class SudokuSolver {
  validate(puzzleString) {
    if (!puzzleString || typeof puzzleString !== 'string') {
      return { error: 'Required field missing' };
    }
    if (!/^[1-9.]*$/.test(puzzleString)) {
      return { error: 'Invalid characters in puzzle' };
    }
    if (puzzleString.length !== 81) {
      return { error: 'Expected puzzle to be 81 characters long' };
    }
    return true;
  }

  // ---- low-level checks on a string or array, using 0-based row/col ----
  // Each skips the cell itself, so a value already placed there is not a conflict.
  _rowOk(g, r, c, v) {
    for (let i = 0; i < 9; i++) if (i !== c && g[r * 9 + i] === v) return false;
    return true;
  }
  _colOk(g, r, c, v) {
    for (let i = 0; i < 9; i++) if (i !== r && g[i * 9 + c] === v) return false;
    return true;
  }
  _boxOk(g, r, c, v) {
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let i = br; i < br + 3; i++) {
      for (let j = bc; j < bc + 3; j++) {
        if ((i !== r || j !== c) && g[i * 9 + j] === v) return false;
      }
    }
    return true;
  }
  _ok(g, r, c, v) {
    return this._rowOk(g, r, c, v) && this._colOk(g, r, c, v) && this._boxOk(g, r, c, v);
  }

  _rowIndex(row) {
    return typeof row === 'string' ? row.toUpperCase().charCodeAt(0) - 65 : row;
  }

  // row is a letter A-I, column is 1-9
  checkRowPlacement(puzzleString, row, column, value) {
    return this._rowOk(puzzleString, this._rowIndex(row), Number(column) - 1, String(value));
  }
  checkColPlacement(puzzleString, row, column, value) {
    return this._colOk(puzzleString, this._rowIndex(row), Number(column) - 1, String(value));
  }
  checkRegionPlacement(puzzleString, row, column, value) {
    return this._boxOk(puzzleString, this._rowIndex(row), Number(column) - 1, String(value));
  }

  // Returns the solved string, or false if the puzzle is invalid or unsolvable
  solve(puzzleString) {
    if (this.validate(puzzleString) !== true) return false;
    const grid = puzzleString.split('');

    // Reject puzzles whose given numbers already conflict
    for (let i = 0; i < 81; i++) {
      if (grid[i] !== '.' && !this._ok(grid, Math.floor(i / 9), i % 9, grid[i])) return false;
    }
    return this._search(grid) ? grid.join('') : false;
  }

  _search(grid) {
    // Pick the empty cell with the fewest candidates
    let best = -1;
    let bestOptions = null;
    for (let i = 0; i < 81; i++) {
      if (grid[i] !== '.') continue;
      const r = Math.floor(i / 9);
      const c = i % 9;
      const options = [];
      for (let d = 1; d <= 9; d++) {
        if (this._ok(grid, r, c, String(d))) options.push(String(d));
      }
      if (options.length === 0) return false;
      if (bestOptions === null || options.length < bestOptions.length) {
        best = i;
        bestOptions = options;
        if (options.length === 1) break;
      }
    }
    if (best === -1) return true; // no empty cells left

    for (const d of bestOptions) {
      grid[best] = d;
      if (this._search(grid)) return true;
    }
    grid[best] = '.';
    return false;
  }
}

module.exports = SudokuSolver;
