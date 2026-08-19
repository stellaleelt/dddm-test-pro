import React from 'react';
import { TradeOrder } from '../types';

interface TradeToastProps {
  order: TradeOrder | null;
  onClose: () => void;
}

export const TradeToast: React.FC<TradeToastProps> = ({ order, onClose }) => {
  if (!order) return null;

  const isBuy = order.type === 'BUY';

  return (
    <div className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-50 animate-slideUp">
      <div className="bg-[#1b1f2a] border border-[#363C4E] rounded-lg p-4 shadow-2xl flex items-start gap-3 min-w-[280px] max-w-sm backdrop-blur-md">
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-white shrink-0 ${
            isBuy ? 'bg-[#22AB94]' : 'bg-[#F23645]'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {isBuy ? 'trending_up' : 'trending_down'}
          </span>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-mono font-bold text-[#dfe2f1]">
              Order Executed!
            </span>
            <button onClick={onClose} className="text-[#B2B5BE] hover:text-white p-0.5">
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
          <p className="text-[12px] text-[#B2B5BE] mt-0.5 font-mono">
            {order.type} {order.amount} {order.symbol} @ $
            {order.price >= 100 ? order.price.toLocaleString('en-US', { minimumFractionDigits: 2 }) : order.price.toFixed(4)}
          </p>
          <span className="text-[11px] font-mono text-[#22AB94] font-semibold block mt-1">
            Status: FILLED • Total: ${order.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>
    </div>
  );
};
