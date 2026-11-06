import React, { useState } from 'react';
import { Mic, AlertTriangle, ExternalLink, RefreshCw, X, ShieldAlert, CheckCircle2, ChevronRight } from 'lucide-react';

interface MicrophonePermissionGuideProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestAccess: () => Promise<boolean>;
  onRetryListen: () => void;
}

export const MicrophonePermissionGuide: React.FC<MicrophonePermissionGuideProps> = ({
  isOpen,
  onClose,
  onRequestAccess,
  onRetryListen,
}) => {
  const [activeTab, setActiveTab] = useState<'chrome' | 'edge' | 'safari' | 'mobile'>('chrome');
  const [isRequesting, setIsRequesting] = useState(false);
  const [requestStatus, setRequestStatus] = useState<'idle' | 'success' | 'failed'>('idle');

  if (!isOpen) return null;

  const handleRequestClick = async () => {
    setIsRequesting(true);
    setRequestStatus('idle');
    const granted = await onRequestAccess();
    setIsRequesting(false);
    if (granted) {
      setRequestStatus('success');
      setTimeout(() => {
        onClose();
        onRetryListen();
      }, 800);
    } else {
      setRequestStatus('failed');
    }
  };

  const openInDedicatedTab = () => {
    window.open(window.location.href, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-rose-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950/90 border-b border-rose-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-950/90 border border-rose-500/50 flex items-center justify-center text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.3)]">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-hud text-base font-bold text-rose-200 tracking-wider uppercase">
                How to Enable Microphone Access
              </h3>
              <p className="text-xs text-slate-400">
                Grant permission so Jervis can hear and process your voice
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Controls Bar */}
        <div className="p-4 bg-rose-950/20 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleRequestClick}
              disabled={isRequesting}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium text-xs flex items-center gap-2 transition-all shadow-md"
            >
              {isRequesting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : requestStatus === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
              <span>
                {isRequesting
                  ? 'Requesting...'
                  : requestStatus === 'success'
                  ? 'Access Granted!'
                  : '1. Prompt Permission Dialog'}
              </span>
            </button>

            <button
              onClick={openInDedicatedTab}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs flex items-center gap-1.5 transition-colors"
              title="Open the app directly in its own tab outside this iframe"
            >
              <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
              <span>Open in Full Tab</span>
            </button>
          </div>

          <span className="text-[11px] font-mono-code text-slate-400">
            {requestStatus === 'failed' && (
              <span className="text-rose-400">Still blocked in browser settings</span>
            )}
          </span>
        </div>

        {/* Browser Selector Tabs */}
        <div className="px-6 pt-4 bg-slate-900 border-b border-slate-800 flex items-center gap-2 text-xs">
          <button
            onClick={() => setActiveTab('chrome')}
            className={`pb-2 px-2 border-b-2 font-medium transition-colors ${
              activeTab === 'chrome'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Google Chrome
          </button>
          <button
            onClick={() => setActiveTab('edge')}
            className={`pb-2 px-2 border-b-2 font-medium transition-colors ${
              activeTab === 'edge'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Microsoft Edge
          </button>
          <button
            onClick={() => setActiveTab('safari')}
            className={`pb-2 px-2 border-b-2 font-medium transition-colors ${
              activeTab === 'safari'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Safari (Mac)
          </button>
          <button
            onClick={() => setActiveTab('mobile')}
            className={`pb-2 px-2 border-b-2 font-medium transition-colors ${
              activeTab === 'mobile'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Mobile (Android/iOS)
          </button>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="p-6 overflow-y-auto max-h-[50vh] space-y-4 text-xs text-slate-300">
          {activeTab === 'chrome' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex gap-3">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                  1
                </span>
                <div>
                  <strong className="text-slate-100">Click the Address Bar Tune / Lock Icon</strong>
                  <p className="text-slate-400 mt-0.5">
                    Look at the very top of your browser in the address bar (where the URL begins). Click the <strong>tune/sliders icon</strong> <span className="font-mono-code text-cyan-400 font-bold">⚙️/🔒</span> or the <strong>camera/mic icon with a red X</strong>.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex gap-3">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                  2
                </span>
                <div>
                  <strong className="text-slate-100">Toggle Microphone to "Allow"</strong>
                  <p className="text-slate-400 mt-0.5">
                    In the popup menu that opens, locate <strong>Microphone</strong> and change it from <em>Block</em> to <strong>Allow</strong> (or toggle the switch to the ON position).
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex gap-3">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                  3
                </span>
                <div>
                  <strong className="text-slate-100">Reload or Click "Prompt Permission Dialog"</strong>
                  <p className="text-slate-400 mt-0.5">
                    Reload the page (press <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700">F5</kbd> or <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700">Ctrl+R</kbd> / <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700">Cmd+R</kbd>) or click the green <strong>Prompt Permission Dialog</strong> button above.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'edge' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex gap-3">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                  1
                </span>
                <div>
                  <strong className="text-slate-100">Click the Lock or Mic Icon</strong>
                  <p className="text-slate-400 mt-0.5">
                    Click the <strong>Lock icon</strong> or <strong>camera icon with an X</strong> at the left of the URL bar.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex gap-3">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                  2
                </span>
                <div>
                  <strong className="text-slate-100">Set Permissions</strong>
                  <p className="text-slate-400 mt-0.5">
                    Click <strong>"Permissions for this site"</strong> or set <strong>Microphone</strong> directly to <strong>Allow</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'safari' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex gap-3">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                  1
                </span>
                <div>
                  <strong className="text-slate-100">Safari Settings</strong>
                  <p className="text-slate-400 mt-0.5">
                    Open Safari menu &gt; <strong>Settings...</strong> (or <strong>Preferences...</strong>) &gt; <strong>Websites</strong> tab.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex gap-3">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                  2
                </span>
                <div>
                  <strong className="text-slate-100">Enable Microphone</strong>
                  <p className="text-slate-400 mt-0.5">
                    Select <strong>Microphone</strong> on the left, find this website's address on the right, and change the dropdown to <strong>Allow</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mobile' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex gap-3">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                  1
                </span>
                <div>
                  <strong className="text-slate-100">Chrome on Android</strong>
                  <p className="text-slate-400 mt-0.5">
                    Tap the <strong>Lock/Tune</strong> icon next to the URL &gt; <strong>Permissions</strong> &gt; Toggle <strong>Microphone</strong> ON.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex gap-3">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                  2
                </span>
                <div>
                  <strong className="text-slate-100">Safari on iPhone/iPad</strong>
                  <p className="text-slate-400 mt-0.5">
                    Tap the <strong>aA</strong> icon on the left of the address bar &gt; <strong>Website Settings</strong> &gt; set <strong>Microphone</strong> to <strong>Allow</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Fallback tip */}
          <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-200">
            <span className="font-semibold">💡 Tip:</span> If you are in a quiet room or prefer typing, you can also use the bottom input bar to type any voice command (e.g. <em>"play galshun"</em>, <em>"open youtube"</em>, <em>"chatgpt"</em>, <em>"calculate 25 * 4"</em>) anytime!
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-slate-200"
          >
            I'll type commands instead
          </button>
          <button
            onClick={handleRequestClick}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs uppercase font-hud tracking-wider transition-colors"
          >
            Retry Microphone Now
          </button>
        </div>
      </div>
    </div>
  );
};
