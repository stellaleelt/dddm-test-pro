import React, { useState, useEffect, useRef } from 'react';
import { MarketSymbol, TradeOrder, OrderBookItem, TradeTapeItem, CandleBar } from '../types';
import { BTC_MAIN_CHART_BG } from '../data/mockData';
import { sound } from '../utils/audio';

interface ChartViewProps {
  symbol: MarketSymbol;
  balance: number;
  onExecuteTrade: (order: Omit<TradeOrder, 'id' | 'timestamp'>) => void;
  onSelectSymbol: (symbol: MarketSymbol) => void;
}

export const ChartView: React.FC<ChartViewProps> = ({
  symbol,
  balance,
  onExecuteTrade,
}) => {
  // Chart Controls State
  const [timeframe, setTimeframe] = useState<'1m' | '5m' | '15m' | '1H' | '4H' | '1D'>('1H');
  const [activeTool, setActiveTool] = useState<string>('crosshair');
  const [chartType, setChartType] = useState<'candles' | 'line' | 'area'>('candles');
  const [showIndicatorsModal, setShowIndicatorsModal] = useState<boolean>(false);
  const [showOrderBook, setShowOrderBook] = useState<boolean>(true);
  const [subIndicator, setSubIndicator] = useState<'RSI' | 'MACD'>('RSI');

  // Indicators toggle
  const [indicators, setIndicators] = useState({
    ema9: true,
    ema20: true,
    ema50: false,
    bollinger: true,
    volume: true
  });

  // Order Execution Form State
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT' | 'STOP_LIMIT'>('MARKET');
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [amount, setAmount] = useState<string>('0.1');
  const [limitPrice, setLimitPrice] = useState<string>(symbol.price.toString());
  const [leverage, setLeverage] = useState<number>(10);
  const [enableTpSl, setEnableTpSl] = useState<boolean>(false);
  const [tpPrice, setTpPrice] = useState<string>((symbol.price * 1.05).toFixed(2));
  const [slPrice, setSlPrice] = useState<string>((symbol.price * 0.97).toFixed(2));

  // Crosshair & Hover coords
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number; price: number; time: string } | null>(null);
  const chartContainerRef = useRef<HTMLDivElement>(null);

  // Generate dynamic OHLC historical bars for the symbol
  const [candleBars, setCandleBars] = useState<CandleBar[]>([]);

  useEffect(() => {
    const p = symbol.price;
    const basePrices = [
      p * 0.965, p * 0.972, p * 0.968, p * 0.981, p * 0.977,
      p * 0.989, p * 0.984, p * 0.995, p * 0.991, p * 1.006,
      p * 1.002, p * 1.014, p * 1.009, p * 1.021, p * 1.018,
      p * 1.026, p * 1.022, p * 1.031, p * 1.028, p
    ];

    const bars: CandleBar[] = basePrices.map((close, i) => {
      const open = i === 0 ? close * 0.995 : basePrices[i - 1];
      const high = Math.max(open, close) * (1 + Math.random() * 0.006);
      const low = Math.min(open, close) * (1 - Math.random() * 0.006);
      const volume = Math.round(1500 + Math.random() * 3500);
      const hour = (10 + Math.floor(i / 2)).toString().padStart(2, '0');
      const min = (i % 2 === 0 ? '00' : '30');
      return {
        time: `${hour}:${min}`,
        open: +open.toFixed(p > 100 ? 2 : 4),
        high: +high.toFixed(p > 100 ? 2 : 4),
        low: +low.toFixed(p > 100 ? 2 : 4),
        close: +close.toFixed(p > 100 ? 2 : 4),
        volume,
        isBull: close >= open
      };
    });
    setCandleBars(bars);
  }, [symbol.symbol, symbol.price]);

  // Sync default limit price when symbol changes
  useEffect(() => {
    setLimitPrice(symbol.price.toString());
    setTpPrice((symbol.price * 1.05).toFixed(2));
    setSlPrice((symbol.price * 0.97).toFixed(2));
  }, [symbol.symbol, symbol.price]);

  // Order Book Mock Data generator
  const [orderBook, setOrderBook] = useState<{ asks: OrderBookItem[]; bids: OrderBookItem[]; spread: number }>({
    asks: [],
    bids: [],
    spread: 0.50
  });

  const [tradeTape, setTradeTape] = useState<TradeTapeItem[]>([]);

  useEffect(() => {
    const p = symbol.price;
    const generateBook = () => {
      const asks: OrderBookItem[] = [];
      const bids: OrderBookItem[] = [];
      let askTotal = 0;
      let bidTotal = 0;

      for (let i = 1; i <= 6; i++) {
        const askP = +(p * (1 + i * 0.0006)).toFixed(p > 100 ? 2 : 4);
        const askS = +(Math.random() * 1.8 + 0.2).toFixed(2);
        askTotal += askS;
        asks.push({ price: askP, size: askS, total: +askTotal.toFixed(2), depthPercent: Math.min(100, (askTotal / 8) * 100) });

        const bidP = +(p * (1 - i * 0.0006)).toFixed(p > 100 ? 2 : 4);
        const bidS = +(Math.random() * 2.2 + 0.3).toFixed(2);
        bidTotal += bidS;
        bids.push({ price: bidP, size: bidS, total: +bidTotal.toFixed(2), depthPercent: Math.min(100, (bidTotal / 8) * 100) });
      }

      setOrderBook({
        asks: asks.reverse(),
        bids,
        spread: +(asks[asks.length - 1].price - bids[0].price).toFixed(2)
      });
    };

    generateBook();
    const interval = setInterval(generateBook, 2200);
    return () => clearInterval(interval);
  }, [symbol.price]);

  // Simulated live trade tape ticks
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      const isBuy = Math.random() > 0.45;
      const tickPrice = +(symbol.price * (1 + (Math.random() - 0.5) * 0.001)).toFixed(symbol.price > 100 ? 2 : 4);
      const tickSize = +(Math.random() * 1.5 + 0.05).toFixed(2);

      setTradeTape((prev) => [
        { id: Math.random().toString(), time: timeStr, price: tickPrice, size: tickSize, side: isBuy ? 'BUY' : 'SELL' },
        ...prev.slice(0, 14)
      ]);
    }, 1800);
    return () => clearInterval(interval);
  }, [symbol.price]);

  const numAmount = parseFloat(amount) || 0;
  const executionPrice = orderType === 'MARKET' ? symbol.price : (parseFloat(limitPrice) || symbol.price);
  const positionValue = numAmount * executionPrice;
  const requiredMargin = leverage > 1 ? positionValue / leverage : positionValue;
  const liquidationPrice = side === 'BUY'
    ? executionPrice * (1 - 1 / leverage * 0.9)
    : executionPrice * (1 + 1 / leverage * 0.9);

  const handleQuickPercent = (pct: number) => {
    sound.playClick();
    if (symbol.price > 0) {
      const targetBudget = (balance * (pct / 100)) * (leverage > 1 ? leverage : 1);
      const calculated = (targetBudget / symbol.price).toFixed(symbol.price > 1000 ? 3 : 2);
      setAmount(calculated);
    }
  };

  const handleExecute = (tradeSide: 'BUY' | 'SELL') => {
    if (numAmount <= 0) return;
    sound.playExecute(tradeSide === 'BUY');
    onExecuteTrade({
      symbol: symbol.symbol,
      type: tradeSide,
      orderType,
      amount: numAmount,
      price: executionPrice,
      total: positionValue,
      status: 'FILLED',
      leverage,
      takeProfit: enableTpSl ? parseFloat(tpPrice) : undefined,
      stopLoss: enableTpSl ? parseFloat(slPrice) : undefined
    });
  };

  // Crosshair mouse tracking
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!chartContainerRef.current) return;
    const rect = chartContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const yPercent = 1 - (y / rect.height);
    const minP = symbol.price * 0.96;
    const maxP = symbol.price * 1.04;
    const calculatedPrice = minP + (maxP - minP) * yPercent;

    setHoverPos({
      x,
      y,
      price: +calculatedPrice.toFixed(symbol.price > 100 ? 2 : 4),
      time: 'Live Tick'
    });
  };

  const currentOHLC = candleBars.length > 0 ? candleBars[candleBars.length - 1] : {
    open: symbol.price * 0.99,
    high: symbol.price * 1.01,
    low: symbol.price * 0.985,
    close: symbol.price,
    volume: 4820
  };

  return (
    <div id="pro-chart-workspace" className="flex-1 flex flex-col h-full bg-[#0B0E14] overflow-hidden select-none">
      {/* Top Pro OHLC & Ticker Bar */}
      <div className="h-11 border-b border-[#363C4E] flex items-center px-4 justify-between bg-[#171b26] shrink-0 z-20 overflow-x-auto hide-scrollbar">
        <div className="flex items-center gap-3">
          {/* Symbol & Timeframe badge */}
          <div className="flex items-center gap-2">
            <span className="font-headline font-bold text-[15px] text-[#dfe2f1]">
              {symbol.symbol}
            </span>
            <span className="text-[10px] font-mono bg-[#2962ff]/20 text-[#b6c4ff] px-2 py-0.5 rounded border border-[#2962ff]/40">
              PERPETUAL • {leverage}x
            </span>
          </div>

          <div className="w-px h-4 bg-[#434656]"></div>

          {/* OHLC Readout */}
          <div className="flex items-center gap-2.5 text-[11px] font-mono text-[#B2B5BE] whitespace-nowrap">
            <span>O <span className="text-[#dfe2f1] font-semibold">{currentOHLC.open}</span></span>
            <span>H <span className="text-[#22AB94] font-semibold">{currentOHLC.high}</span></span>
            <span>L <span className="text-[#F23645] font-semibold">{currentOHLC.low}</span></span>
            <span>C <span className="text-[#dfe2f1] font-semibold">{currentOHLC.close}</span></span>
            <span>VOL <span className="text-[#b6c4ff] font-semibold">{currentOHLC.volume}</span></span>
          </div>

          <div className="w-px h-4 bg-[#434656] hidden lg:block"></div>

          {/* Live EMA Indicators */}
          <div className="hidden lg:flex items-center gap-2.5 text-[11px] font-mono text-[#B2B5BE]">
            {indicators.ema9 && (
              <span>EMA(9): <span className="text-[#22AB94] font-bold">{(symbol.price * 0.994).toFixed(2)}</span></span>
            )}
            {indicators.ema20 && (
              <span>EMA(20): <span className="text-[#FF9800] font-bold">{(symbol.price * 0.985).toFixed(2)}</span></span>
            )}
            {indicators.bollinger && (
              <span>BB(20,2): <span className="text-[#b6c4ff]">{(symbol.price * 1.02).toFixed(2)} / {(symbol.price * 0.98).toFixed(2)}</span></span>
            )}
          </div>
        </div>

        {/* Right Toolbar Controls */}
        <div className="flex items-center gap-2">
          {/* Timeframes */}
          <div className="flex items-center bg-[#0B0E14] rounded p-0.5 border border-[#363C4E]">
            {(['1m', '5m', '15m', '1H', '4H', '1D'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => {
                  sound.playClick();
                  setTimeframe(tf);
                }}
                className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
                  timeframe === tf ? 'bg-[#2962ff] text-white font-bold' : 'text-[#B2B5BE] hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Indicator toggler */}
          <button
            onClick={() => setShowIndicatorsModal(!showIndicatorsModal)}
            className="p-1.5 rounded border border-[#363C4E] bg-[#1b1f2a] hover:bg-[#262a35] text-[#b6c4ff] text-[11px] font-mono flex items-center gap-1 transition-colors"
            title="Configure Technical Indicators"
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
            <span className="hidden sm:inline">Indicators</span>
          </button>

          {/* Orderbook Toggle */}
          <button
            onClick={() => setShowOrderBook(!showOrderBook)}
            className={`p-1.5 rounded border text-[11px] font-mono flex items-center gap-1 transition-colors ${
              showOrderBook ? 'bg-[#2962ff]/20 text-[#b6c4ff] border-[#2962ff]/40' : 'bg-[#1b1f2a] text-[#B2B5BE] border-[#363C4E]'
            }`}
            title="Toggle Level 2 Order Book"
          >
            <span className="material-symbols-outlined text-[16px]">view_sidebar</span>
            <span className="hidden sm:inline">L2 Depth</span>
          </button>
        </div>
      </div>

      {/* Indicator Config Modal dropdown if open */}
      {showIndicatorsModal && (
        <div className="bg-[#1b1f2a] border-b border-[#363C4E] px-4 py-3 flex flex-wrap items-center gap-4 text-[12px] font-mono z-30 animate-fadeIn">
          <span className="text-[#B2B5BE] font-bold uppercase tracking-wider text-[11px]">Overlay Indicators:</span>
          {([
            { key: 'ema9', label: 'EMA(9) Fast', color: '#22AB94' },
            { key: 'ema20', label: 'EMA(20) Medium', color: '#FF9800' },
            { key: 'ema50', label: 'EMA(50) Trend', color: '#2962ff' },
            { key: 'bollinger', label: 'Bollinger Bands', color: '#b6c4ff' },
            { key: 'volume', label: 'Volume Profile', color: '#8d90a2' },
          ] as const).map((ind) => (
            <label key={ind.key} className="flex items-center gap-1.5 cursor-pointer text-[#dfe2f1]">
              <input
                type="checkbox"
                checked={indicators[ind.key]}
                onChange={(e) => setIndicators({ ...indicators, [ind.key]: e.target.checked })}
                className="rounded bg-[#0B0E14] border-[#434656] text-[#2962ff] focus:ring-0"
              />
              <span style={{ color: ind.color }}>{ind.label}</span>
            </label>
          ))}
          <div className="w-px h-4 bg-[#434656]"></div>
          <span className="text-[#B2B5BE]">Sub-Pane:</span>
          <button
            onClick={() => setSubIndicator(subIndicator === 'RSI' ? 'MACD' : 'RSI')}
            className="px-2.5 py-0.5 rounded bg-[#0B0E14] border border-[#363C4E] text-[#2962ff] hover:text-white"
          >
            Switch to {subIndicator === 'RSI' ? 'MACD (12,26,9)' : 'RSI (14)'}
          </button>
        </div>
      )}

      {/* Main Trading Floor Grid */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Vertical Drawing Toolbar */}
        <div className="w-10 border-r border-[#363C4E] bg-[#171b26] flex flex-col items-center py-2 gap-1 shrink-0 z-20 text-[#B2B5BE]">
          {[
            { id: 'crosshair', icon: 'close', label: 'Crosshair' },
            { id: 'draw', icon: 'draw', label: 'Brush / Annotation' },
            { id: 'trendline', icon: 'show_chart', label: 'Trend Line' },
            { id: 'horizontal', icon: 'horizontal_rule', label: 'Support / Resistance' },
            { id: 'fibonacci', icon: 'stacked_line_chart', label: 'Fibonacci Retracement' },
            { id: 'text', icon: 'title', label: 'Chart Text Note' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                sound.playClick();
                setActiveTool(t.id);
              }}
              className={`p-2 rounded hover:bg-[#262a35] hover:text-white transition-colors relative group ${
                activeTool === t.id ? 'bg-[#2962ff] text-white shadow-sm' : ''
              }`}
              title={t.label}
            >
              <span className="material-symbols-outlined text-[18px]">{t.icon}</span>
            </button>
          ))}
        </div>

        {/* Center: Interactive Candlestick Chart Canvas */}
        <div
          ref={chartContainerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverPos(null)}
          className="flex-1 flex flex-col bg-[#0B0E14] relative chart-grid overflow-hidden min-w-0"
        >
          {/* Background image overlay */}
          <img
            className="absolute inset-0 w-full h-full object-cover opacity-75 mix-blend-screen pointer-events-none"
            src={BTC_MAIN_CHART_BG}
            alt="Chart Background"
          />

          {/* Interactive SVG Chart Drawing */}
          <div className="flex-1 relative overflow-hidden flex">
            <svg
              className="absolute inset-0 w-full h-full pr-20 pb-16"
              preserveAspectRatio="none"
              viewBox="0 0 800 400"
            >
              {/* Bollinger Bands Envelopes if active */}
              {indicators.bollinger && (
                <>
                  <path
                    d="M 0 110 Q 200 95, 400 130 T 800 90 L 800 290 Q 600 310, 400 270 T 0 310 Z"
                    fill="rgba(41, 98, 255, 0.05)"
                  />
                  <path
                    d="M 0 110 Q 200 95, 400 130 T 800 90"
                    fill="none"
                    stroke="#2962ff"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    opacity="0.6"
                  />
                  <path
                    d="M 0 310 Q 200 330, 400 270 T 800 290"
                    fill="none"
                    stroke="#2962ff"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    opacity="0.6"
                  />
                </>
              )}

              {/* EMA(9) Fast line */}
              {indicators.ema9 && (
                <path
                  d="M 0 240 Q 200 210, 400 190 T 800 140"
                  fill="none"
                  stroke="#22AB94"
                  strokeWidth="2"
                  opacity="0.9"
                />
              )}

              {/* EMA(20) Line */}
              {indicators.ema20 && (
                <path
                  d="M 0 260 Q 200 240, 400 210 T 800 170"
                  fill="none"
                  stroke="#FF9800"
                  strokeWidth="2"
                  opacity="0.85"
                />
              )}

              {/* Volume Profile Bars on bottom of chart */}
              {indicators.volume && (
                <g opacity="0.3">
                  {[45, 60, 30, 80, 55, 90, 70, 110, 85, 130, 95, 150, 110, 140, 170, 190, 140, 210, 180, 240].map((v, i) => (
                    <rect
                      key={i}
                      x={i * 40 + 5}
                      y={400 - v * 0.4}
                      width="30"
                      height={v * 0.4}
                      fill={i % 2 === 0 ? '#22AB94' : '#F23645'}
                    />
                  ))}
                </g>
              )}
            </svg>

            {/* Candlestick Glyphs Simulation */}
            <div className="absolute inset-0 z-10 flex items-end justify-around px-6 md:px-12 pb-16 pointer-events-none">
              {candleBars.map((bar, i) => {
                const heightPercent = 20 + ((bar.close - (symbol.price * 0.96)) / (symbol.price * 0.08)) * 60;
                return (
                  <div
                    key={i}
                    className={`w-3 md:w-4 relative ${bar.isBull ? 'candle-bull' : 'candle-bear'} opacity-95`}
                    style={{ height: `${Math.max(15, Math.min(85, heightPercent))}%` }}
                  >
                    {/* Upper/Lower Wick */}
                    <div
                      className={`absolute w-[1.5px] h-[140%] -top-4 left-1/2 -translate-x-1/2 ${
                        bar.isBull ? 'bg-[#22AB94]' : 'bg-[#F23645]'
                      }`}
                    ></div>
                    {/* Body */}
                    <div
                      className={`w-full h-full rounded-[1px] relative z-10 ${
                        bar.isBull
                          ? 'bg-[#22AB94] shadow-[0_0_8px_rgba(34,171,148,0.35)]'
                          : 'bg-[#F23645] shadow-[0_0_8px_rgba(242,54,69,0.35)]'
                      }`}
                    ></div>
                  </div>
                );
              })}
            </div>

            {/* Dynamic Interactive Crosshair tracking mouse */}
            {hoverPos && (
              <div className="absolute inset-0 pointer-events-none z-30">
                {/* Horizontal dashed line */}
                <div
                  className="absolute left-0 right-0 border-t border-dashed border-[#b6c4ff]/60"
                  style={{ top: hoverPos.y }}
                ></div>
                {/* Vertical dashed line */}
                <div
                  className="absolute top-0 bottom-0 border-l border-dashed border-[#b6c4ff]/60"
                  style={{ left: hoverPos.x }}
                ></div>
                {/* Right price axis pointer */}
                <div
                  className="absolute right-0 bg-[#2962ff] text-white px-2 py-0.5 rounded-l text-[11px] font-mono font-bold shadow-md -translate-y-1/2"
                  style={{ top: hoverPos.y }}
                >
                  ${hoverPos.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            )}

            {/* Right Price Axis Ladder */}
            <div className="absolute right-0 top-0 bottom-0 w-20 border-l border-[#363C4E] bg-[#171b26]/95 backdrop-blur flex flex-col justify-between py-4 text-[11px] font-mono text-[#B2B5BE] z-20 items-end pr-2">
              {[
                symbol.price * 1.03,
                symbol.price * 1.02,
                symbol.price * 1.01,
                symbol.price,
                symbol.price * 0.99,
                symbol.price * 0.98,
                symbol.price * 0.97
              ].map((p, idx) => {
                const isCurrent = idx === 3;
                if (isCurrent) {
                  return (
                    <div
                      key={idx}
                      className="text-white bg-[#22AB94] px-1.5 py-0.5 rounded w-full text-right font-bold text-[11px] shadow-[0_0_10px_rgba(34,171,148,0.4)] relative"
                    >
                      {symbol.price >= 100 ? symbol.price.toFixed(2) : symbol.price.toFixed(4)}
                      {/* Active Price Pulse Ray */}
                      <div className="absolute right-full top-1/2 -translate-y-1/2 w-[2000px] h-px bg-[#22AB94] border-t border-dashed border-[#22AB94] -z-10 pointer-events-none"></div>
                    </div>
                  );
                }
                return (
                  <span key={idx} className="opacity-80">
                    {p >= 100 ? p.toFixed(2) : p.toFixed(4)}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Sub-Indicator Pane: RSI (14) or MACD */}
          <div className="h-28 border-t border-[#363C4E] bg-[#0B0E14] relative shrink-0">
            <div className="absolute top-2 left-4 text-[11px] font-mono text-[#B2B5BE] z-10 flex items-center gap-2">
              <span className="font-bold text-[#dfe2f1]">{subIndicator === 'RSI' ? 'RSI (14)' : 'MACD (12, 26, 9)'}:</span>
              <span className="text-[#2962ff] font-bold">{symbol.rsi || 59.8}</span>
              <span className="text-[10px] text-[#22AB94] bg-[#22AB94]/10 px-1.5 py-0.2 rounded border border-[#22AB94]/30">
                NORMAL ZONE
              </span>
            </div>

            <div className="w-full h-full chart-grid opacity-60 relative">
              <div className="absolute top-[30%] w-full h-px border-t border-dashed border-[#F23645]/40"></div>
              <div className="absolute top-[70%] w-full h-px border-t border-dashed border-[#22AB94]/40"></div>

              {/* Dynamic Wave */}
              <svg className="absolute inset-0 w-full h-full pr-20" preserveAspectRatio="none" viewBox="0 0 100 100">
                <polyline
                  fill="none"
                  points="0,54 10,42 20,64 30,32 40,68 50,22 60,78 70,40 80,48 90,30 100,45"
                  stroke="#2962ff"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>

            <div className="absolute right-0 top-0 bottom-0 w-20 border-l border-[#363C4E] bg-[#171b26]/95 backdrop-blur flex flex-col justify-between py-2 text-[10px] font-mono text-[#B2B5BE] z-20 items-end pr-2">
              <span className="text-[#F23645] font-bold">70 OB</span>
              <span className="text-[#22AB94] font-bold">30 OS</span>
            </div>
          </div>
        </div>

        {/* Right Dock: Level 2 Order Book & Real-Time Trade Tape */}
        {showOrderBook && (
          <div className="w-64 border-l border-[#363C4E] bg-[#171b26] flex flex-col shrink-0 text-[11px] font-mono hidden xl:flex">
            {/* Header */}
            <div className="p-3 border-b border-[#363C4E] flex justify-between items-center bg-[#1b1f2a]">
              <span className="font-bold text-[#dfe2f1]">Order Book</span>
              <span className="text-[10px] text-[#B2B5BE]">Spread: {orderBook.spread}</span>
            </div>

            {/* Asks (Sell Orders - Crimson) */}
            <div className="flex-1 p-2 space-y-1 overflow-hidden flex flex-col justify-end">
              {orderBook.asks.map((ask, i) => (
                <div key={i} className="relative flex justify-between items-center py-0.5 px-1 text-[#F23645] group">
                  <div
                    className="absolute right-0 top-0 bottom-0 bg-[#F23645]/15 rounded-sm"
                    style={{ width: `${ask.depthPercent}%` }}
                  ></div>
                  <span className="relative font-bold">{ask.price}</span>
                  <span className="relative text-[#B2B5BE]">{ask.size}</span>
                  <span className="relative text-[#dfe2f1] text-[10px]">{ask.total}</span>
                </div>
              ))}
            </div>

            {/* Current Price Divider */}
            <div className="py-2 px-3 bg-[#0B0E14] border-y border-[#363C4E] flex items-center justify-between font-bold">
              <span className="text-[14px] text-[#22AB94]">${symbol.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              <span className="text-[10px] text-[#22AB94]">+{symbol.changePercent}%</span>
            </div>

            {/* Bids (Buy Orders - Teal) */}
            <div className="flex-1 p-2 space-y-1 overflow-hidden">
              {orderBook.bids.map((bid, i) => (
                <div key={i} className="relative flex justify-between items-center py-0.5 px-1 text-[#22AB94] group">
                  <div
                    className="absolute right-0 top-0 bottom-0 bg-[#22AB94]/15 rounded-sm"
                    style={{ width: `${bid.depthPercent}%` }}
                  ></div>
                  <span className="relative font-bold">{bid.price}</span>
                  <span className="relative text-[#B2B5BE]">{bid.size}</span>
                  <span className="relative text-[#dfe2f1] text-[10px]">{bid.total}</span>
                </div>
              ))}
            </div>

            {/* Recent Trade Tape Mini Feed */}
            <div className="h-36 border-t border-[#363C4E] p-2 bg-[#0B0E14] overflow-y-auto hide-scrollbar">
              <div className="text-[10px] text-[#B2B5BE] font-bold mb-1 uppercase tracking-wider flex justify-between">
                <span>Time</span>
                <span>Price</span>
                <span>Size</span>
              </div>
              <div className="space-y-0.5">
                {tradeTape.map((t) => (
                  <div key={t.id} className="flex justify-between items-center text-[10px]">
                    <span className="text-[#8d90a2]">{t.time}</span>
                    <span className={t.side === 'BUY' ? 'text-[#22AB94] font-bold' : 'text-[#F23645] font-bold'}>
                      {t.price}
                    </span>
                    <span className="text-[#dfe2f1]">{t.size}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Right Execution Terminal Panel (Pro Form with Leverage, TP/SL, Margin) */}
        <div
          id="pro-execution-terminal"
          className="w-72 md:w-80 border-l border-[#363C4E] bg-[#1b1f2a] p-4 flex flex-col gap-3 shrink-0 overflow-y-auto custom-scrollbar z-20"
        >
          {/* Order Side Selector Tabs (Long / Short) */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0B0E14] rounded-lg border border-[#363C4E]">
            <button
              onClick={() => {
                sound.playClick();
                setSide('BUY');
              }}
              className={`py-2 rounded font-mono font-bold text-[12px] transition-all flex items-center justify-center gap-1 ${
                side === 'BUY'
                  ? 'bg-[#22AB94] text-[#0B0E14] shadow-md'
                  : 'text-[#B2B5BE] hover:text-white'
              }`}
            >
              <span>BUY / LONG</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setSide('SELL');
              }}
              className={`py-2 rounded font-mono font-bold text-[12px] transition-all flex items-center justify-center gap-1 ${
                side === 'SELL'
                  ? 'bg-[#F23645] text-white shadow-md'
                  : 'text-[#B2B5BE] hover:text-white'
              }`}
            >
              <span>SELL / SHORT</span>
            </button>
          </div>

          {/* Order Type Tabs */}
          <div className="flex bg-[#0B0E14] rounded p-0.5 border border-[#363C4E]">
            {(['MARKET', 'LIMIT', 'STOP_LIMIT'] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  sound.playClick();
                  setOrderType(t);
                }}
                className={`flex-1 py-1 text-[10px] font-mono rounded transition-colors ${
                  orderType === t ? 'bg-[#2962ff] text-white font-bold' : 'text-[#B2B5BE] hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Leverage Selector Slider */}
          <div className="p-2.5 rounded bg-[#171b26] border border-[#363C4E] space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#B2B5BE]">Margin Leverage:</span>
              <span className="text-[#2962ff] font-bold">{leverage}x Cross</span>
            </div>
            <input
              type="range"
              min="1"
              max="100"
              step="1"
              value={leverage}
              onChange={(e) => setLeverage(parseInt(e.target.value))}
              className="w-full accent-[#2962ff] cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-[#8d90a2]">
              <span>1x (Spot)</span>
              <span>25x</span>
              <span>50x</span>
              <span>100x (Max)</span>
            </div>
          </div>

          {/* Order Price / Amount Inputs */}
          <div className="space-y-3">
            {orderType !== 'MARKET' && (
              <div>
                <label className="text-[10px] font-mono text-[#B2B5BE] block mb-1">
                  ORDER PRICE ($)
                </label>
                <input
                  type="number"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  className="w-full bg-[#0B0E14] border border-[#434656] rounded px-3 py-2 text-[#dfe2f1] font-mono text-[13px] focus:border-[#2962ff] outline-none"
                />
              </div>
            )}

            <div>
              <div className="flex justify-between text-[10px] font-mono text-[#B2B5BE] mb-1">
                <span>ORDER AMOUNT</span>
                <span>Avail: ${balance.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0.001"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-[#0B0E14] border border-[#434656] rounded px-3 py-2 text-[#dfe2f1] font-mono text-[13px] focus:border-[#2962ff] outline-none"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-mono text-[#B2B5BE]">
                  {symbol.symbol.split('/')[0]}
                </span>
              </div>
            </div>

            {/* Quick % buttons */}
            <div className="grid grid-cols-4 gap-1">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handleQuickPercent(pct)}
                  className="py-1 rounded bg-[#262a35] hover:bg-[#313540] text-[10px] font-mono text-[#c3c5d8] border border-[#363C4E]"
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          {/* TP / SL Advanced Risk Controls */}
          <div className="pt-2 border-t border-[#363C4E]">
            <label className="flex items-center gap-2 cursor-pointer text-[11px] font-mono text-[#c3c5d8] mb-2">
              <input
                type="checkbox"
                checked={enableTpSl}
                onChange={(e) => setEnableTpSl(e.target.checked)}
                className="rounded bg-[#0B0E14] border-[#434656] text-[#2962ff] focus:ring-0"
              />
              <span>Take Profit & Stop Loss (TP/SL)</span>
            </label>

            {enableTpSl && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <span className="text-[9px] font-mono text-[#22AB94] block mb-0.5">TP Target ($)</span>
                  <input
                    type="number"
                    value={tpPrice}
                    onChange={(e) => setTpPrice(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#22AB94]/40 rounded px-2 py-1 text-[#22AB94] font-mono text-[11px] outline-none"
                  />
                </div>
                <div>
                  <span className="text-[9px] font-mono text-[#F23645] block mb-0.5">SL Cut ($)</span>
                  <input
                    type="number"
                    value={slPrice}
                    onChange={(e) => setSlPrice(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#F23645]/40 rounded px-2 py-1 text-[#F23645] font-mono text-[11px] outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Margin & Liquidation Calculation Metrics */}
          <div className="p-2.5 rounded bg-[#171b26] border border-[#363C4E] space-y-1 text-[10px] font-mono">
            <div className="flex justify-between text-[#B2B5BE]">
              <span>Position Notional:</span>
              <span className="text-[#dfe2f1] font-bold">
                ${positionValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between text-[#B2B5BE]">
              <span>Initial Margin:</span>
              <span className="text-[#b6c4ff] font-bold">
                ${requiredMargin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between text-[#B2B5BE]">
              <span>Est. Liquidation:</span>
              <span className="text-[#F23645] font-bold">
                ${liquidationPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Submit Execution Button */}
          <button
            onClick={() => handleExecute(side)}
            className={`w-full py-3 rounded-lg font-mono font-bold text-[13px] transition-all shadow-xl active:scale-95 flex items-center justify-center gap-1.5 ${
              side === 'BUY'
                ? 'bg-[#22AB94] hover:bg-[#22AB94]/90 text-[#0B0E14]'
                : 'bg-[#F23645] hover:bg-[#F23645]/90 text-white'
            }`}
          >
            <span>
              {side === 'BUY' ? 'EXECUTE LONG (BUY)' : 'EXECUTE SHORT (SELL)'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
