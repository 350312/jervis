import React, { useState } from 'react';
import { MusicItem } from '../types';
import { X, Plus, Music, Play, ExternalLink, Trash2, RotateCcw } from 'lucide-react';
import { INITIAL_MUSIC_ITEMS } from '../data/musicLibrary';

interface MusicLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  musicList: MusicItem[];
  onAddTrack: (track: MusicItem) => void;
  onDeleteTrack: (id: string) => void;
  onPlayTrack: (name: string) => void;
  onResetDefaults: () => void;
}

export const MusicLibraryModal: React.FC<MusicLibraryModalProps> = ({
  isOpen,
  onClose,
  musicList,
  onAddTrack,
  onDeleteTrack,
  onPlayTrack,
  onResetDefaults,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setError('Track trigger name is required (e.g., "believer")');
      return;
    }
    if (!newUrl.trim() || !newUrl.startsWith('http')) {
      setError('A valid http/https URL is required');
      return;
    }

    const cleanName = newName.trim().toLowerCase();
    if (musicList.some((m) => m.name.toLowerCase() === cleanName)) {
      setError(`A song with trigger "${cleanName}" already exists`);
      return;
    }

    const item: MusicItem = {
      id: `track-${Date.now()}`,
      name: cleanName,
      url: newUrl.trim(),
      artist: newArtist.trim() || 'Custom Added',
      addedAt: new Date().toISOString().split('T')[0],
    };

    onAddTrack(item);
    setNewName('');
    setNewUrl('');
    setNewArtist('');
    setError('');
    setIsAdding(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-xl bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Music className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-hud text-base font-semibold text-slate-100 uppercase tracking-wider">
                Music Library (musiclibrary.py)
              </h2>
              <p className="text-xs text-slate-400">
                Voice command: <span className="font-mono-code text-cyan-300">"play &lt;name&gt;"</span>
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

        {/* Action Bar */}
        <div className="px-6 py-3 bg-slate-950/40 border-b border-slate-800/80 flex items-center justify-between">
          <span className="text-xs font-mono-code text-slate-400">
            {musicList.length} tracks configured
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={onResetDefaults}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 bg-slate-800/70 hover:bg-slate-800 rounded-lg transition-colors"
              title="Reset to default musiclibrary.py"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-cyan-300 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 rounded-lg transition-colors font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAdding ? 'Cancel' : 'Add Track'}</span>
            </button>
          </div>
        </div>

        {/* Add Form */}
        {isAdding && (
          <form onSubmit={handleAddSubmit} className="p-4 bg-slate-950/90 border-b border-slate-800 space-y-3">
            <h4 className="text-xs font-semibold uppercase text-cyan-400 tracking-wider font-hud">
              New Voice-Activated Track
            </h4>
            {error && (
              <p className="text-xs text-rose-400 bg-rose-950/50 p-2 rounded-lg border border-rose-800/50">
                {error}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono-code text-slate-400 mb-1">
                  Trigger Name (e.g. galshun, believer)
                </label>
                <input
                  type="text"
                  placeholder="e.g. believer"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-code text-slate-400 mb-1">
                  Artist or Description (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Imagine Dragons"
                  value={newArtist}
                  onChange={(e) => setNewArtist(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-mono-code text-slate-400 mb-1">
                Audio or YouTube URL
              </label>
              <input
                type="url"
                placeholder="https://youtu.be/... or https://www.youtube.com/watch?v=..."
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg shadow-sm"
              >
                Save Track
              </button>
            </div>
          </form>
        )}

        {/* Tracks List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {musicList.map((track) => (
            <div
              key={track.id}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-cyan-400 shrink-0">
                  <Music className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-sm font-semibold text-slate-200 capitalize">
                      {track.name}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono-code">
                      play {track.name}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 truncate max-w-xs sm:max-w-md">
                    {track.artist ? `${track.artist} • ` : ''}
                    {track.url}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <button
                  onClick={() => {
                    onPlayTrack(track.name);
                    onClose();
                  }}
                  className="p-1.5 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 transition-colors flex items-center gap-1 px-2.5 text-xs"
                  title={`Play ${track.name}`}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Play</span>
                </button>

                <a
                  href={track.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="Open Link"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                {/* Only allow deleting custom added tracks or non-default */}
                <button
                  onClick={() => onDeleteTrack(track.id)}
                  className="p-1.5 rounded-lg bg-slate-800/60 hover:bg-rose-950/60 hover:text-rose-400 text-slate-500 transition-colors"
                  title="Remove track"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
