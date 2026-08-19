import { useState, useEffect } from 'react';
import { TabView, MarketSymbol, CommunityIdea, TradeOrder } from './types';
import { INITIAL_SYMBOLS, INITIAL_IDEAS, INITIAL_NEWS } from './data/mockData';
import { NavigationDrawer } from './components/NavigationDrawer';
import { BottomNavBar } from './components/BottomNavBar';
import { TopHeader } from './components/TopHeader';
import { TickerTape } from './components/TickerTape';
import { CommunityIdeasView } from './components/CommunityIdeasView';
import { ChartView } from './components/ChartView';
import { MarketsView } from './components/MarketsView';
import { NewsView } from './components/NewsView';
import { ProfileView } from './components/ProfileView';
import { CreateIdeaModal } from './components/CreateIdeaModal';
import { IdeaDetailModal } from './components/IdeaDetailModal';
import { ScriptModal } from './components/ScriptModal';
import { SearchModal } from './components/SearchModal';
import { AuthModal } from './components/AuthModal';
import { AddSymbolModal } from './components/AddSymbolModal';
import { HotkeysModal } from './components/HotkeysModal';
import { TradeToast } from './components/TradeToast';
import { sound } from './utils/audio';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabView>('ideas');
  const [symbols, setSymbols] = useState<MarketSymbol[]>(INITIAL_SYMBOLS);
  const [selectedSymbol, setSelectedSymbol] = useState<MarketSymbol>(
    INITIAL_SYMBOLS.find((s) => s.id === 'btcusd') || INITIAL_SYMBOLS[0]
  );
  const [ideas, setIdeas] = useState<CommunityIdea[]>(INITIAL_IDEAS);
  const [orders, setOrders] = useState<TradeOrder[]>([
    {
      id: 'ord-1',
      symbol: 'BTC/USD',
      type: 'BUY',
      orderType: 'MARKET',
      amount: 0.1,
      price: 64250.00,
      total: 6425.00,
      timestamp: '10:42 AM',
      status: 'FILLED'
    },
    {
      id: 'ord-2',
      symbol: 'NVDA',
      type: 'BUY',
      orderType: 'MARKET',
      amount: 10,
      price: 894.52,
      total: 8945.20,
      timestamp: '09:15 AM',
      status: 'FILLED'
    }
  ]);
  const [balance, setBalance] = useState<number>(84629.80);

  // Modals & UI states
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isHotkeysModalOpen, setIsHotkeysModalOpen] = useState(false);
  const [isCreateIdeaModalOpen, setIsCreateIdeaModalOpen] = useState(false);
  const [isAddSymbolModalOpen, setIsAddSymbolModalOpen] = useState(false);
  const [selectedIdeaForDetail, setSelectedIdeaForDetail] = useState<CommunityIdea | null>(null);
  const [selectedIdeaForScript, setSelectedIdeaForScript] = useState<CommunityIdea | null>(null);
  const [recentTradeToast, setRecentTradeToast] = useState<TradeOrder | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Live price tick simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setSymbols((prev) =>
        prev.map((item) => {
          const deltaPct = (Math.random() - 0.48) * 0.002;
          const newPrice = +(item.price * (1 + deltaPct)).toFixed(item.price > 100 ? 2 : 4);
          const newChange = +(newPrice - (item.price - item.change)).toFixed(item.price > 100 ? 2 : 4);
          const newChangePercent = +((newChange / (newPrice - newChange)) * 100).toFixed(2);
          return {
            ...item,
            price: newPrice,
            change: newChange,
            changePercent: newChangePercent
          };
        })
      );
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Synchronize selectedSymbol with live updated symbol prices
  useEffect(() => {
    const current = symbols.find((s) => s.id === selectedSymbol.id);
    if (current && (current.price !== selectedSymbol.price || current.changePercent !== selectedSymbol.changePercent)) {
      setSelectedSymbol(current);
    }
  }, [symbols, selectedSymbol.id]);

  // Global Keyboard shortcuts (⌘K, B, S, HUD)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if typing inside an input or textarea
      const targetTag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select') {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen(true);
      } else if (e.key === '?') {
        e.preventDefault();
        setIsHotkeysModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handlers
  const handleSelectSymbol = (sym: MarketSymbol) => {
    setSelectedSymbol(sym);
  };

  const handleSelectSymbolByTicker = (ticker: string) => {
    const found = symbols.find(
      (s) => s.symbol.toUpperCase().includes(ticker.toUpperCase()) || ticker.toUpperCase().includes(s.symbol.toUpperCase())
    );
    if (found) {
      setSelectedSymbol(found);
      setActiveTab('charts');
    } else {
      setActiveTab('charts');
    }
  };

  const handleOpenFullChart = (sym: MarketSymbol) => {
    setSelectedSymbol(sym);
    setActiveTab('charts');
  };

  const handleExecuteTrade = (newOrder: Omit<TradeOrder, 'id' | 'timestamp'>) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const executed: TradeOrder = {
      ...newOrder,
      id: `ord-${Date.now()}`,
      timestamp: timeStr
    };

    setOrders((prev) => [executed, ...prev]);

    if (newOrder.type === 'BUY') {
      setBalance((prev) => Math.max(0, prev - newOrder.total));
    } else {
      setBalance((prev) => prev + newOrder.total);
    }

    setRecentTradeToast(executed);
    setTimeout(() => {
      setRecentTradeToast((curr) => (curr?.id === executed.id ? null : curr));
    }, 4500);
  };

  const handleQuickTrade = (sym: MarketSymbol, side: 'BUY' | 'SELL') => {
    setSelectedSymbol(sym);
    sound.playExecute(side === 'BUY');
    handleExecuteTrade({
      symbol: sym.symbol,
      type: side,
      orderType: 'MARKET',
      amount: sym.price > 1000 ? 0.1 : sym.price > 50 ? 5 : 500,
      price: sym.price,
      total: (sym.price > 1000 ? 0.1 : sym.price > 50 ? 5 : 500) * sym.price,
      status: 'FILLED'
    });
  };

  const handleLikeIdea = (id: string) => {
    setIdeas((prev) =>
      prev.map((idea) => {
        if (idea.id === id) {
          const isLiked = !idea.isLiked;
          return {
            ...idea,
            isLiked,
            likes: isLiked ? idea.likes + 1 : Math.max(0, idea.likes - 1)
          };
        }
        return idea;
      })
    );
  };

  const handlePublishIdea = (newIdea: CommunityIdea) => {
    setIdeas((prev) => [newIdea, ...prev]);
  };

  const handleAddSymbol = (newSymbol: MarketSymbol) => {
    setSymbols((prev) => [newSymbol, ...prev]);
    setSelectedSymbol(newSymbol);
  };

  return (
    <div className="bg-[#0B0E14] text-[#dfe2f1] font-body h-screen flex flex-col overflow-hidden selection:bg-[#2962ff] selection:text-white">
      {/* Top App Bar */}
      <TopHeader
        activeTab={activeTab}
        selectedSymbol={selectedSymbol}
        openAuthModal={() => setIsAuthModalOpen(true)}
        openSearchModal={() => setIsSearchModalOpen(true)}
        openHotkeysModal={() => setIsHotkeysModalOpen(true)}
        onMobileMenuToggle={() => setMobileDrawerOpen(true)}
      />

      {/* Real-time Ticker Tape Banner */}
      <TickerTape
        symbols={symbols}
        onSelectSymbol={(s) => {
          setSelectedSymbol(s);
          setActiveTab('charts');
        }}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Navigation Sidebar (Desktop) */}
        <NavigationDrawer
          activeTab={activeTab}
          setActiveTab={(tab) => {
            sound.playClick();
            setActiveTab(tab);
            setMobileDrawerOpen(false);
          }}
          openAuthModal={() => setIsAuthModalOpen(true)}
          balance={balance}
        />

        {/* Mobile Navigation Drawer Overlay */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex animate-fadeIn">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileDrawerOpen(false)}
            ></div>
            <div className="relative w-72 bg-[#1b1f2a] border-r border-[#434656] h-full flex flex-col py-6 px-4 z-10 shadow-2xl">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#363C4E]">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded bg-[#2962ff] text-white flex items-center justify-center font-bold">
                    Q
                  </span>
                  <span className="font-headline font-bold text-[18px]">Quant Velocity</span>
                </div>
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  className="text-[#B2B5BE] hover:text-white p-1"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <nav className="space-y-1.5 flex-1">
                {(
                  [
                    { id: 'watchlist', label: 'Watchlist', icon: 'list' },
                    { id: 'charts', label: 'Charts Terminal', icon: 'candlestick_chart' },
                    { id: 'ideas', label: 'Community Ideas', icon: 'lightbulb' },
                    { id: 'markets', label: 'Markets Table', icon: 'trending_up' },
                    { id: 'news', label: 'News Wire', icon: 'article' },
                    { id: 'profile', label: 'Positions & Simulator', icon: 'person' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      sound.playClick();
                      setActiveTab(item.id);
                      setMobileDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left text-[14px] transition-colors ${
                      activeTab === item.id ? 'bg-[#2962ff] text-white font-semibold' : 'text-[#c3c5d8] hover:bg-[#262a35]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>

              <div className="pt-4 border-t border-[#363C4E] text-[11px] font-mono text-[#B2B5BE]">
                Simulated Balance: ${balance.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </div>
            </div>
          </div>
        )}

        {/* View Switcher Container */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#0B0E14] overflow-hidden relative">
          {activeTab === 'ideas' && (
            <CommunityIdeasView
              ideas={ideas}
              onSelectIdea={(idea) => setSelectedIdeaForDetail(idea)}
              onLikeIdea={handleLikeIdea}
              onOpenCreateIdea={() => setIsCreateIdeaModalOpen(true)}
              onViewScript={(idea) => setSelectedIdeaForScript(idea)}
              onSelectSymbolForChart={handleSelectSymbolByTicker}
            />
          )}

          {activeTab === 'charts' && (
            <ChartView
              symbol={selectedSymbol}
              balance={balance}
              onExecuteTrade={handleExecuteTrade}
              onSelectSymbol={handleSelectSymbol}
            />
          )}

          {(activeTab === 'markets' || activeTab === 'watchlist') && (
            <MarketsView
              symbols={symbols}
              selectedSymbol={selectedSymbol}
              onSelectSymbol={handleSelectSymbol}
              onOpenFullChart={handleOpenFullChart}
              onQuickTrade={handleQuickTrade}
              onOpenAddSymbolModal={() => setIsAddSymbolModalOpen(true)}
            />
          )}

          {activeTab === 'news' && (
            <NewsView news={INITIAL_NEWS} onSelectSymbol={handleSelectSymbolByTicker} />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              balance={balance}
              orders={orders}
              onResetBalance={() => setBalance(100000.00)}
              onClosePosition={(id) => setOrders((prev) => prev.filter((o) => o.id !== id))}
              openAuthModal={() => setIsAuthModalOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNavBar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          sound.playClick();
          setActiveTab(tab);
        }}
      />

      {/* Trade Execution Toast Alert */}
      <TradeToast order={recentTradeToast} onClose={() => setRecentTradeToast(null)} />

      {/* Interactive Modals */}
      <CreateIdeaModal
        isOpen={isCreateIdeaModalOpen}
        onClose={() => setIsCreateIdeaModalOpen(false)}
        onPublish={handlePublishIdea}
      />

      <IdeaDetailModal
        idea={selectedIdeaForDetail}
        onClose={() => setSelectedIdeaForDetail(null)}
        onLike={handleLikeIdea}
        onOpenChart={handleSelectSymbolByTicker}
      />

      <ScriptModal
        idea={selectedIdeaForScript}
        onClose={() => setSelectedIdeaForScript(null)}
      />

      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        symbols={symbols}
        onSelectSymbol={(sym) => {
          setSelectedSymbol(sym);
          setActiveTab('charts');
        }}
      />

      <HotkeysModal
        isOpen={isHotkeysModalOpen}
        onClose={() => setIsHotkeysModalOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {}}
      />

      <AddSymbolModal
        isOpen={isAddSymbolModalOpen}
        onClose={() => setIsAddSymbolModalOpen(false)}
        onAddSymbol={handleAddSymbol}
      />
    </div>
  );
}
