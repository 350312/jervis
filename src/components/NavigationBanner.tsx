import React, { useEffect, useState } from 'react';
import { ExternalLink, X, ArrowUpRight, Compass, ShieldCheck } from 'lucide-react';

interface NavigationBannerProps {
  url: string | null;
  title: string;
  onClose: () => void;
}

export const NavigationBanner: React.FC<NavigationBannerProps> = ({
  url,
  title,
  onClose,
}) => {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (!url) return;
    setCountdown(3);

    // Try opening immediately
    try {
      const win = window.open(url, '_blank', 'noopener,noreferrer');
      if (win) {
        win.focus();
      }
    } catch (e) {
      console.warn('Direct popup prevented by browser', e);
    }

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [url]);

  if (!url) return null;

  const handleManualOpen = () => {
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  const handleRedirectCurrent = () => {
    window.location.href = url;
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-[calc(100vw-3rem)] bg-slate-900 border-2 border-cyan-400 rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.4)] p-4 backdrop-blur-xl animate-fade-in flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-cyan-300 font-hud text-xs font-semibold uppercase tracking-wider">
          <Compass className="w-4 h-4 animate-spin-slow text-cyan-400" />
          <span>Navigation Protocol Active</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Target Info */}
      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
        <div className="text-sm font-semibold text-slate-100 flex items-center justify-between">
          <span>Target: {title}</span>
          <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-cyan-300">
            {countdown > 0 ? `Auto-opening in ${countdown}s` : 'Ready'}
          </span>
        </div>
        <div className="text-xs text-slate-400 truncate mt-1 font-mono-code">
          {url}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleManualOpen}
          className="flex-1 py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs uppercase font-hud tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer"
        >
          <span>Launch In New Tab</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>

        <button
          onClick={handleRedirectCurrent}
          className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
          title="Redirect this tab if popups are completely blocked"
        >
          <span>Redirect Tab</span>
        </button>
      </div>

      <div className="text-[10px] text-slate-500 flex items-center gap-1">
        <ShieldCheck className="w-3 h-3 text-cyan-400" />
        <span>Browsers block background popups. Clicking the button above guarantees access.</span>
      </div>
    </div>
  );
};
