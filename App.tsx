
import React, { useState, useCallback, useRef } from 'react';
import { BoardState, Player, Position, GameMode, GameResult, AICommentary, Difficulty } from './types';
import { BOARD_SIZE } from './constants';
import Board from './components/Board';
import { GomokuAI } from './services/gomokuAI';
import { getLocalAnalysis } from './services/analysisService';

const App: React.FC = () => {
  const [board, setBoard] = useState<BoardState>(
    new Array(BOARD_SIZE).fill(null).map(() => new Array(BOARD_SIZE).fill(null))
  );
  const [currentPlayer, setCurrentPlayer] = useState<Player>('black');
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.PvE);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.Medium);
  const [lastMove, setLastMove] = useState<Position | null>(null);
  const [winner, setWinner] = useState<GameResult | null>(null);
  const [history, setHistory] = useState<BoardState[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [commentary, setCommentary] = useState<AICommentary | null>(null);
  
  const aiRef = useRef(new GomokuAI('white'));

  const checkGameResult = useCallback((currentBoard: BoardState): GameResult | null => {
    const directions = [[1, 0], [0, 1], [1, 1], [1, -1]];
    let emptySpaces = 0;

    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const cell = currentBoard[r][c];
        if (!cell) {
          emptySpaces++;
          continue;
        }
        for (const [dr, dc] of directions) {
          let count = 1;
          const line: Position[] = [{ r, c }];
          for (let i = 1; i < 5; i++) {
            const nr = r + dr * i, nc = c + dc * i;
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && currentBoard[nr][nc] === cell) {
              count++;
              line.push({ r: nr, c: nc });
            } else break;
          }
          if (count === 5) return { winner: cell, line };
        }
      }
    }
    return emptySpaces === 0 ? { winner: 'draw', line: null } : null;
  }, []);

  const makeMove = useCallback(async (r: number, c: number) => {
    if (board[r][c] || winner || isThinking) return;

    const newBoard = board.map(row => [...row]);
    newBoard[r][c] = currentPlayer;
    
    setHistory(prev => [...prev, board]);
    setBoard(newBoard);
    setLastMove({ r, c });

    const result = checkGameResult(newBoard);
    if (result) {
      setWinner(result);
      return;
    }

    const nextPlayer = currentPlayer === 'black' ? 'white' : 'black';
    setCurrentPlayer(nextPlayer);

    if (gameMode === GameMode.PvE && nextPlayer === 'white') {
      setIsThinking(true);
      
      // 困难模式稍微加一点思考延迟，显得 AI 在计算
      const delay = difficulty === Difficulty.Hard ? 600 : 300;
      
      setTimeout(() => {
        const aiMove = aiRef.current.findBestMove(newBoard, difficulty);
        const finalBoard = newBoard.map(row => [...row]);
        finalBoard[aiMove.r][aiMove.c] = 'white';
        
        setBoard(finalBoard);
        setLastMove(aiMove);
        setIsThinking(false);

        const aiResult = checkGameResult(finalBoard);
        if (aiResult) {
          setWinner(aiResult);
        } else {
          setCurrentPlayer('black');
          const comm = getLocalAnalysis(finalBoard, aiRef.current);
          setCommentary(comm);
        }
      }, delay);
    } else {
        const comm = getLocalAnalysis(newBoard, aiRef.current);
        setCommentary(comm);
    }
  }, [board, currentPlayer, winner, gameMode, difficulty, isThinking, checkGameResult]);

  const resetGame = () => {
    setBoard(new Array(BOARD_SIZE).fill(null).map(() => new Array(BOARD_SIZE).fill(null)));
    setCurrentPlayer('black');
    setLastMove(null);
    setWinner(null);
    setHistory([]);
    setIsThinking(false);
    setCommentary(null);
  };

  const undoMove = () => {
    if (history.length === 0 || winner || isThinking) return;
    let newHistory = [...history];
    let previousBoard = newHistory.pop();
    if (gameMode === GameMode.PvE && newHistory.length > 0) {
      previousBoard = newHistory.pop();
    }
    if (previousBoard) {
      setBoard(previousBoard);
      setHistory(newHistory);
      setLastMove(null);
      setCurrentPlayer('black');
      setWinner(null);
      setCommentary(null);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col items-center py-8 px-4 font-sans text-stone-800">
      <div className="max-w-4xl w-full flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-stone-900 tracking-tight">
            Zen<span className="text-stone-500">Gomoku</span> AI
          </h1>
          <p className="text-stone-500 font-medium italic">Pro - 数据结构课程设计专用</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setGameMode(GameMode.PvE)} className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${gameMode === GameMode.PvE ? 'bg-stone-900 text-white shadow-lg' : 'bg-white text-stone-600 hover:bg-stone-200'}`}>人机对战</button>
          <button onClick={() => setGameMode(GameMode.PvP)} className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${gameMode === GameMode.PvP ? 'bg-stone-900 text-white shadow-lg' : 'bg-white text-stone-600 hover:bg-stone-200'}`}>双人对弈</button>
        </div>
      </div>

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
            <h2 className="text-sm uppercase tracking-wider text-stone-400 font-bold mb-4">当前状态</h2>
            <div className="flex flex-col gap-4">
              <div className={`flex items-center gap-3 p-3 rounded-xl transition-all ${currentPlayer === 'black' && !winner ? 'bg-stone-100 ring-2 ring-stone-900' : 'opacity-50'}`}>
                <div className="w-8 h-8 rounded-full bg-black shadow-lg" />
                <span className="font-bold">黑棋回合</span>
              </div>
              <div className={`flex items-center gap-3 p-3 rounded-xl transition-all ${currentPlayer === 'white' && !winner ? 'bg-stone-100 ring-2 ring-stone-900' : 'opacity-50'}`}>
                <div className="w-8 h-8 rounded-full bg-white border border-stone-300 shadow-sm" />
                <span className="font-bold">{gameMode === GameMode.PvE ? 'AI 回合' : '白棋回合'}</span>
              </div>
            </div>
          </div>

          {gameMode === GameMode.PvE && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
              <h2 className="text-sm uppercase tracking-wider text-stone-400 font-bold mb-4">AI 难度系数</h2>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: Difficulty.Easy, label: '简单' },
                  { id: Difficulty.Medium, label: '中等' },
                  { id: Difficulty.Hard, label: '困难' },
                ].map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setDifficulty(d.id)}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      difficulty === d.id 
                        ? 'bg-stone-900 text-white shadow-md' 
                        : 'bg-stone-50 text-stone-400 hover:bg-stone-200'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[10px] text-stone-400 leading-tight">
                {difficulty === Difficulty.Easy && "简单：AI 只看眼前，适合新手。"}
                {difficulty === Difficulty.Medium && "中等：AI 具备基础预判能力。"}
                {difficulty === Difficulty.Hard && "困难：AI 深度预判博弈，极具挑战。"}
              </p>
            </div>
          )}

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
             <h2 className="text-sm uppercase tracking-wider text-stone-400 font-bold mb-4">游戏控制</h2>
             <div className="space-y-3">
               <button onClick={resetGame} className="w-full py-3 px-4 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-bold transition-all">重新开始</button>
               <button onClick={undoMove} disabled={history.length === 0 || !!winner || isThinking} className="w-full py-3 px-4 border-2 border-stone-200 hover:border-stone-900 text-stone-900 rounded-xl font-bold transition-all disabled:opacity-30">悔棋</button>
             </div>
          </div>
        </div>

        <div className="lg:col-span-6 flex justify-center">
          <div className="relative">
            {winner && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/20 backdrop-blur-sm rounded-xl">
                <div className="bg-white p-8 rounded-3xl shadow-2xl text-center border border-stone-100 scale-110">
                  <h3 className="text-3xl font-black mb-2 text-stone-900">
                    {winner.winner === 'draw' ? "平局!" : `${winner.winner === 'black' ? '黑棋' : '白棋'} 获胜!`}
                  </h3>
                  <button onClick={resetGame} className="px-8 py-3 bg-stone-900 text-white rounded-full font-bold hover:scale-105 transition-transform mt-4">再来一局</button>
                </div>
              </div>
            )}
            <Board board={board} onCellClick={makeMove} lastMove={lastMove} winningLine={winner?.line || null} disabled={isThinking || !!winner} />
            {isThinking && (
              <div className="mt-4 flex items-center justify-center gap-2 text-stone-500 font-medium">
                <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce delay-75" />
                <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce delay-150" />
                <span>AI ({difficulty === Difficulty.Hard ? '深度计算中' : '思考中'})...</span>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 min-h-[200px] flex flex-col">
            <h2 className="text-sm uppercase tracking-wider text-stone-400 font-bold mb-4">局势评估 (算法输出)</h2>
            {commentary ? (
              <div className={`flex-1 flex flex-col justify-center`}>
                <p className={`text-md italic leading-relaxed text-stone-700 font-medium`}>
                   "{commentary.analysis}"
                </p>
                <div className="mt-4 flex items-center gap-2">
                   <div className={`w-3 h-3 rounded-full ${
                     commentary.sentiment === 'positive' ? 'bg-green-500' :
                     commentary.sentiment === 'danger' ? 'bg-red-500' :
                     commentary.sentiment === 'negative' ? 'bg-orange-400' : 'bg-blue-400'
                   }`} />
                   <span className="text-xs font-bold text-stone-400 uppercase tracking-tighter">
                     评价类别: {commentary.sentiment === 'positive' ? '优势' : commentary.sentiment === 'danger' ? '危机' : '均势'}
                   </span>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-stone-300 italic text-sm text-center">
                落子后，算法将实时评估盘面分值。
              </div>
            )}
          </div>
          <div className="bg-zinc-900 p-6 rounded-2xl shadow-xl text-white">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500 font-bold mb-4">算法原理</h2>
            <ul className="text-xs space-y-2 text-zinc-300 font-mono">
              <li>• Minimax 极大极小搜索</li>
              <li>• Alpha-Beta 剪枝优化</li>
              <li>• 搜索深度: {difficulty === Difficulty.Easy ? '1层' : difficulty === Difficulty.Medium ? '2层' : '4层'}</li>
              <li>• 启发式评分函数</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
