import React, { useState, useEffect } from 'react';
import { MarketSymbol, TabView } from '../types';
import { sound } from '../utils/audio';

interface TopHeaderProps {
  activeTab: TabView;
  selectedSymbol: MarketSymbol;
  openAuthModal: () => void;
  openSearchModal: () => void;
  openHotkeysModal?: () => void;
  onMobileMenuToggle: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  selectedSymbol,
  openAuthModal,
  openSearchModal,
  openHotkeysModal,
  onMobileMenuToggle,
}) => {
  const isBull = selectedSymbol.changePercent >= 0;
  const [soundActive, setSoundActive] = useState<boolean>(true);
  const [utcTime, setUtcTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setUtcTime(d.toISOString().slice(11, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleSound = () => {
    const next = !soundActive;
    sound.enabled = next;
    setSoundActive(next);
    if (next) sound.playClick();
  };

  return (
    <header
      id="terminal-global-header"
      className="h-12 border-b border-[#363C4E] flex items-center justify-between px-3 md:px-5 bg-[#171b26] shrink-0 z-40 select-none"
    >
      {/* Brand & Market Status */}
      <div className="flex items-center gap-3 md:gap-4">
        {/* Mobile menu trigger */}
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden text-[#B2B5BE] hover:text-white p-1"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>

        {/* Quant-Velocity Logo */}
        <div className="flex items-center gap-2 cursor-pointer group">
          <div className="w-7 h-7 rounded bg-[#2962ff] flex items-center justify-center text-white font-headline font-black text-[14px] shadow-[0_0_12px_rgba(41,98,255,0.4)]">
            Q
          </div>
          <span className="font-headline font-bold text-[15px] tracking-tight text-[#dfe2f1] hidden sm:inline">
            Quant Velocity
          </span>
          <span className="text-[9px] font-mono bg-[#22AB94]/20 text-[#22AB94] px-1.5 py-0.2 rounded border border-[#22AB94]/40 hidden md:inline">
            PRO TERMINAL
          </span>
        </div>

        <div className="h-4 w-px bg-[#434656] hidden sm:block"></div>

        {/* Active Symbol Quick Glance */}
        <div
          onClick={openSearchModal}
          className="flex items-center gap-2 cursor-pointer hover:bg-[#262a35] px-2 py-1 rounded transition-colors"
          title="Click to search any asset"
        >
          <span className="font-headline font-bold text-[13px] text-[#dfe2f1]">
            {selectedSymbol.symbol}
          </span>
          <span className="font-mono text-[12px] font-bold text-[#dfe2f1]">
            ${selectedSymbol.price >= 100
              ? selectedSymbol.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
              : selectedSymbol.price.toFixed(4)}
          </span>
          <span
            className={`font-mono text-[11px] font-bold ${
              isBull ? 'text-[#22AB94]' : 'text-[#F23645]'
            }`}
          >
            {isBull ? `+${selectedSymbol.changePercent.toFixed(2)}%` : `${selectedSymbol.changePercent.toFixed(2)}%`}
          </span>
          <span className="material-symbols-outlined text-[14px] text-[#B2B5BE]">
            expand_more
          </span>
        </div>
      </div>

      {/* Center Search Fast Input */}
      <div className="hidden lg:flex items-center">
        <button
          onClick={openSearchModal}
          className="flex items-center gap-3 bg-[#0B0E14] border border-[#363C4E] hover:border-[#2962ff] px-3 py-1.5 rounded-lg text-[#B2B5BE] text-[12px] font-mono transition-all w-72 justify-between cursor-pointer group shadow-inner"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-[#8d90a2] group-hover:text-[#2962ff]">
              search
            </span>
            <span>Search markets & indicators...</span>
          </div>
          <kbd className="bg-[#262a35] border border-[#434656] text-[10px] px-1.5 py-0.5 rounded text-[#b6c4ff]">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls: UTC Clock, Audio FX, Hotkeys HUD, Account */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* UTC Time */}
        <div className="hidden xl:flex items-center gap-1.5 font-mono text-[11px] text-[#B2B5BE] bg-[#0B0E14] px-2.5 py-1 rounded border border-[#363C4E]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22AB94] animate-pulse"></span>
          <span>{utcTime}</span>
        </div>

        {/* Audio Toggle */}
        <button
          onClick={toggleSound}
          className={`p-1.5 rounded border transition-colors ${
            soundActive
              ? 'bg-[#2962ff]/20 text-[#b6c4ff] border-[#2962ff]/40'
              : 'bg-[#0B0E14] text-[#8d90a2] border-[#363C4E]'
          }`}
          title={soundActive ? 'Terminal Audio Active' : 'Terminal Audio Muted'}
        >
          <span className="material-symbols-outlined text-[16px]">
            {soundActive ? 'volume_up' : 'volume_off'}
          </span>
        </button>

        {/* Hotkeys Modal Trigger */}
        {openHotkeysModal && (
          <button
            onClick={openHotkeysModal}
            className="hidden sm:flex items-center gap-1 p-1.5 rounded bg-[#0B0E14] border border-[#363C4E] hover:border-[#2962ff] text-[#B2B5BE] hover:text-white text-[11px] font-mono transition-colors"
            title="Keyboard Shortcuts"
          >
            <span className="material-symbols-outlined text-[16px]">keyboard</span>
            <span>HUD</span>
          </button>
        )}

        {/* Auth / Profile CTA */}
        <button
          onClick={openAuthModal}
          className="bg-[#2962ff] hover:bg-[#004ee8] text-white px-3 py-1.5 rounded text-[12px] font-mono font-bold transition-all shadow-md active:scale-95 flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[16px]">shield_person</span>
          <span>Sign In</span>
        </button>
      </div>
    </header>
  );
};
