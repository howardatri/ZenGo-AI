
import { BoardState, Player, Position, Difficulty } from '../types';
import { BOARD_SIZE, SCORES } from '../constants';

export class GomokuAI {
  private player: Player;
  private opponent: Player;

  constructor(aiPlayer: Player = 'white') {
    this.player = aiPlayer;
    this.opponent = aiPlayer === 'black' ? 'white' : 'black';
  }

  /**
   * 根据难度查找最佳落子点
   */
  public findBestMove(board: BoardState, difficulty: Difficulty): Position {
    let depth = 2;
    let defensiveWeight = 1.2;

    switch (difficulty) {
      case Difficulty.Easy:
        depth = 1; // 仅看当下
        defensiveWeight = 0.8; // 防守意识弱
        break;
      case Difficulty.Medium:
        depth = 2; // 预判一步
        defensiveWeight = 1.2;
        break;
      case Difficulty.Hard:
        depth = 4; // 深入预判两步 (注意：4层搜索在JS中性能适中，适合15x15)
        defensiveWeight = 1.5; // 防守非常严密
        break;
    }

    let bestScore = -Infinity;
    let bestMove: Position = { r: Math.floor(BOARD_SIZE / 2), c: Math.floor(BOARD_SIZE / 2) };
    const candidates = this.getCandidateMoves(board);
    
    if (candidates.length === 0) return bestMove;

    for (const move of candidates) {
      board[move.r][move.c] = this.player;
      const score = this.minimax(board, depth - 1, -Infinity, Infinity, false, defensiveWeight);
      board[move.r][move.c] = null;
      
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }
    return bestMove;
  }

  private minimax(
    board: BoardState, 
    depth: number, 
    alpha: number, 
    beta: number, 
    isMaximizing: boolean,
    defensiveWeight: number
  ): number {
    const winner = this.checkWinner(board);
    if (winner === this.player) return SCORES.FIVE + depth;
    if (winner === this.opponent) return -SCORES.FIVE - depth;
    if (depth === 0) return this.evaluateBoard(board, defensiveWeight);

    const candidates = this.getCandidateMoves(board);
    if (candidates.length === 0) return 0;

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (const move of candidates) {
        board[move.r][move.c] = this.player;
        const evaluation = this.minimax(board, depth - 1, alpha, beta, false, defensiveWeight);
        board[move.r][move.c] = null;
        maxEval = Math.max(maxEval, evaluation);
        alpha = Math.max(alpha, evaluation);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const move of candidates) {
        board[move.r][move.c] = this.opponent;
        const evaluation = this.minimax(board, depth - 1, alpha, beta, true, defensiveWeight);
        board[move.r][move.c] = null;
        minEval = Math.min(minEval, evaluation);
        beta = Math.min(beta, evaluation);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }

  private getCandidateMoves(board: BoardState): Position[] {
    const candidates: Position[] = [];
    const hasStone = new Array(BOARD_SIZE).fill(null).map(() => new Array(BOARD_SIZE).fill(false));
    let isEmpty = true;
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (board[r][c] !== null) {
          isEmpty = false;
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && board[nr][nc] === null) {
                hasStone[nr][nc] = true;
              }
            }
          }
        }
      }
    }
    if (isEmpty) return [{ r: Math.floor(BOARD_SIZE / 2), c: Math.floor(BOARD_SIZE / 2) }];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (hasStone[r][c]) candidates.push({ r, c });
      }
    }
    const center = Math.floor(BOARD_SIZE / 2);
    return candidates.sort((a, b) => {
      const distA = Math.abs(a.r - center) + Math.abs(a.c - center);
      const distB = Math.abs(b.r - center) + Math.abs(b.c - center);
      return distA - distB;
    });
  }

  public evaluateBoard(board: BoardState, defensiveWeight: number = 1.2): number {
    let score = 0;
    score += this.evaluateForPlayer(board, this.player);
    score -= this.evaluateForPlayer(board, this.opponent) * defensiveWeight;
    return score;
  }

  private evaluateForPlayer(board: BoardState, p: Player): number {
    let total = 0;
    const directions = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        for (const [dr, dc] of directions) {
          total += this.countPattern(board, r, c, dr, dc, p);
        }
      }
    }
    return total;
  }

  private countPattern(board: BoardState, r: number, c: number, dr: number, dc: number, p: Player): number {
    let count = 0;
    let block1 = false;
    let block2 = false;
    const pr = r - dr, pc = c - dc;
    if (pr < 0 || pr >= BOARD_SIZE || pc < 0 || pc >= BOARD_SIZE || (board[pr][pc] !== null && board[pr][pc] !== p)) {
      block1 = true;
    }
    for (let i = 0; i < 5; i++) {
      const nr = r + i * dr, nc = c + i * dc;
      if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) {
        block2 = true;
        break;
      }
      if (board[nr][nc] === p) count++;
      else if (board[nr][nc] === null) break;
      else { block2 = true; break; }
    }
    if (count === 5) return SCORES.FIVE;
    if (count === 4) return block1 && block2 ? 0 : (block1 || block2 ? SCORES.BLOCKED_FOUR : SCORES.OPEN_FOUR);
    if (count === 3) return block1 && block2 ? 0 : (block1 || block2 ? SCORES.BLOCKED_THREE : SCORES.OPEN_THREE);
    if (count === 2) return block1 && block2 ? 0 : (block1 || block2 ? SCORES.BLOCKED_TWO : SCORES.OPEN_TWO);
    return 0;
  }

  private checkWinner(board: BoardState): Player | 'draw' | null {
    const directions = [[1, 0], [0, 1], [1, 1], [1, -1]];
    let emptySpaces = 0;
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const cell = board[r][c];
        if (!cell) { emptySpaces++; continue; }
        for (const [dr, dc] of directions) {
          let count = 1;
          for (let i = 1; i < 5; i++) {
            const nr = r + dr * i, nc = c + dc * i;
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && board[nr][nc] === cell) count++;
            else break;
          }
          if (count === 5) return cell;
        }
      }
    }
    return emptySpaces === 0 ? 'draw' : null;
  }
}
