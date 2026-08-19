import React, { useState } from 'react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (email: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      onSuccess(email);
      onClose();
      setSubmitted(false);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1b1f2a] border border-[#363C4E] rounded-xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-[#363C4E] flex justify-between items-center bg-[#171b26]">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded bg-[#2962ff] flex items-center justify-center text-white font-headline font-black text-[16px]">
              Q
            </span>
            <div>
              <h2 className="text-[17px] font-headline font-bold text-[#dfe2f1]">
                Quant Velocity Terminal
              </h2>
              <span className="text-[11px] font-mono text-[#B2B5BE]">
                Sync Portfolio & Cloud Watchlist
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-[#B2B5BE] hover:text-white p-1">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-[13px] text-[#B2B5BE] leading-relaxed">
            Create or sign in to your institutional paper trading workspace. Gain access to real-time Level 2 depth, high-frequency chart indicators, and collaborative ideas.
          </p>

          <div>
            <label className="text-[11px] font-mono text-[#B2B5BE] block mb-1">
              TRADER EMAIL ADDRESS
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="trader@quantvelocity.com"
              className="w-full bg-[#0B0E14] border border-[#434656] rounded px-3 py-2.5 text-[#dfe2f1] font-mono text-[13px] focus:border-[#2962ff] outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitted}
              className="w-full py-2.5 bg-[#2962ff] hover:bg-[#004ee8] disabled:opacity-50 text-white font-mono font-bold text-[13px] rounded transition-all shadow-md active:scale-95"
            >
              {submitted ? 'Syncing Terminal Profile...' : 'Get Started with $100k Simulator'}
            </button>
          </div>

          <div className="pt-2 text-center text-[11px] font-mono text-[#B2B5BE]">
            No real funds required • Instant access to paper trading sandbox
          </div>
        </form>
      </div>
    </div>
  );
};
