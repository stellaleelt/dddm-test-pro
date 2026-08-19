import React, { useState } from 'react';
import { CommunityIdea } from '../types';
import { sound } from '../utils/audio';

interface CommunityIdeasViewProps {
  ideas: CommunityIdea[];
  onSelectIdea: (idea: CommunityIdea) => void;
  onLikeIdea: (id: string) => void;
  onOpenCreateIdea: () => void;
  onViewScript: (idea: CommunityIdea) => void;
  onSelectSymbolForChart: (symbol: string) => void;
}

export const CommunityIdeasView: React.FC<CommunityIdeasViewProps> = ({
  ideas,
  onSelectIdea,
  onLikeIdea,
  onOpenCreateIdea,
  onViewScript,
  onSelectSymbolForChart
}) => {
  const [activeFilter, setActiveFilter] = useState<'Trending' | 'Latest' | 'Editors' | 'Pine Scripts'>('Trending');
  const [selectedTag, setSelectedTag] = useState<string>('ALL');

  const allTags = ['ALL', 'BTCUSD', 'EURUSD', 'SPX', 'NVDA', 'PINE SCRIPT', 'GOLD'];

  const filteredIdeas = ideas.filter((idea) => {
    if (activeFilter === 'Pine Scripts' && !idea.isPineScript) return false;
    if (selectedTag !== 'ALL') {
      const matchSymbol = idea.symbol.replace('/', '').toUpperCase().includes(selectedTag.replace('/', '').toUpperCase());
      const matchTags = idea.tags.some((t) => t.toUpperCase().includes(selectedTag.toUpperCase()));
      return matchSymbol || matchTags;
    }
    return true;
  });

  return (
    <div id="pro-ideas-view" className="flex-1 flex flex-col h-full bg-[#0B0E14] overflow-hidden select-none">
      {/* Top Header & Sentiment Consensus Banner */}
      <div className="border-b border-[#363C4E] bg-[#171b26] p-4 shrink-0 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[20px] font-headline font-bold text-[#dfe2f1]">
                Community Ideas & Alpha Streams
              </h1>
              <span className="bg-[#2962ff]/20 text-[#b6c4ff] border border-[#2962ff]/40 text-[10px] font-mono px-2 py-0.5 rounded-full font-bold">
                14.2K Active Traders
              </span>
            </div>
            <p className="text-[12px] text-[#B2B5BE] mt-0.5">
              Institutional setups, quantitative Pine Scripts, and macro trade breakdowns.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sound.playClick();
                onOpenCreateIdea();
              }}
              className="px-4 py-2 bg-[#2962ff] hover:bg-[#004ee8] text-white text-[12px] font-mono font-bold rounded-lg transition-all shadow-md active:scale-95 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">edit_note</span>
              <span>Publish Alpha Idea</span>
            </button>
          </div>
        </div>

        {/* Pro Sentiment Consensus Bar & Category Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#363C4E]/60 text-[11px] font-mono">
          {/* Filter tabs */}
          <div className="flex items-center gap-1 bg-[#0B0E14] p-1 rounded-lg border border-[#363C4E]">
            {(['Trending', 'Latest', 'Editors', 'Pine Scripts'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => {
                  sound.playClick();
                  setActiveFilter(filter);
                }}
                className={`px-3 py-1 rounded text-[11px] font-mono transition-colors ${
                  activeFilter === filter
                    ? 'bg-[#2962ff] text-white font-bold'
                    : 'text-[#B2B5BE] hover:text-white'
                }`}
              >
                {filter === 'Editors' ? "Editors' Picks" : filter}
              </button>
            ))}
          </div>

          {/* Asset Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  sound.playClick();
                  setSelectedTag(tag);
                }}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono transition-all border ${
                  selectedTag === tag
                    ? 'bg-[#22AB94] text-[#0B0E14] border-[#22AB94] font-bold shadow-sm'
                    : 'bg-[#1b1f2a] text-[#B2B5BE] border-[#363C4E] hover:text-white'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Sentiment Meter */}
          <div className="hidden xl:flex items-center gap-2 bg-[#0B0E14] px-3 py-1 rounded border border-[#363C4E]">
            <span className="text-[#B2B5BE]">Consensus:</span>
            <div className="w-24 h-2 bg-[#262a35] rounded-full overflow-hidden flex">
              <div className="bg-[#22AB94] h-full w-[78%]"></div>
              <div className="bg-[#F23645] h-full w-[22%]"></div>
            </div>
            <span className="text-[#22AB94] font-bold">78% Long</span>
          </div>
        </div>
      </div>

      {/* Ideas Bento Grid */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar pb-24 md:pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 max-w-7xl mx-auto">
          {filteredIdeas.map((idea) => {
            const isLong = idea.direction === 'LONG';
            const isShort = idea.direction === 'SHORT';

            return (
              <div
                key={idea.id}
                className="bg-[#1b1f2a] border border-[#363C4E] hover:border-[#2962ff]/60 rounded-xl overflow-hidden shadow-lg transition-all duration-200 flex flex-col group hover:shadow-2xl hover:-translate-y-0.5"
              >
                {/* Card Header: Author Info */}
                <div className="p-4 flex items-center justify-between border-b border-[#363C4E]/60 bg-[#171b26]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#313540] overflow-hidden border border-[#434656]">
                      <img
                        className="w-full h-full object-cover"
                        src={idea.author.avatar}
                        alt={idea.author.name}
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-semibold text-[#dfe2f1]">
                          {idea.author.name}
                        </span>
                        {idea.author.verified && (
                          <span className="material-symbols-outlined text-[14px] text-[#2962ff]">
                            verified
                          </span>
                        )}
                        <span className="text-[9px] font-mono bg-[#2962ff]/20 text-[#b6c4ff] px-1.5 py-0.2 rounded border border-[#2962ff]/40">
                          {idea.author.tier || 'PRO'}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-[#B2B5BE]">
                        {idea.timeAgo} • {idea.symbol}
                      </span>
                    </div>
                  </div>

                  {/* Sentiment badge */}
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                      isLong
                        ? 'bg-[#22AB94]/20 text-[#22AB94] border-[#22AB94]/40'
                        : isShort
                        ? 'bg-[#F23645]/20 text-[#F23645] border-[#F23645]/40'
                        : 'bg-[#2962ff]/20 text-[#b6c4ff] border-[#2962ff]/40'
                    }`}
                  >
                    {idea.direction}
                  </span>
                </div>

                {/* Card Chart or Code Snippet */}
                {idea.isPineScript ? (
                  <div
                    onClick={() => onViewScript(idea)}
                    className="h-44 bg-[#0B0E14] p-3 font-mono text-[11px] text-[#b6c4ff] border-b border-[#363C4E] overflow-hidden relative cursor-pointer group-hover:bg-[#0f131e] transition-colors"
                  >
                    <div className="flex justify-between items-center text-[10px] text-[#B2B5BE] mb-2 pb-1 border-b border-[#363C4E]">
                      <span className="flex items-center gap-1 text-[#2962ff] font-bold">
                        <span className="material-symbols-outlined text-[14px]">code</span>
                        PINE SCRIPT v5
                      </span>
                      <span className="text-[#22AB94]">Click to View Source</span>
                    </div>
                    <pre className="text-[10.5px] leading-relaxed text-[#dfe2f1]/90">
                      <code>{idea.scriptSnippet || '//@version=5\nindicator("Volume Delta Pro", overlay=true)\n...'}</code>
                    </pre>
                    <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0B0E14] to-transparent pointer-events-none"></div>
                  </div>
                ) : idea.chartImg ? (
                  <div
                    onClick={() => onSelectIdea(idea)}
                    className="h-44 bg-[#0B0E14] border-b border-[#363C4E] overflow-hidden relative cursor-pointer"
                  >
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                      src={idea.chartImg}
                      alt={idea.title}
                    />
                    <div className="absolute top-2 right-2 bg-[#0B0E14]/80 backdrop-blur-sm border border-[#363C4E] text-[#dfe2f1] px-2 py-0.5 rounded text-[10px] font-mono">
                      {idea.symbol}
                    </div>
                  </div>
                ) : null}

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3
                      onClick={() => onSelectIdea(idea)}
                      className="text-[15px] font-headline font-bold text-[#dfe2f1] hover:text-[#2962ff] cursor-pointer transition-colors leading-snug"
                    >
                      {idea.title}
                    </h3>
                    <p className="text-[12px] text-[#B2B5BE] mt-1.5 line-clamp-2 leading-relaxed">
                      {idea.description}
                    </p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {idea.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-mono text-[#8d90a2] bg-[#0B0E14] px-2 py-0.5 rounded border border-[#363C4E]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Footer Stats & Trade Setup action */}
                  <div className="pt-3 border-t border-[#363C4E]/60 flex items-center justify-between text-[11px] font-mono">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          sound.playClick();
                          onLikeIdea(idea.id);
                        }}
                        className={`flex items-center gap-1 transition-colors ${
                          idea.isLiked ? 'text-[#22AB94] font-bold' : 'text-[#B2B5BE] hover:text-[#22AB94]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">thumb_up</span>
                        <span>{idea.likes}</span>
                      </button>
                      <button
                        onClick={() => onSelectIdea(idea)}
                        className="flex items-center gap-1 text-[#B2B5BE] hover:text-white transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]">chat_bubble</span>
                        <span>{idea.commentsCount}</span>
                      </button>
                    </div>

                    <button
                      onClick={() => onSelectSymbolForChart(idea.symbol)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#2962ff]/20 hover:bg-[#2962ff] text-[#b6c4ff] hover:text-white border border-[#2962ff]/40 transition-all font-semibold active:scale-95"
                    >
                      <span>Trade Setup</span>
                      <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
