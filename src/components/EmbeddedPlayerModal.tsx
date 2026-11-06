import React from 'react';
import { X, ExternalLink, Music2, Disc } from 'lucide-react';
import { getYouTubeEmbedUrl } from '../data/musicLibrary';

interface EmbeddedPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  trackName: string;
  trackUrl: string;
}

export const EmbeddedPlayerModal: React.FC<EmbeddedPlayerModalProps> = ({
  isOpen,
  onClose,
  trackName,
  trackUrl,
}) => {
  if (!isOpen) return null;

  const embedUrl = getYouTubeEmbedUrl(trackUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Disc className="w-4 h-4 animate-spin-slow" />
            </div>
            <div>
              <div className="text-xs font-hud font-semibold text-cyan-400 tracking-wider uppercase">
                Now Playing (Jervis Media Core)
              </div>
              <h3 className="text-sm font-semibold text-slate-100 capitalize">
                {trackName}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={trackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors text-xs flex items-center gap-1.5 px-3"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>External Tab</span>
            </a>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/40 hover:text-rose-300 text-slate-400 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Video / Player Area */}
        <div className="relative w-full aspect-video bg-black flex items-center justify-center">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={trackName}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <Music2 className="w-12 h-12 mb-3 text-cyan-400 animate-bounce" />
              <p className="text-sm font-medium text-slate-200">
                Playing: {trackName}
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm truncate">
                {trackUrl}
              </p>
              <a
                href={trackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Open Stream in New Tab
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono-code">
          <span>Source: musiclibrary.py</span>
          <button
            onClick={onClose}
            className="text-cyan-400 hover:underline"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
