
import React from 'react';
import { BoardState, Position, Player } from '../types';
import { BOARD_SIZE } from '../constants';

interface BoardProps {
  board: BoardState;
  onCellClick: (r: number, c: number) => void;
  lastMove: Position | null;
  winningLine: Position[] | null;
  disabled: boolean;
}

const Board: React.FC<BoardProps> = ({ board, onCellClick, lastMove, winningLine, disabled }) => {
  const isWinningCell = (r: number, c: number) => {
    return winningLine?.some(p => p.r === r && p.c === c);
  };

  return (
    <div className="relative p-2 bg-[#dcb35c] rounded-lg shadow-2xl border-4 border-[#8b4513] select-none">
      {/* Grid Lines */}
      <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none">
        {Array.from({ length: BOARD_SIZE }).map((_, i) => (
          <div key={`h-${i}`} className="h-px bg-black opacity-30 w-full" />
        ))}
      </div>
      <div className="absolute inset-0 p-6 flex justify-between pointer-events-none">
        {Array.from({ length: BOARD_SIZE }).map((_, i) => (
          <div key={`v-${i}`} className="w-px bg-black opacity-30 h-full" />
        ))}
      </div>

      {/* Board Cells */}
      <div 
        className="grid gap-0" 
        style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, minmax(0, 1fr))` }}
      >
        {board.map((row, r) => 
          row.map((cell, c) => (
            <div 
              key={`${r}-${c}`}
              onClick={() => !disabled && onCellClick(r, c)}
              className={`
                relative w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center cursor-pointer
                hover:bg-black/5 transition-colors duration-200
                ${disabled ? 'cursor-not-allowed' : ''}
              `}
            >
              {/* Stone Shadow */}
              {cell && (
                <div className={`
                  absolute w-7 h-7 sm:w-8 sm:h-8 rounded-full blur-[1px] translate-y-0.5 translate-x-0.5 bg-black/40
                `} />
              )}
              
              {/* Stone */}
              {cell && (
                <div className={`
                  relative w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-300
                  ${cell === 'black' 
                    ? 'bg-gradient-to-br from-zinc-700 to-zinc-900 shadow-inner' 
                    : 'bg-gradient-to-br from-zinc-50 to-zinc-200 shadow-md'}
                  ${isWinningCell(r, c) ? 'ring-4 ring-yellow-400 ring-offset-2 animate-pulse scale-110 z-10' : ''}
                `}>
                   {/* Last Move Indicator */}
                  {lastMove?.r === r && lastMove?.c === c && !isWinningCell(r, c) && (
                    <div className={`w-2 h-2 rounded-full ${cell === 'black' ? 'bg-white/50' : 'bg-black/50'}`} />
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Board;
