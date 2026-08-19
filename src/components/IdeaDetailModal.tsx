import React, { useState } from 'react';
import { CommunityIdea } from '../types';

interface IdeaDetailModalProps {
  idea: CommunityIdea | null;
  onClose: () => void;
  onLike: (id: string) => void;
  onOpenChart: (symbol: string) => void;
}

export const IdeaDetailModal: React.FC<IdeaDetailModalProps> = ({
  idea,
  onClose,
  onLike,
  onOpenChart
}) => {
  const [commentInput, setCommentInput] = useState('');
  const [comments, setComments] = useState<{ id: string; author: string; time: string; text: string }[]>([
    { id: '1', author: 'MacroTrader', time: '1h ago', text: 'Strong confluence with the 200 EMA on the 4H timeframe. Great breakdown!' },
    { id: '2', author: 'DeltaHedger', time: '35m ago', text: 'Volume profile delta supports this continuation. Where is your invalidation level?' }
  ]);

  if (!idea) return null;

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setComments([
      ...comments,
      {
        id: Date.now().toString(),
        author: 'Guest Trader',
        time: 'Just now',
        text: commentInput.trim()
      }
    ]);
    setCommentInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1b1f2a] border border-[#363C4E] rounded-xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#363C4E] flex justify-between items-center bg-[#171b26]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#353945] overflow-hidden border border-[#434656]">
              <img className="w-full h-full object-cover" src={idea.author.avatar} alt={idea.author.name} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[14px] font-semibold text-[#dfe2f1]">{idea.author.name}</span>
                {idea.author.verified && (
                  <span className="material-symbols-outlined text-[14px] text-[#2962ff]">verified</span>
                )}
              </div>
              <span className="text-[11px] font-mono text-[#B2B5BE]">{idea.timeAgo} • {idea.symbol}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenChart(idea.symbol);
              }}
              className="px-3 py-1.5 bg-[#2962ff] hover:bg-[#004ee8] text-white text-[11px] font-mono rounded flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">candlestick_chart</span>
              <span>Open Chart</span>
            </button>
            <button
              onClick={onClose}
              className="text-[#B2B5BE] hover:text-white p-1 rounded hover:bg-[#262a35] transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-5 flex-1">
          {/* Direction Badges & Title */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`px-2.5 py-0.5 rounded-sm text-[11px] font-mono font-bold border ${
                  idea.direction === 'LONG'
                    ? 'bg-[#22AB94]/20 text-[#22AB94] border-[#22AB94]/40'
                    : idea.direction === 'SHORT'
                    ? 'bg-[#F23645]/20 text-[#F23645] border-[#F23645]/40'
                    : 'bg-[#2962ff]/20 text-[#b6c4ff] border-[#2962ff]/40'
                }`}
              >
                {idea.direction}
              </span>
              <span className="bg-[#0B0E14] text-[#dfe2f1] px-2 py-0.5 rounded-sm text-[11px] font-mono border border-[#363C4E]">
                {idea.symbol}
              </span>
            </div>

            <h1 className="text-[20px] md:text-[24px] font-headline font-bold text-[#dfe2f1] leading-tight">
              {idea.title}
            </h1>
          </div>

          {/* Chart Image if available */}
          {idea.chartImg && (
            <div className="border border-[#363C4E] rounded-lg overflow-hidden bg-[#0B0E14] max-h-96">
              <img className="w-full h-full object-cover" src={idea.chartImg} alt={idea.title} />
            </div>
          )}

          {/* Description */}
          <div className="text-[14px] text-[#dfe2f1] leading-relaxed whitespace-pre-wrap bg-[#171b26] p-4 rounded-lg border border-[#363C4E]">
            {idea.description}
          </div>

          {/* Actions & Likes */}
          <div className="flex items-center justify-between pt-3 border-t border-[#363C4E]">
            <div className="flex items-center gap-4">
              <button
                onClick={() => onLike(idea.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[12px] font-mono border transition-colors ${
                  idea.isLiked
                    ? 'bg-[#22AB94]/20 text-[#22AB94] border-[#22AB94]/40 font-bold'
                    : 'bg-[#0B0E14] text-[#B2B5BE] border-[#363C4E] hover:text-[#22AB94]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">thumb_up</span>
                <span>{idea.likes} Likes</span>
              </button>
              <span className="text-[12px] font-mono text-[#B2B5BE]">
                {comments.length} Comments
              </span>
            </div>

            <div className="flex items-center gap-1 text-[#B2B5BE] text-[11px] font-mono">
              <span className="material-symbols-outlined text-[16px]">visibility</span>
              <span>3,480 views</span>
            </div>
          </div>

          {/* Comments Thread */}
          <div className="space-y-3 pt-2">
            <h3 className="text-[13px] font-mono uppercase tracking-wider text-[#B2B5BE]">
              Community Discussion
            </h3>

            {/* Comment Form */}
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Join the discussion or ask the author..."
                className="flex-1 bg-[#0B0E14] border border-[#434656] rounded px-3 py-2 text-[#dfe2f1] text-[13px] focus:border-[#2962ff] outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#2962ff] hover:bg-[#004ee8] text-white text-[12px] font-mono rounded font-semibold transition-colors"
              >
                Post
              </button>
            </form>

            {/* Comments List */}
            <div className="space-y-2.5 pt-2">
              {comments.map((c) => (
                <div key={c.id} className="p-3 bg-[#0B0E14] border border-[#363C4E] rounded text-[12px]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-[#b6c4ff]">{c.author}</span>
                    <span className="font-mono text-[10px] text-[#B2B5BE]">{c.time}</span>
                  </div>
                  <p className="text-[#dfe2f1] leading-normal">{c.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
