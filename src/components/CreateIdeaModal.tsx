import React, { useState } from 'react';
import { CommunityIdea, IdeaDirection } from '../types';
import { USER_AVATAR, BTC_CHART_IMG } from '../data/mockData';

interface CreateIdeaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (idea: CommunityIdea) => void;
}

export const CreateIdeaModal: React.FC<CreateIdeaModalProps> = ({
  isOpen,
  onClose,
  onPublish
}) => {
  const [title, setTitle] = useState('');
  const [symbol, setSymbol] = useState('BTCUSD');
  const [direction, setDirection] = useState<IdeaDirection>('LONG');
  const [description, setDescription] = useState('');
  const [isScript, setIsScript] = useState(false);
  const [scriptSnippet, setScriptSnippet] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const newIdea: CommunityIdea = {
      id: `idea-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      symbol: symbol.toUpperCase().trim(),
      direction,
      timeAgo: 'Just now',
      author: {
        name: 'Guest Trader',
        avatar: USER_AVATAR,
        handle: '@guest_trader',
        verified: true
      },
      likes: 1,
      commentsCount: 0,
      chartImg: isScript ? undefined : BTC_CHART_IMG,
      isPineScript: isScript,
      scriptSnippet: isScript ? scriptSnippet : undefined,
      isLiked: true,
      tags: [symbol.toUpperCase(), direction, isScript ? 'PineScript' : 'Technical Analysis']
    };

    onPublish(newIdea);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1b1f2a] border border-[#363C4E] rounded-xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#363C4E] flex justify-between items-center bg-[#171b26]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#2962ff]">edit_note</span>
            <h2 className="text-[18px] font-headline font-bold text-[#dfe2f1]">
              Publish Trading Idea
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#B2B5BE] hover:text-white p-1 rounded hover:bg-[#262a35] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
          {/* Symbol & Direction row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-mono text-[#B2B5BE] block mb-1">
                TICKER SYMBOL
              </label>
              <input
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                placeholder="e.g. BTCUSD, NVDA, SPX"
                required
                className="w-full bg-[#0B0E14] border border-[#434656] rounded px-3 py-2 text-[#dfe2f1] font-mono text-[13px] uppercase focus:border-[#2962ff] outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-mono text-[#B2B5BE] block mb-1">
                MARKET BIAS
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['LONG', 'SHORT', 'NEUTRAL'] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => setDirection(dir)}
                    className={`py-2 rounded text-[11px] font-mono font-bold border transition-colors ${
                      direction === dir
                        ? dir === 'LONG'
                          ? 'bg-[#22AB94] text-[#0B0E14] border-[#22AB94]'
                          : dir === 'SHORT'
                          ? 'bg-[#F23645] text-white border-[#F23645]'
                          : 'bg-[#2962ff] text-white border-[#2962ff]'
                        : 'bg-[#0B0E14] text-[#B2B5BE] border-[#434656]'
                    }`}
                  >
                    {dir}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="text-[11px] font-mono text-[#B2B5BE] block mb-1">
              IDEA HEADLINE
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Breakout above key diagonal resistance"
              required
              className="w-full bg-[#0B0E14] border border-[#434656] rounded px-3 py-2 text-[#dfe2f1] text-[14px] focus:border-[#2962ff] outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-[11px] font-mono text-[#B2B5BE] block mb-1">
              TECHNICAL ANALYSIS & REASONING
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail your price levels, risk-to-reward ratio, volume validation, and stop loss levels..."
              required
              className="w-full bg-[#0B0E14] border border-[#434656] rounded px-3 py-2 text-[#dfe2f1] text-[13px] focus:border-[#2962ff] outline-none resize-none leading-relaxed"
            ></textarea>
          </div>

          {/* Pine Script Indicator Toggle */}
          <div className="pt-2 border-t border-[#363C4E]">
            <label className="flex items-center gap-2 cursor-pointer text-[12px] font-mono text-[#c3c5d8]">
              <input
                type="checkbox"
                checked={isScript}
                onChange={(e) => setIsScript(e.target.checked)}
                className="rounded border-[#434656] bg-[#0B0E14] text-[#2962ff] focus:ring-0"
              />
              <span>Attach Custom Pine Script Indicator / Strategy Code</span>
            </label>

            {isScript && (
              <div className="mt-3">
                <textarea
                  rows={4}
                  value={scriptSnippet}
                  onChange={(e) => setScriptSnippet(e.target.value)}
                  placeholder={`//@version=5\nindicator("My Indicator", overlay=true)\nplot(ta.sma(close, 20))`}
                  className="w-full bg-[#0B0E14] border border-[#434656] rounded p-3 text-[#b6c4ff] font-mono text-[11px] focus:border-[#2962ff] outline-none resize-none"
                ></textarea>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#363C4E]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-[#171b26] text-[#B2B5BE] hover:text-white border border-[#363C4E] text-[12px] font-mono transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-[#2962ff] hover:bg-[#004ee8] text-white text-[12px] font-mono font-bold transition-all shadow-md active:scale-95"
            >
              Publish to Community
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
