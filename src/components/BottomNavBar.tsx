import React from 'react';
import { TabView } from '../types';

interface BottomNavBarProps {
  activeTab: TabView;
  setActiveTab: (tab: TabView) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  setActiveTab
}) => {
  const items: { id: TabView; label: string; icon: string }[] = [
    { id: 'watchlist', label: 'Home', icon: 'home' },
    { id: 'charts', label: 'Charts', icon: 'candlestick_chart' },
    { id: 'ideas', label: 'Ideas', icon: 'lightbulb' },
    { id: 'markets', label: 'Markets', icon: 'trending_up' },
    { id: 'profile', label: 'Profile', icon: 'person' },
  ];

  return (
    <nav
      id="mobile-bottom-nav"
      className="md:hidden bg-[#0a0e18] text-[#c3c5d8] text-[11px] font-mono docked full-width bottom-0 z-50 border-t border-[#434656]/60 fixed bottom-0 left-0 w-full flex justify-around items-center h-16 pb-safe px-1 backdrop-blur-lg"
    >
      {items.map((item) => {
        const isActive = activeTab === item.id || (item.id === 'watchlist' && activeTab === 'watchlist');
        return (
          <button
            key={item.id}
            id={`mobile-tab-${item.id}`}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-transform active:scale-95 ${
              isActive
                ? 'text-[#2962ff] font-bold'
                : 'text-[#c3c5d8] hover:text-[#dfe2f1]'
            }`}
          >
            <span
              className={`material-symbols-outlined mb-0.5 text-[22px] ${
                isActive ? 'fill-icon text-[#2962ff]' : 'text-[#c3c5d8]'
              }`}
              data-weight={isActive ? 'fill' : '0'}
            >
              {item.icon}
            </span>
            <span className="text-[10px] tracking-wide">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
