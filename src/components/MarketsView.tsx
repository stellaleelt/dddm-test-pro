import React, { useState } from 'react';
import { MarketSymbol, MarketCategory } from '../types';
import { sound } from '../utils/audio';

interface MarketsViewProps {
  symbols: MarketSymbol[];
  selectedSymbol: MarketSymbol;
  onSelectSymbol: (symbol: MarketSymbol) => void;
  onOpenFullChart: (symbol: MarketSymbol) => void;
  onQuickTrade: (symbol: MarketSymbol, side: 'BUY' | 'SELL') => void;
  onOpenAddSymbolModal: () => void;
}

export const MarketsView: React.FC<MarketsViewProps> = ({
  symbols,
  selectedSymbol,
  onSelectSymbol,
  onOpenFullChart,
  onQuickTrade,
  onOpenAddSymbolModal
}) => {
  const [activeMarketTab, setActiveMarketTab] = useState<'Watchlist' | 'Movers' | 'Screener'>('Watchlist');
  const [filterPreset, setFilterPreset] = useState<'ALL' | 'GAINERS' | 'LOSERS' | 'VOLUME' | 'OVERSOLD'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '3M' | '1Y'>('1D');
  const [sortBy, setSortBy] = useState<'symbol' | 'price' | 'change' | 'volume'>('change');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Filter and sort symbols
  let displayedSymbols = symbols.filter((item) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = item.symbol.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
    if (!matchesSearch) return false;

    if (filterPreset === 'GAINERS') return item.changePercent > 0;
    if (filterPreset === 'LOSERS') return item.changePercent < 0;
    if (filterPreset === 'OVERSOLD') return (item.rsi || 50) < 45;
    return true;
  });

  displayedSymbols = [...displayedSymbols].sort((a, b) => {
    let diff = 0;
    if (sortBy === 'price') diff = a.price - b.price;
    else if (sortBy === 'change') diff = a.changePercent - b.changePercent;
    else if (sortBy === 'symbol') diff = a.symbol.localeCompare(b.symbol);
    else diff = parseFloat(a.volume) - parseFloat(b.volume);
    return sortOrder === 'desc' ? -diff : diff;
  });

  const categories: MarketCategory[] = ['INDICES', 'SEMICONDUCTORS', 'CRYPTO', 'FOREX', 'COMMODITIES'];
  const isBull = selectedSymbol.changePercent >= 0;

  const handleSort = (col: 'symbol' | 'price' | 'change' | 'volume') => {
    sound.playClick();
    if (sortBy === col) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(col);
      setSortOrder('desc');
    }
  };

  return (
    <div id="pro-markets-view" className="flex-1 flex flex-col h-full bg-[#0B0E14] overflow-hidden select-none">
      {/* Top Categories / Preset Filters Bar */}
      <div className="h-14 border-b border-[#363C4E] bg-[#171b26] flex items-center px-4 gap-6 shrink-0 z-10 overflow-x-auto hide-scrollbar">
        <div className="flex items-center gap-1 h-full">
          {(['Watchlist', 'Movers', 'Screener'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                sound.playClick();
                setActiveMarketTab(tab);
              }}
              className={`text-[14px] h-full flex items-center px-3 font-medium transition-colors border-b-2 ${
                activeMarketTab === tab
                  ? 'text-[#dfe2f1] font-semibold border-[#2962ff]'
                  : 'text-[#B2B5BE] border-transparent hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Quick Filter Presets */}
        <div className="flex items-center gap-1.5 hidden md:flex">
          {[
            { id: 'ALL', label: 'All Pairs' },
            { id: 'GAINERS', label: '🚀 Top Gainers' },
            { id: 'LOSERS', label: '📉 Top Losers' },
            { id: 'OVERSOLD', label: '⚡ RSI Dip' }
          ].map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                sound.playClick();
                setFilterPreset(preset.id as any);
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-mono border transition-colors ${
                filterPreset === preset.id
                  ? 'bg-[#2962ff]/20 text-[#b6c4ff] border-[#2962ff]'
                  : 'bg-[#0B0E14] text-[#B2B5BE] border-[#363C4E] hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Search & Add on right */}
        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[#B2B5BE] text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search symbol..."
              className="bg-[#0B0E14] border border-[#363C4E] rounded text-[11px] font-mono text-[#dfe2f1] pl-8 pr-3 py-1.5 focus:border-[#2962ff] outline-none w-36 sm:w-48 transition-all"
            />
          </div>
          <button
            onClick={onOpenAddSymbolModal}
            className="p-1.5 rounded border border-[#363C4E] text-[#B2B5BE] hover:text-white hover:bg-[#262a35] transition-colors"
            title="Add Custom Symbol"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
          </button>
        </div>
      </div>

      {/* Split View */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden z-10 relative">
        {/* Left Pane: Watchlist Data Table */}
        <div className="w-full lg:w-[460px] xl:w-[520px] flex flex-col border-r border-[#363C4E] bg-[#171b26] shrink-0 overflow-hidden">
          {/* Sortable Table Header */}
          <div className="flex items-center px-4 py-2 border-b border-[#363C4E] bg-[#171b26] text-[11px] font-mono text-[#B2B5BE] sticky top-0 z-20">
            <div className="w-1/3 cursor-pointer hover:text-white flex items-center gap-1" onClick={() => handleSort('symbol')}>
              <span>Symbol</span>
              {sortBy === 'symbol' && <span className="text-[#2962ff]">{sortOrder === 'asc' ? '▲' : '▼'}</span>}
            </div>
            <div className="w-1/4 text-right cursor-pointer hover:text-white" onClick={() => handleSort('price')}>
              <span>Last</span>
              {sortBy === 'price' && <span className="text-[#2962ff]">{sortOrder === 'asc' ? '▲' : '▼'}</span>}
            </div>
            <div className="w-1/4 text-right cursor-pointer hover:text-white" onClick={() => handleSort('change')}>
              <span>Chg %</span>
              {sortBy === 'change' && <span className="text-[#2962ff]">{sortOrder === 'asc' ? '▲' : '▼'}</span>}
            </div>
            <div className="w-auto flex-1 text-right">Vol / 24h</div>
          </div>

          {/* Table Body */}
          <div className="flex-1 overflow-y-auto custom-scrollbar pb-20 md:pb-6">
            {categories.map((category) => {
              const catSymbols = displayedSymbols.filter((s) => s.category === category);
              if (catSymbols.length === 0) return null;

              return (
                <div key={category} className="mb-2">
                  <div className="px-4 py-1.5 bg-[#313540] text-[11px] font-mono text-[#c3c5d8] sticky top-0 uppercase tracking-wider font-semibold flex justify-between">
                    <span>{category}</span>
                    <span className="text-[10px] text-[#B2B5BE]">{catSymbols.length} ASSETS</span>
                  </div>

                  {catSymbols.map((item) => {
                    const isSelected = selectedSymbol.id === item.id;
                    const rowIsBull = item.changePercent >= 0;

                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          sound.playClick();
                          onSelectSymbol(item);
                        }}
                        className={`flex items-center px-4 py-2.5 border-b border-[#363C4E]/60 hover:bg-[#262a35] transition-colors cursor-pointer group ${
                          isSelected
                            ? 'bg-[#262a35] border-l-4 border-l-[#2962ff] shadow-sm'
                            : ''
                        }`}
                      >
                        {/* Symbol & Name */}
                        <div className="w-1/3 flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[13px] font-semibold text-[#dfe2f1] group-hover:text-[#b6c4ff] transition-colors">
                              {item.symbol}
                            </span>
                            {item.rsi && (
                              <span className={`text-[9px] font-mono px-1 rounded ${item.rsi > 70 ? 'bg-[#F23645]/20 text-[#F23645]' : item.rsi < 40 ? 'bg-[#22AB94]/20 text-[#22AB94]' : 'bg-[#0B0E14] text-[#B2B5BE]'}`}>
                                {item.rsi}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-[#B2B5BE] truncate">
                            {item.name}
                          </span>
                        </div>

                        {/* Last Price */}
                        <div className="w-1/4 text-right text-[13px] font-mono font-bold text-[#dfe2f1]">
                          ${item.price >= 100
                            ? item.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                            : item.price.toFixed(4)}
                        </div>

                        {/* Change % */}
                        <div
                          className={`w-1/4 text-right text-[13px] font-mono font-semibold ${
                            rowIsBull ? 'text-[#22AB94]' : 'text-[#F23645]'
                          }`}
                        >
                          {rowIsBull ? `+${item.changePercent.toFixed(2)}%` : `${item.changePercent.toFixed(2)}%`}
                        </div>

                        {/* Volume */}
                        <div className="w-auto flex-1 text-right text-[11px] font-mono text-[#B2B5BE]">
                          {item.volume}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Pane: Pro Chart Preview & Technical Stats */}
        <div className="hidden lg:flex flex-1 flex-col bg-[#0B0E14] overflow-hidden">
          {/* Header */}
          <div className="h-16 border-b border-[#363C4E] px-6 flex items-center justify-between shrink-0 bg-[#171b26]">
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-[26px] font-headline font-bold text-[#dfe2f1]">
                    {selectedSymbol.symbol}
                  </h2>
                  <span className="text-[14px] text-[#B2B5BE]">{selectedSymbol.name}</span>
                </div>
                <span className="text-[11px] font-mono text-[#2962ff] font-semibold">{selectedSymbol.category} • SPOT & PERPETUAL</span>
              </div>

              <div className="h-8 w-px bg-[#363C4E] mx-2"></div>

              <div className="flex flex-col">
                <span className="text-[20px] font-headline font-bold text-[#dfe2f1]">
                  ${selectedSymbol.price >= 100
                    ? selectedSymbol.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : selectedSymbol.price.toFixed(4)}
                </span>
                <span
                  className={`text-[11px] font-mono font-semibold ${
                    isBull ? 'text-[#22AB94]' : 'text-[#F23645]'
                  }`}
                >
                  {isBull ? `+${selectedSymbol.change.toFixed(2)}` : selectedSymbol.change.toFixed(2)} (
                  {isBull ? `+${selectedSymbol.changePercent.toFixed(2)}%` : `${selectedSymbol.changePercent.toFixed(2)}%`})
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => onQuickTrade(selectedSymbol, 'SELL')}
                className="px-4 py-1.5 bg-[#F23645] hover:bg-red-600 text-white rounded text-[12px] font-mono font-bold transition-all shadow-sm active:scale-95"
              >
                Sell
              </button>
              <button
                onClick={() => onQuickTrade(selectedSymbol, 'BUY')}
                className="px-4 py-1.5 bg-[#22AB94] hover:bg-emerald-500 text-[#0B0E14] rounded text-[12px] font-mono font-bold transition-all shadow-sm active:scale-95"
              >
                Buy
              </button>
              <button
                onClick={() => onOpenFullChart(selectedSymbol)}
                className="px-3.5 py-1.5 bg-[#2962ff] hover:bg-[#004ee8] text-white rounded text-[12px] font-mono transition-all flex items-center gap-1.5 ml-2 font-bold shadow-md"
              >
                <span className="material-symbols-outlined text-[16px]">open_in_full</span>
                <span>Open Terminal</span>
              </button>
            </div>
          </div>

          {/* Main Chart Area */}
          <div className="flex-1 relative p-4 flex flex-col overflow-hidden">
            {/* Chart Toolbar */}
            <div className="flex items-center justify-between mb-3 text-[11px] font-mono text-[#B2B5BE]">
              <div className="flex gap-1">
                {(['1D', '1W', '1M', '3M', '1Y'] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => {
                      sound.playClick();
                      setTimeframe(tf);
                    }}
                    className={`px-2.5 py-1 rounded transition-colors ${
                      timeframe === tf
                        ? 'bg-[#2962ff] text-white font-bold'
                        : 'hover:bg-[#262a35] text-[#B2B5BE]'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[#22AB94]">● 24h Vol: {selectedSymbol.volume}</span>
                <span className="text-[#b6c4ff]">● 52W High: ${(selectedSymbol.price * 1.25).toFixed(2)}</span>
              </div>
            </div>

            {/* Chart Container */}
            <div className="flex-1 border border-[#363C4E] bg-[#171b26] rounded-lg overflow-hidden relative group">
              <img
                className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity duration-300"
                src={selectedSymbol.chartImg || 'https://lh3.googleusercontent.com/aida/AP1WRLuaUU5YKhIId3j56i3oSSmuV8ibmhCM2aRppjHDWfgm91nNB77LbEU6StSZ2akaSMQuFDZzGLdhJcZwg76nmf5-Nmy4d5wExJZkoeCKn7JCk76K6e0P28Hvle8aunb_0ZDjXJzHlBNSfmH5GT-mjDamdsZvui3Wa7_r7DaOu7QAJEpCc1nB1proiJLNXtxXk2_JfmjQQHgTTm-pd4AIh3_hSXpxdQW69O9-FqW7UbRmLgTiB2m8XkcrXAOz'}
                alt={`${selectedSymbol.symbol} Chart`}
              />

              {/* Indicator Badges on chart */}
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="px-2 py-1 bg-[#0B0E14]/85 border border-[#363C4E] rounded text-[11px] font-mono text-[#22AB94] backdrop-blur-sm font-bold">
                  MA(50) ${(selectedSymbol.price * 0.97).toFixed(selectedSymbol.price > 100 ? 1 : 3)}
                </span>
                <span className="px-2 py-1 bg-[#0B0E14]/85 border border-[#363C4E] rounded text-[11px] font-mono text-[#FF9800] backdrop-blur-sm font-bold">
                  MA(200) ${(selectedSymbol.price * 0.90).toFixed(selectedSymbol.price > 100 ? 1 : 3)}
                </span>
              </div>

              {/* 24h High/Low Range Meter */}
              <div className="absolute bottom-3 left-3 right-3 bg-[#0B0E14]/90 border border-[#363C4E] rounded-lg p-3 backdrop-blur-md flex flex-col gap-2 text-[11px] font-mono">
                <div className="flex justify-between items-center text-[#B2B5BE]">
                  <span>24H Low: <span className="text-[#dfe2f1] font-bold">${selectedSymbol.low24h}</span></span>
                  <span className="text-[#b6c4ff] font-bold">Current Range Status</span>
                  <span>24H High: <span className="text-[#dfe2f1] font-bold">${selectedSymbol.high24h}</span></span>
                </div>
                {/* Visual meter bar */}
                <div className="w-full h-2 bg-[#262a35] rounded-full overflow-hidden relative">
                  <div className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#F23645] via-[#FF9800] to-[#22AB94] w-full"></div>
                  <div className="absolute top-0 bottom-0 w-2 bg-white rounded-full shadow-[0_0_8px_white] left-[72%]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
