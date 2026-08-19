import React, { useState } from 'react';
import { NewsItem } from '../types';

interface NewsViewProps {
  news: NewsItem[];
  onSelectSymbol: (symbol: string) => void;
}

export const NewsView: React.FC<NewsViewProps> = ({ news, onSelectSymbol }) => {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  const filteredNews = activeCategory === 'ALL'
    ? news
    : news.filter((n) => n.category.toUpperCase() === activeCategory);

  return (
    <div id="news-view" className="flex-1 overflow-y-auto bg-[#0B0E14] pb-24 md:pb-8 hide-scrollbar">
      {/* Top Header */}
      <div className="p-4 md:p-6 border-b border-[#363C4E] bg-[#171b26]/50">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-[24px] md:text-[32px] font-headline font-bold text-[#dfe2f1]">
              Financial Wire & Signals
            </h1>
            <p className="text-[13px] text-[#B2B5BE] mt-1">
              Curated institutional market intelligence, macroeconomic catalysts, and breaking announcements.
            </p>
          </div>

          {/* Macro Gauge */}
          <div className="flex items-center gap-3 bg-[#1b1f2a] border border-[#363C4E] px-4 py-2.5 rounded-lg">
            <div className="flex flex-col">
              <span className="text-[10px] font-mono text-[#B2B5BE]">FEAR & GREED INDEX</span>
              <span className="text-[16px] font-mono font-bold text-[#22AB94]">68 • GREED</span>
            </div>
            <div className="w-10 h-10 rounded-full border-2 border-[#22AB94] flex items-center justify-center text-[12px] font-mono font-bold text-[#22AB94]">
              68
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto hide-scrollbar">
          {['ALL', 'MACRO', 'CRYPTO', 'TECH', 'FOREX'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1 rounded text-[11px] font-mono border transition-colors ${
                activeCategory === cat
                  ? 'bg-[#2962ff] text-white border-[#2962ff]'
                  : 'bg-[#1b1f2a] text-[#B2B5BE] border-[#363C4E] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* News Stream Feed */}
      <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-4">
        {filteredNews.map((item) => {
          const isBull = item.sentiment === 'BULLISH';
          const isBear = item.sentiment === 'BEARISH';

          return (
            <div
              key={item.id}
              className="bg-[#1b1f2a] border border-[#363C4E] rounded-lg p-5 hover:border-[#434656] transition-all group"
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-semibold text-[#b6c4ff] bg-[#2962ff]/10 px-2 py-0.5 rounded border border-[#2962ff]/30">
                    {item.source}
                  </span>
                  <span className="text-[11px] font-mono text-[#B2B5BE]">
                    {item.timeAgo}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {item.relatedSymbol && (
                    <button
                      onClick={() => onSelectSymbol(item.relatedSymbol!)}
                      className="text-[11px] font-mono bg-[#171b26] hover:bg-[#2962ff] text-[#dfe2f1] hover:text-white px-2 py-0.5 rounded border border-[#363C4E] transition-colors"
                    >
                      ${item.relatedSymbol}
                    </button>
                  )}
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                      isBull
                        ? 'bg-[#22AB94]/20 text-[#22AB94] border-[#22AB94]/40'
                        : isBear
                        ? 'bg-[#F23645]/20 text-[#F23645] border-[#F23645]/40'
                        : 'bg-[#1b1f2a] text-[#B2B5BE] border-[#363C4E]'
                    }`}
                  >
                    {item.sentiment}
                  </span>
                </div>
              </div>

              <h3 className="text-[16px] font-headline font-semibold text-[#dfe2f1] mb-2 group-hover:text-[#b6c4ff] transition-colors">
                {item.title}
              </h3>
              <p className="text-[13px] text-[#B2B5BE] leading-relaxed">
                {item.summary}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
