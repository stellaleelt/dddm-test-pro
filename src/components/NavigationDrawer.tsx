import React from 'react';
import { TabView } from '../types';
import { USER_AVATAR } from '../data/mockData';

interface NavigationDrawerProps {
  activeTab: TabView;
  setActiveTab: (tab: TabView) => void;
  openAuthModal: () => void;
  balance: number;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  activeTab,
  setActiveTab,
  openAuthModal,
  balance
}) => {
  const navItems: { id: TabView; label: string; icon: string; badge?: string }[] = [
    { id: 'watchlist', label: 'Watchlist', icon: 'list' },
    { id: 'charts', label: 'Charts', icon: 'candlestick_chart' },
    { id: 'ideas', label: 'Ideas', icon: 'lightbulb' },
    { id: 'markets', label: 'Markets', icon: 'trending_up' },
    { id: 'news', label: 'News', icon: 'article' },
  ];

  return (
    <aside
      id="desktop-navigation-drawer"
      className="hidden md:flex flex-col bg-[#1b1f2a] text-[#dfe2f1] text-[14px] h-full w-80 rounded-r-none border-r border-[#434656]/50 shadow-2xl py-6 shrink-0 z-30 select-none"
    >
      {/* Header Profile */}
      <div className="px-6 mb-6 flex items-center gap-4 cursor-pointer group" onClick={openAuthModal}>
        <div className="w-12 h-12 rounded-full bg-[#313540] flex items-center justify-center overflow-hidden border border-[#434656] group-hover:border-[#2962ff] transition-all">
          <img
            id="profile-avatar-img"
            className="w-full h-full object-cover"
            src={USER_AVATAR}
            alt="Guest Trader Avatar"
          />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold text-[#dfe2f1] group-hover:text-[#b6c4ff] transition-colors">
              Guest Trader
            </h2>
            <span className="w-2 h-2 rounded-full bg-[#22AB94] inline-block animate-pulse" title="Live Network Online"></span>
          </div>
          <p className="text-[12px] text-[#B2B5BE]">Sign in to sync your data</p>
        </div>
      </div>

      {/* Quick Balance Widget */}
      <div className="mx-4 mb-6 p-3.5 rounded-lg bg-[#171b26] border border-[#363C4E] flex items-center justify-between">
        <div>
          <span className="text-[11px] font-mono text-[#B2B5BE] block uppercase tracking-wider">Paper Portfolio</span>
          <span className="text-[16px] font-mono font-bold text-[#dfe2f1]">
            ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <button
          onClick={() => setActiveTab('profile')}
          className="text-[11px] font-mono text-[#2962ff] hover:text-[#b6c4ff] bg-[#2962ff]/10 px-2 py-1 rounded border border-[#2962ff]/30 transition-colors"
        >
          View Assets
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto hide-scrollbar">
        {navItems.map((item) => {
          const isActive = activeTab === item.id || (activeTab === 'watchlist' && item.id === 'watchlist');
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all ${
                isActive
                  ? 'bg-[#434653] text-[#dfe2f2] font-semibold border-l-4 border-l-[#2962ff] shadow-sm'
                  : 'text-[#c3c5d8] hover:bg-[#262a35] hover:text-[#dfe2f1]'
              }`}
            >
              <div className="flex items-center gap-4">
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    isActive ? 'text-[#b6c4ff] fill-icon' : 'text-[#c3c5d8]'
                  }`}
                  data-weight={isActive ? 'fill' : '0'}
                >
                  {item.icon}
                </span>
                <span className="text-[14px]">{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#2962ff]/20 text-[#b6c4ff]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer System Status */}
      <div className="px-6 pt-4 border-t border-[#363C4E]/60 mt-auto flex items-center justify-between">
        <span className="text-[11px] font-mono text-[#B2B5BE]">v12.4.0 • LIVE FEED</span>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22AB94]"></span>
          <span className="text-[11px] font-mono text-[#22AB94]">NYSE / NASDAQ</span>
        </div>
      </div>
    </aside>
  );
};
