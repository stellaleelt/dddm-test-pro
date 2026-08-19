import React, { useState } from 'react';
import { CommunityIdea } from '../types';

interface ScriptModalProps {
  idea: CommunityIdea | null;
  onClose: () => void;
}

export const ScriptModal: React.FC<ScriptModalProps> = ({ idea, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!idea) return null;

  const scriptCode = idea.scriptSnippet || `//@version=5
indicator("Advanced Volume Delta Profile Pro", overlay=true)
upVol = close > open ? volume : 0
dnVol = close < open ? volume : 0
delta = upVol - dnVol
pocLevel = ta.highest(volume, 20)
plot(delta, title="Delta Bar", color=delta > 0 ? color.teal : color.red)
hline(0, "Zero Line", color=color.gray)
plotshape(ta.crossover(delta, 0), title="Bullish Divergence", style=shape.triangleup, location=location.belowbar, color=color.green, size=size.small)
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(scriptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1b1f2a] border border-[#363C4E] rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#363C4E] flex justify-between items-center bg-[#171b26]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#2962ff]">code</span>
            <div>
              <h2 className="text-[16px] font-headline font-bold text-[#dfe2f1]">
                {idea.title}
              </h2>
              <span className="text-[11px] font-mono text-[#B2B5BE]">
                by {idea.author.name} • Pine Script v5
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#B2B5BE] hover:text-white p-1 rounded hover:bg-[#262a35] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-4 flex-1">
          <p className="text-[13px] text-[#B2B5BE]">
            {idea.description}
          </p>

          <div className="relative">
            <div className="flex justify-between items-center bg-[#171b26] px-4 py-2 rounded-t border-t border-x border-[#363C4E] text-[11px] font-mono text-[#B2B5BE]">
              <span>PINE SCRIPT SOURCE</span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-[#b6c4ff] hover:text-white bg-[#2962ff]/20 hover:bg-[#2962ff] px-2.5 py-1 rounded transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>
            <pre className="bg-[#0B0E14] border border-[#363C4E] rounded-b p-4 text-[#dfe2f1] font-mono text-[12px] overflow-x-auto leading-relaxed">
              <code>{scriptCode}</code>
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#363C4E] flex justify-end gap-2 bg-[#171b26]">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#2962ff] text-white text-[12px] font-mono font-semibold hover:bg-[#004ee8] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
