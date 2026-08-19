import React, { useState, useEffect } from 'react';
import { MarketSymbol } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  symbols: MarketSymbol[];
  onSelectSymbol: (symbol: MarketSymbol) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  symbols,
  onSelectSymbol
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const results = symbols.filter(
    (s) =>
      s.symbol.toLowerCase().includes(query.toLowerCase()) ||
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1b1f2a] border border-[#363C4E] rounded-xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Header */}
        <div className="p-4 border-b border-[#363C4E] flex items-center gap-3 bg-[#171b26]">
          <span className="material-symbols-outlined text-[#B2B5BE] text-[20px]">search</span>
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search crypto, indices, stocks, forex (e.g. BTC, NVDA, SPX)..."
            className="flex-1 bg-transparent text-[#dfe2f1] font-mono text-[14px] outline-none placeholder-[#8d90a2]"
          />
          <kbd className="bg-[#0B0E14] border border-[#363C4E] text-[10px] font-mono px-2 py-0.5 rounded text-[#B2B5BE]">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="p-2 overflow-y-auto custom-scrollbar flex-1 max-h-96">
          {results.length === 0 ? (
            <div className="p-8 text-center text-[#B2B5BE] font-mono text-[12px]">
              No symbol matches found for "{query}"
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((s) => {
                const isBull = s.changePercent >= 0;
                return (
                  <div
                    key={s.id}
                    onClick={() => {
                      onSelectSymbol(s);
                      onClose();
                    }}
                    className="p-3 rounded-lg hover:bg-[#262a35] flex items-center justify-between cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded bg-[#0B0E14] border border-[#363C4E] flex items-center justify-center font-mono font-bold text-[11px] text-[#b6c4ff] group-hover:border-[#2962ff]">
                        {s.symbol.slice(0, 2)}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[13px] text-[#dfe2f1] group-hover:text-[#b6c4ff]">
                            {s.symbol}
                          </span>
                          <span className="text-[10px] font-mono text-[#B2B5BE] bg-[#0B0E14] px-1.5 py-0.2 rounded border border-[#363C4E]">
                            {s.category}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#B2B5BE]">{s.name}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono font-bold text-[13px] text-[#dfe2f1]">
                        ${s.price >= 100 ? s.price.toLocaleString('en-US', { minimumFractionDigits: 2 }) : s.price.toFixed(4)}
                      </div>
                      <span
                        className={`text-[11px] font-mono font-semibold ${
                          isBull ? 'text-[#22AB94]' : 'text-[#F23645]'
                        }`}
                      >
                        {isBull ? `+${s.changePercent.toFixed(2)}%` : `${s.changePercent.toFixed(2)}%`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
