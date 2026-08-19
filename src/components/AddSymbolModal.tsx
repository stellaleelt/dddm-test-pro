import React, { useState } from 'react';
import { MarketCategory, MarketSymbol } from '../types';
import { NDX_CHART_IMG } from '../data/mockData';

interface AddSymbolModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSymbol: (symbol: MarketSymbol) => void;
}

export const AddSymbolModal: React.FC<AddSymbolModalProps> = ({
  isOpen,
  onClose,
  onAddSymbol
}) => {
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<MarketCategory>('INDICES');
  const [price, setPrice] = useState('150.00');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol.trim() || !name.trim()) return;

    const numPrice = parseFloat(price) || 100;
    const newSymbol: MarketSymbol = {
      id: `sym-${Date.now()}`,
      symbol: symbol.toUpperCase().trim(),
      name: name.trim(),
      category,
      price: numPrice,
      change: numPrice * 0.015,
      changePercent: 1.5,
      volume: '15M',
      high24h: numPrice * 1.02,
      low24h: numPrice * 0.98,
      marketCap: '$120B',
      sparkline: [numPrice * 0.98, numPrice * 0.99, numPrice, numPrice * 1.015],
      ma50: numPrice * 0.96,
      ma200: numPrice * 0.91,
      rsi: 54.2,
      chartImg: NDX_CHART_IMG
    };

    onAddSymbol(newSymbol);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1b1f2a] border border-[#363C4E] rounded-xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-[#363C4E] flex justify-between items-center bg-[#171b26]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#2962ff]">add_circle</span>
            <h2 className="text-[17px] font-headline font-bold text-[#dfe2f1]">
              Add Symbol to Terminal
            </h2>
          </div>
          <button onClick={onClose} className="text-[#B2B5BE] hover:text-white p-1">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-[11px] font-mono text-[#B2B5BE] block mb-1">
              TICKER (e.g. MSFT, SOL/USD)
            </label>
            <input
              type="text"
              required
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="MSFT"
              className="w-full bg-[#0B0E14] border border-[#434656] rounded px-3 py-2 text-[#dfe2f1] font-mono text-[13px] uppercase focus:border-[#2962ff] outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-[#B2B5BE] block mb-1">
              ASSET FULL NAME
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Microsoft Corporation"
              className="w-full bg-[#0B0E14] border border-[#434656] rounded px-3 py-2 text-[#dfe2f1] text-[13px] focus:border-[#2962ff] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-mono text-[#B2B5BE] block mb-1">
                SECTOR / CLASS
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MarketCategory)}
                className="w-full bg-[#0B0E14] border border-[#434656] rounded px-3 py-2 text-[#dfe2f1] font-mono text-[12px] focus:border-[#2962ff] outline-none"
              >
                <option value="INDICES">INDICES</option>
                <option value="SEMICONDUCTORS">SEMICONDUCTORS</option>
                <option value="CRYPTO">CRYPTO</option>
                <option value="FOREX">FOREX</option>
                <option value="COMMODITIES">COMMODITIES</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-mono text-[#B2B5BE] block mb-1">
                REFERENCE PRICE ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-[#0B0E14] border border-[#434656] rounded px-3 py-2 text-[#dfe2f1] font-mono text-[13px] focus:border-[#2962ff] outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#363C4E]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-[#171b26] text-[#B2B5BE] hover:text-white border border-[#363C4E] text-[12px] font-mono"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-[#2962ff] hover:bg-[#004ee8] text-white text-[12px] font-mono font-bold"
            >
              Add to Watchlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
