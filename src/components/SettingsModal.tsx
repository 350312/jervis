import React from 'react';
import { VoiceSettings } from '../types';
import { X, Sliders, Volume2, Mic, Info, Headphones, Bell } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: VoiceSettings;
  onUpdateSettings: (newSettings: Partial<VoiceSettings>) => void;
  availableVoices: SpeechSynthesisVoice[];
  onTestVoice: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  availableVoices,
  onTestVoice,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-hud text-base font-semibold text-slate-100 uppercase tracking-wider">
                Voice Assistant Configuration
              </h2>
              <p className="text-xs text-slate-400">
                Continuous speech recognition & synthesis protocols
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

        {/* Settings Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[72vh]">
          {/* Hands-Free Continuous Mode Toggle */}
          <div className="p-3.5 rounded-xl bg-slate-950/90 border border-emerald-500/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-emerald-300">
                  Hands-Free Continuous Voice Mode
                </div>
                <div className="text-[11px] text-slate-400">
                  Automatically listens after Jervis answers, like Python while True loop
                </div>
              </div>
            </div>
            <button
              onClick={() =>
                onUpdateSettings({ handsFreeContinuous: !settings.handsFreeContinuous })
              }
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.handsFreeContinuous ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.handsFreeContinuous ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Sound FX / Chimes Toggle */}
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-cyan-400">
                <Bell className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-200">
                  Voice Chimes & Audio Cues
                </div>
                <div className="text-[11px] text-slate-400">
                  Play subtle futuristic tone when listening and confirming commands
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ soundEffects: !settings.soundEffects })}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.soundEffects ? 'bg-cyan-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.soundEffects ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Language Selection */}
          <div>
            <label className="block text-xs font-hud font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Speech Recognition Language (Microphone)
            </label>
            <select
              value={settings.lang}
              onChange={(e) => onUpdateSettings({ lang: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="en-US">English (United States) [en-US]</option>
              <option value="en-GB">English (United Kingdom) [en-GB]</option>
              <option value="en-IN">English (India) [en-IN]</option>
              <option value="en-AU">English (Australia) [en-AU]</option>
              <option value="en-CA">English (Canada) [en-CA]</option>
            </select>
          </div>

          {/* Voice Selector */}
          <div>
            <label className="block text-xs font-hud font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Synthesizer Voice (pyttsx3 engine replacement)
            </label>
            <select
              value={settings.voiceName}
              onChange={(e) => onUpdateSettings({ voiceName: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="">Default System Voice</option>
              {availableVoices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          {/* Sliders: Rate, Pitch, Volume */}
          <div className="space-y-4 pt-2 border-t border-slate-800">
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono-code">
                <span>Speech Speed (Rate)</span>
                <span className="text-cyan-400">{settings.rate.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={settings.rate}
                onChange={(e) => onUpdateSettings({ rate: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono-code">
                <span>Voice Pitch</span>
                <span className="text-cyan-400">{settings.pitch.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.1"
                value={settings.pitch}
                onChange={(e) => onUpdateSettings({ pitch: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono-code">
                <span>Audio Volume</span>
                <span className="text-cyan-400">{Math.round(settings.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.volume}
                onChange={(e) => onUpdateSettings({ volume: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Toggle Auto Speak */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-200">
                Spoken Voice Output
              </div>
              <div className="text-[11px] text-slate-400">
                Allow Jervis to speak out loud through the speakers
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ autoSpeak: !settings.autoSpeak })}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.autoSpeak ? 'bg-cyan-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.autoSpeak ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Test Voice Button */}
          <div className="pt-2">
            <button
              onClick={onTestVoice}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-cyan-300 border border-slate-700 flex items-center justify-center gap-2 transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              <span>Test Voice ("Hey boss, how may I help you?")</span>
            </button>
          </div>

          {/* Browser Mic Permissions Info */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-400 space-y-1.5">
            <div className="flex items-center gap-1.5 text-cyan-400 font-semibold font-hud">
              <Info className="w-3.5 h-3.5" />
              <span>How To Talk to Jervis Hands-Free</span>
            </div>
            <p className="leading-relaxed">
              1. Tap the central Arc Reactor or turn on <strong>Hands-Free Loop</strong>.<br />
              2. When prompted by your browser, choose <strong>Allow Microphone</strong>.<br />
              3. Speak naturally: Jervis will hear your commands, execute them, speak the answer back, and automatically resume listening for your next prompt!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
