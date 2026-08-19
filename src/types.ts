export type TabView = 'ideas' | 'charts' | 'markets' | 'watchlist' | 'news' | 'profile';

export type MarketCategory = 'INDICES' | 'SEMICONDUCTORS' | 'CRYPTO' | 'FOREX' | 'COMMODITIES';

export interface CandleBar {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isBull: boolean;
}

export interface MarketSymbol {
  id: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  high24h: number;
  low24h: number;
  marketCap?: string;
  chartImg?: string;
  sparkline: number[];
  ma50?: number;
  ma200?: number;
  rsi?: number;
  fundingRate?: string;
  openInterest?: string;
}

export type IdeaDirection = 'LONG' | 'SHORT' | 'NEUTRAL';

export interface CommunityIdea {
  id: string;
  title: string;
  description: string;
  symbol: string;
  direction: IdeaDirection;
  timeAgo: string;
  author: {
    name: string;
    avatar: string;
    handle?: string;
    verified?: boolean;
    tier?: 'PRO' | 'QUANT' | 'CMT' | 'VIP';
  };
  likes: number;
  commentsCount: number;
  chartImg?: string;
  isPineScript?: boolean;
  scriptSnippet?: string;
  isLiked?: boolean;
  isSaved?: boolean;
  tags: string[];
  winRate?: string;
  targetPrice?: number;
  stopPrice?: number;
}

export interface TradeOrder {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT' | 'STOP_LIMIT';
  amount: number;
  price: number;
  total: number;
  timestamp: string;
  status: 'FILLED' | 'PENDING' | 'CANCELLED';
  leverage?: number;
  pnl?: number;
  takeProfit?: number;
  stopLoss?: number;
}

export interface Position {
  id: string;
  symbol: string;
  type: 'LONG' | 'SHORT';
  size: number;
  entryPrice: number;
  markPrice: number;
  leverage: number;
  margin: number;
  liquidationPrice: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
  takeProfit?: number;
  stopLoss?: number;
}

export interface OrderBookItem {
  price: number;
  size: number;
  total: number;
  depthPercent: number;
}

export interface TradeTapeItem {
  id: string;
  time: string;
  price: number;
  size: number;
  side: 'BUY' | 'SELL';
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  timeAgo: string;
  category: string;
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  relatedSymbol?: string;
  url?: string;
  impactScore?: number;
}

