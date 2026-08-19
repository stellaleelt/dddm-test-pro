import React from 'react';

interface HotkeysModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HotkeysModal: React.FC<HotkeysModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const hotkeys = [
    { key: '⌘ + K / Ctrl + K', action: 'Quick Symbol Search & Switcher' },
    { key: 'B', action: 'Trigger Instant Market Buy Order' },
    { key: 'S', action: 'Trigger Instant Market Sell Order' },
    { key: '1, 2, 3, 4, 5', action: 'Switch Chart Timeframes (1m, 5m, 15m, 1H, 1D)' },
    { key: 'D', action: 'Toggle Indicator Drawer (EMA / RSI / BB)' },
    { key: 'O', action: 'Toggle Level 2 Order Book & Depth' },
    { key: 'Esc', action: 'Close Active Modal / Reset Focus' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1b1f2a] border border-[#363C4E] rounded-xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-[#363C4E] flex justify-between items-center bg-[#171b26]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#2962ff]">keyboard</span>
            <h2 className="text-[17px] font-headline font-bold text-[#dfe2f1]">
              Terminal Hotkeys HUD
            </h2>
          </div>
          <button onClick={onClose} className="text-[#B2B5BE] hover:text-white p-1">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-6 space-y-3">
          <p className="text-[12px] text-[#B2B5BE] mb-4">
            Accelerate your market analysis and trade execution with pro keyboard bindings.
          </p>

          <div className="space-y-2">
            {hotkeys.map((h, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2.5 rounded bg-[#0B0E14] border border-[#363C4E]"
              >
                <span className="text-[13px] text-[#dfe2f1]">{h.action}</span>
                <kbd className="px-2.5 py-1 bg-[#262a35] border border-[#434656] rounded font-mono text-[11px] font-bold text-[#b6c4ff] shadow-sm">
                  {h.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-[#363C4E] flex justify-end bg-[#171b26]">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#2962ff] text-white text-[12px] font-mono font-semibold hover:bg-[#004ee8]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
