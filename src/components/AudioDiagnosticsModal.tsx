import React from 'react';
import { X, Mic, Volume2, Activity, CheckCircle2, AlertTriangle, RefreshCw, Cpu, Radio, Sparkles } from 'lucide-react';

interface AudioDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  micVolume: number;
  activeMicName: string;
  isListening: boolean;
  isSpeaking: boolean;
  speechSupported: boolean;
  permissionError: string | null;
  diagnosticError: string | null;
  onTestSpeech: () => void;
  onSimulateCommand: (cmd: string) => void;
  onToggleListen: () => void;
  onRequestMic: () => void;
}

export const AudioDiagnosticsModal: React.FC<AudioDiagnosticsModalProps> = ({
  isOpen,
  onClose,
  micVolume,
  activeMicName,
  isListening,
  isSpeaking,
  speechSupported,
  permissionError,
  diagnosticError,
  onTestSpeech,
  onSimulateCommand,
  onToggleListen,
  onRequestMic,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-hud text-base font-bold text-slate-100 uppercase tracking-wider">
                Voice & Audio Diagnostics
              </h3>
              <p className="text-xs text-slate-400">
                Hardware sensor verification & speech engine status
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

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Error Banner if any */}
          {(permissionError || diagnosticError) && (
            <div className="p-3.5 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-rose-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Audio Engine Warning</span>
              </div>
              <p className="leading-relaxed">{permissionError || diagnosticError}</p>
              <button
                onClick={onRequestMic}
                className="mt-2 px-3 py-1.5 rounded-lg bg-rose-900 hover:bg-rose-800 text-white font-medium text-[11px] transition-colors"
              >
                Re-Request Microphone Permission
              </button>
            </div>
          )}

          {/* Real-time Microphone Signal VU Meter */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mic className={`w-4 h-4 ${micVolume > 5 ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span className="text-xs font-semibold text-slate-200 font-hud uppercase tracking-wider">
                  Microphone Input Meter
                </span>
              </div>
              <span className={`text-xs font-mono-code font-bold ${micVolume > 5 ? 'text-emerald-400' : 'text-slate-500'}`}>
                {micVolume}% Signal
              </span>
            </div>

            {/* Dynamic VU Meter Bar */}
            <div className="w-full h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5">
              <div
                style={{ width: `${Math.max(4, micVolume)}%` }}
                className={`h-full rounded-full transition-all duration-75 ${
                  micVolume > 50
                    ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.6)]'
                    : micVolume > 10
                    ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.6)]'
                    : 'bg-cyan-600/40'
                }`}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono-code">
              <span className="truncate max-w-[280px]">Device: {activeMicName}</span>
              <span>{micVolume > 5 ? 'Sound Detected' : 'Speak or make noise to test'}</span>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={onToggleListen}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                  isListening
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg'
                    : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700'
                }`}
              >
                <Radio className={`w-3.5 h-3.5 ${isListening ? 'animate-pulse' : ''}`} />
                <span>{isListening ? 'Microphone Active (Listening)' : 'Start Microphone Test'}</span>
              </button>
            </div>
          </div>

          {/* Speaker / Text-to-Speech Output Test */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-semibold text-slate-200 font-hud uppercase tracking-wider">
                  Speaker & Voice Output Test
                </span>
              </div>
              <span className="text-[11px] font-mono-code text-slate-400">
                {isSpeaking ? 'Speaking now...' : 'Ready'}
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Confirm that you can hear Jervis speak through your device speakers or headphones:
            </p>

            <button
              onClick={onTestSpeech}
              className="w-full py-2.5 px-4 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Volume2 className="w-4 h-4 text-cyan-400" />
              <span>Play Test Speech ("Audio output verified, boss!")</span>
            </button>
          </div>

          {/* Quick Voice Simulator Buttons */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-semibold text-slate-200 font-hud uppercase tracking-wider">
                  One-Tap Voice Simulator
                </span>
              </div>
              <span className="text-[11px] font-mono-code text-slate-400">
                Simulate voice commands
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Test Jervis command execution pipeline directly without speaking:
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  onSimulateCommand('how are you');
                  onClose();
                }}
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs text-left"
              >
                "How are you?"
              </button>
              <button
                onClick={() => {
                  onSimulateCommand('play galshun');
                  onClose();
                }}
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs text-left"
              >
                "Play Galshun"
              </button>
              <button
                onClick={() => {
                  onSimulateCommand('open youtube');
                  onClose();
                }}
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs text-left"
              >
                "Open YouTube"
              </button>
              <button
                onClick={() => {
                  onSimulateCommand('tell me a joke');
                  onClose();
                }}
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs text-left"
              >
                "Tell me a joke"
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-mono-code">
            Web Speech Engine: {speechSupported ? 'Supported' : 'Unavailable'}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs font-hud uppercase tracking-wider"
          >
            Close Diagnostics
          </button>
        </div>
      </div>
    </div>
  );
};
