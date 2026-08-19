import React, { useState } from 'react';
import { TradeOrder, Position } from '../types';
import { sound } from '../utils/audio';

interface ProfileViewProps {
  balance: number;
  orders: TradeOrder[];
  onResetBalance: () => void;
  onClosePosition: (id: string) => void;
  openAuthModal: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  balance,
  orders,
  onResetBalance,
  onClosePosition,
  openAuthModal
}) => {
  const [activeTab, setActiveTab] = useState<'positions' | 'history' | 'analytics'>('positions');

  // Simulated open positions
  const [positions, setPositions] = useState<Position[]>([
    {
      id: 'pos-1',
      symbol: 'BTC/USD',
      type: 'LONG',
      size: 0.5,
      entryPrice: 63200.00,
      markPrice: 64250.00,
      leverage: 10,
      margin: 3160.00,
      liquidationPrice: 57400.00,
      unrealizedPnl: 525.00,
      unrealizedPnlPercent: 16.61,
      takeProfit: 66000.00,
      stopLoss: 61500.00
    },
    {
      id: 'pos-2',
      symbol: 'NVDA',
      type: 'LONG',
      size: 20,
      entryPrice: 880.00,
      markPrice: 894.52,
      leverage: 5,
      margin: 3520.00,
      liquidationPrice: 710.00,
      unrealizedPnl: 290.40,
      unrealizedPnlPercent: 8.25,
      takeProfit: 950.00,
      stopLoss: 840.00
    }
  ]);

  const totalUnrealizedPnl = positions.reduce((acc, p) => acc + p.unrealizedPnl, 0);
  const totalMarginUsed = positions.reduce((acc, p) => acc + p.margin, 0);
  const equity = balance + totalMarginUsed + totalUnrealizedPnl;

  const handleClosePos = (id: string) => {
    sound.playExecute(false);
    setPositions(positions.filter((p) => p.id !== id));
  };

  return (
    <div id="pro-profile-view" className="flex-1 flex flex-col h-full bg-[#0B0E14] overflow-hidden select-none">
      {/* Account Overview Header */}
      <div className="border-b border-[#363C4E] bg-[#171b26] p-4 md:p-6 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#2962ff] to-[#22AB94] p-0.5 shadow-lg">
              <div className="w-full h-full bg-[#171b26] rounded-full flex items-center justify-center font-headline font-black text-[22px] text-[#dfe2f1]">
                GT
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-headline font-bold text-[#dfe2f1]">
                  Institutional Sandbox Trader
                </h1>
                <span className="bg-[#22AB94]/20 text-[#22AB94] border border-[#22AB94]/40 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                  LEVEL 2 SIMULATOR
                </span>
              </div>
              <span className="text-[12px] font-mono text-[#B2B5BE]">
                UID: QV-8942109 • Latency: 4.2ms • Paper Balance Mode
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sound.playClick();
                onResetBalance();
              }}
              className="px-3 py-1.5 bg-[#0B0E14] hover:bg-[#262a35] text-[#dfe2f1] text-[12px] font-mono border border-[#363C4E] rounded transition-colors flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span>
              <span>Reset $100k Capital</span>
            </button>
            <button
              onClick={openAuthModal}
              className="px-4 py-1.5 bg-[#2962ff] hover:bg-[#004ee8] text-white text-[12px] font-mono font-bold rounded transition-all shadow-md active:scale-95"
            >
              Sync Cloud Account
            </button>
          </div>
        </div>

        {/* Financial KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mt-6 max-w-7xl mx-auto">
          <div className="p-3.5 bg-[#0B0E14] border border-[#363C4E] rounded-xl">
            <span className="text-[11px] font-mono text-[#B2B5BE] block mb-1">TOTAL PORTFOLIO EQUITY</span>
            <div className="text-[22px] font-headline font-bold text-[#dfe2f1]">
              ${equity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] font-mono text-[#22AB94] font-semibold mt-0.5 block">
              +${(equity - 100000).toLocaleString('en-US', { minimumFractionDigits: 2 })} (+{(((equity - 100000) / 100000) * 100).toFixed(2)}%)
            </span>
          </div>

          <div className="p-3.5 bg-[#0B0E14] border border-[#363C4E] rounded-xl">
            <span className="text-[11px] font-mono text-[#B2B5BE] block mb-1">UNREALIZED PnL</span>
            <div className="text-[22px] font-headline font-bold text-[#22AB94]">
              +${totalUnrealizedPnl.toFixed(2)}
            </div>
            <span className="text-[11px] font-mono text-[#B2B5BE] mt-0.5 block">
              {positions.length} Active Long Positions
            </span>
          </div>

          <div className="p-3.5 bg-[#0B0E14] border border-[#363C4E] rounded-xl">
            <span className="text-[11px] font-mono text-[#B2B5BE] block mb-1">AVAILABLE BALANCE</span>
            <div className="text-[22px] font-headline font-bold text-[#dfe2f1]">
              ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] font-mono text-[#b6c4ff] mt-0.5 block">
              Margin Utilized: ${totalMarginUsed.toFixed(2)}
            </span>
          </div>

          <div className="p-3.5 bg-[#0B0E14] border border-[#363C4E] rounded-xl">
            <span className="text-[11px] font-mono text-[#B2B5BE] block mb-1">WIN RATE / SHARPE</span>
            <div className="text-[22px] font-headline font-bold text-[#b6c4ff]">
              68.4% <span className="text-[14px] text-[#B2B5BE]">/ 2.42</span>
            </div>
            <span className="text-[11px] font-mono text-[#22AB94] mt-0.5 block">
              Profit Factor: 2.18
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-[#363C4E] bg-[#171b26] px-4 md:px-6 flex gap-6 shrink-0 text-[13px] font-mono">
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('positions');
          }}
          className={`py-3 border-b-2 font-semibold transition-colors ${
            activeTab === 'positions'
              ? 'text-[#dfe2f1] border-[#2962ff]'
              : 'text-[#B2B5BE] border-transparent hover:text-white'
          }`}
        >
          Open Positions ({positions.length})
        </button>
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('history');
          }}
          className={`py-3 border-b-2 font-semibold transition-colors ${
            activeTab === 'history'
              ? 'text-[#dfe2f1] border-[#2962ff]'
              : 'text-[#B2B5BE] border-transparent hover:text-white'
          }`}
        >
          Order History ({orders.length})
        </button>
      </div>

      {/* Positions / History Table */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'positions' && (
            <div className="bg-[#171b26] border border-[#363C4E] rounded-xl overflow-hidden shadow-lg">
              {positions.length === 0 ? (
                <div className="p-12 text-center text-[#B2B5BE] font-mono text-[13px]">
                  No open margin or spot positions. Head over to Charts to execute an order.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-[12px]">
                    <thead className="bg-[#0B0E14] text-[#B2B5BE] border-b border-[#363C4E]">
                      <tr>
                        <th className="p-3.5">Contract / Side</th>
                        <th className="p-3.5">Size</th>
                        <th className="p-3.5">Entry Price</th>
                        <th className="p-3.5">Mark Price</th>
                        <th className="p-3.5">Liq. Price</th>
                        <th className="p-3.5">Margin</th>
                        <th className="p-3.5">Unrealized PnL</th>
                        <th className="p-3.5">TP / SL</th>
                        <th className="p-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#363C4E]/60 text-[#dfe2f1]">
                      {positions.map((pos) => (
                        <tr key={pos.id} className="hover:bg-[#262a35] transition-colors">
                          <td className="p-3.5">
                            <div className="flex items-center gap-2">
                              <span className="font-bold">{pos.symbol}</span>
                              <span className="px-1.5 py-0.2 rounded bg-[#22AB94]/20 text-[#22AB94] text-[10px] font-bold">
                                {pos.type} {pos.leverage}x
                              </span>
                            </div>
                          </td>
                          <td className="p-3.5">{pos.size}</td>
                          <td className="p-3.5">${pos.entryPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                          <td className="p-3.5 font-bold">${pos.markPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                          <td className="p-3.5 text-[#F23645]">${pos.liquidationPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                          <td className="p-3.5">${pos.margin.toFixed(2)}</td>
                          <td className="p-3.5 font-bold text-[#22AB94]">
                            +${pos.unrealizedPnl.toFixed(2)} (+{pos.unrealizedPnlPercent.toFixed(2)}%)
                          </td>
                          <td className="p-3.5 text-[11px] text-[#B2B5BE]">
                            TP: {pos.takeProfit || '--'} / SL: {pos.stopLoss || '--'}
                          </td>
                          <td className="p-3.5 text-right">
                            <button
                              onClick={() => handleClosePos(pos.id)}
                              className="px-3 py-1 bg-[#F23645]/20 hover:bg-[#F23645] text-[#F23645] hover:text-white border border-[#F23645]/40 rounded transition-colors text-[11px] font-bold"
                            >
                              Market Close
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="bg-[#171b26] border border-[#363C4E] rounded-xl overflow-hidden shadow-lg">
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-[12px]">
                  <thead className="bg-[#0B0E14] text-[#B2B5BE] border-b border-[#363C4E]">
                    <tr>
                      <th className="p-3.5">Time</th>
                      <th className="p-3.5">Symbol</th>
                      <th className="p-3.5">Side</th>
                      <th className="p-3.5">Type</th>
                      <th className="p-3.5">Filled Price</th>
                      <th className="p-3.5">Amount</th>
                      <th className="p-3.5">Total Value</th>
                      <th className="p-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#363C4E]/60 text-[#dfe2f1]">
                    {orders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#262a35] transition-colors">
                        <td className="p-3.5 text-[#8d90a2]">{ord.timestamp}</td>
                        <td className="p-3.5 font-bold">{ord.symbol}</td>
                        <td className="p-3.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              ord.type === 'BUY'
                                ? 'bg-[#22AB94]/20 text-[#22AB94]'
                                : 'bg-[#F23645]/20 text-[#F23645]'
                            }`}
                          >
                            {ord.type}
                          </span>
                        </td>
                        <td className="p-3.5">{ord.orderType}</td>
                        <td className="p-3.5">${ord.price >= 100 ? ord.price.toLocaleString('en-US', { minimumFractionDigits: 2 }) : ord.price.toFixed(4)}</td>
                        <td className="p-3.5">{ord.amount}</td>
                        <td className="p-3.5 font-bold">${ord.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="p-3.5">
                          <span className="text-[#22AB94] font-semibold text-[11px]">
                            ● {ord.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
