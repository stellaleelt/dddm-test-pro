import React from 'react';
import { MarketSymbol } from '../types';

interface TickerTapeProps {
  symbols: MarketSymbol[];
  onSelectSymbol: (symbol: MarketSymbol) => void;
}

export const TickerTape: React.FC<TickerTapeProps> = ({ symbols, onSelectSymbol }) => {
  return (
    <div
      id="terminal-ticker-tape"
      className="h-8 bg-[#0a0e18] border-b border-[#363C4E]/60 flex items-center overflow-hidden shrink-0 select-none z-30"
    >
      <div className="flex items-center px-3 bg-[#171b26] border-r border-[#363C4E] h-full text-[10px] font-mono font-bold text-[#b6c4ff] shrink-0 gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-[#22AB94] animate-ping"></span>
        <span>LIVE FEED</span>
      </div>

      <div className="flex items-center gap-6 overflow-x-auto hide-scrollbar whitespace-nowrap px-4 text-[11px] font-mono">
        {symbols.map((sym) => {
          const isBull = sym.changePercent >= 0;
          return (
            <button
              key={sym.id}
              onClick={() => onSelectSymbol(sym)}
              className="inline-flex items-center gap-2 hover:bg-[#1b1f2a] px-2 py-0.5 rounded transition-colors group cursor-pointer"
            >
              <span className="font-bold text-[#dfe2f1] group-hover:text-[#2962ff]">
                {sym.symbol}
              </span>
              <span className="text-[#dfe2f1]">
                ${sym.price >= 100 ? sym.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : sym.price.toFixed(4)}
              </span>
              <span
                className={`font-semibold flex items-center ${
                  isBull ? 'text-[#22AB94]' : 'text-[#F23645]'
                }`}
              >
                {isBull ? `+${sym.changePercent.toFixed(2)}%` : `${sym.changePercent.toFixed(2)}%`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
