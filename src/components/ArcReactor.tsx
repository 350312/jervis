import React, { useEffect, useState } from 'react';
import { AssistantStatus } from '../types';
import { Mic, MicOff, Volume2, Headphones, Sparkles, AlertCircle, ExternalLink, Terminal, Activity, Radio } from 'lucide-react';

interface ArcReactorProps {
  status: AssistantStatus;
  isListening: boolean;
  isSpeaking: boolean;
  isHandsFree: boolean;
  soundDetected?: boolean;
  speechDetected?: boolean;
  onToggleListen: () => void;
  onToggleHandsFree: () => void;
  onQuickUtterance?: (text: string) => void;
  interimTranscript?: string;
  permissionError?: string | null;
  diagnosticError?: string | null;
  micVolume?: number;
  onOpenPermissionGuide?: () => void;
  onRequestMicrophone?: () => void;
  onDismissPermissionError?: () => void;
  onOpenDiagnostics?: () => void;
}

export const ArcReactor: React.FC<ArcReactorProps> = ({
  status,
  isListening,
  isSpeaking,
  isHandsFree,
  soundDetected = false,
  speechDetected = false,
  onToggleListen,
  onToggleHandsFree,
  onQuickUtterance,
  interimTranscript,
  permissionError,
  diagnosticError,
  micVolume = 0,
  onOpenPermissionGuide,
  onRequestMicrophone,
  onDismissPermissionError,
  onOpenDiagnostics,
}) => {
  // Wave animation simulation reacts heavily to actual sound and speech detection
  const [waveBars, setWaveBars] = useState<number[]>([30, 45, 60, 35, 70, 85, 40, 65, 50, 80, 45, 60]);
  const [isInIframe, setIsInIframe] = useState(false);

  useEffect(() => {
    try {
      setIsInIframe(window.self !== window.top);
    } catch (e) {
      setIsInIframe(true);
    }
  }, []);

  useEffect(() => {
    if (!isListening && !isSpeaking) {
      setWaveBars([10, 15, 20, 15, 25, 20, 15, 20, 15, 10, 8, 6]);
      return;
    }

    const interval = setInterval(() => {
      setWaveBars((prev) =>
        prev.map(() => {
          if (isSpeaking) {
            return Math.floor(Math.random() * 85 + 20);
          }
          if (speechDetected) {
            return Math.floor(Math.random() * 95 + 30);
          }
          if (soundDetected) {
            return Math.floor(Math.random() * 70 + 20);
          }
          // Ambient idle listening
          return Math.floor(Math.random() * 30 + 15);
        })
      );
    }, 70);

    return () => clearInterval(interval);
  }, [isListening, isSpeaking, soundDetected, speechDetected]);

  const getStatusText = () => {
    if (isSpeaking) {
      return 'JERVIS SPEAKING...';
    }
    if (speechDetected) {
      return 'VOICE RECOGNIZED • PROCESSING';
    }
    if (soundDetected) {
      return 'HEARING SOUND FROM MIC...';
    }
    if (status === 'listening' || isListening) {
      return isHandsFree ? 'HANDS-FREE LISTENING...' : 'LISTENING TO BOSS...';
    }
    if (status === 'processing') {
      return 'PROCESSING COMMAND...';
    }
    return isHandsFree ? 'STANDBY • READY FOR VOICE' : 'STANDBY • READY';
  };

  const sampleUtterances = [
    'Who are you?',
    'Who am I?',
    'Open YouTube',
    'Open Google',
    'Open ChatGPT',
    'Open my portfolio',
    'Calculate 25 * 4',
    'Tell me a joke',
  ];

  return (
    <div className="relative flex flex-col items-center justify-center py-4 select-none w-full">
      {/* Iframe Browser Restriction Notice */}
      {isInIframe && (
        <div className="mb-4 max-w-xl w-full p-3.5 rounded-2xl bg-cyan-950/90 border border-cyan-400/50 text-cyan-100 text-xs shadow-xl animate-fade-in flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 flex-1">
            <span className="text-base shrink-0 mt-0.5">🎙️</span>
            <div>
              <div className="font-bold text-cyan-200">Testing in Embedded Preview?</div>
              <p className="text-[11px] text-cyan-300/90 mt-0.5 leading-snug">
                Chrome & Edge block microphone hardware inside embedded iframes. Open Jervis in a full tab for immediate voice access:
              </p>
            </div>
          </div>

          <a
            href="https://ais-dev-ca6k2mro3ouhmhfhusiuy4-343718809013.asia-east1.run.app"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase font-hud tracking-wider flex items-center gap-1.5 shadow-md transition-transform hover:scale-105 shrink-0"
          >
            <span>Open Dedicated Tab</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* Diagnostic Warning if network/hardware fails */}
      {diagnosticError && (
        <div className="mb-4 max-w-xl w-full p-3.5 rounded-2xl bg-amber-950/90 border border-amber-500/60 text-amber-100 text-xs shadow-xl animate-fade-in flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 flex-1">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
            <div>
              <div className="font-bold text-amber-200">Browser Speech Service Status</div>
              <p className="text-[11px] text-amber-300/90 mt-0.5 leading-snug">{diagnosticError}</p>
            </div>
          </div>
          {onDismissPermissionError && (
            <button
              onClick={onDismissPermissionError}
              className="p-1 rounded-lg hover:bg-amber-900/50 text-amber-400 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* Microphone Permission Warning if blocked */}
      {permissionError && (
        <div className="mb-4 max-w-xl w-full p-4 rounded-2xl bg-rose-950/95 border-2 border-rose-500/70 text-rose-100 text-xs shadow-2xl animate-fade-in flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-900/80 border border-rose-400/50 flex items-center justify-center text-rose-300 shrink-0 mt-0.5 shadow-sm">
              <AlertCircle className="w-5 h-5 text-rose-400" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-sm text-white flex items-center gap-2">
                <span>Microphone Access Blocked</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-900/80 text-rose-300 border border-rose-700/60 font-mono-code font-normal">
                  Browser Setting
                </span>
              </div>
              <p className="text-rose-200 mt-1 leading-relaxed text-xs">
                Your browser blocked microphone access for this site. Click the <strong>lock / tune icon</strong> <span className="font-mono-code text-cyan-300 font-bold">🔒/⚙️</span> or <strong>camera icon with red X</strong> in your address bar to set Microphone to <strong>Allow</strong>.
              </p>
            </div>
            {onDismissPermissionError && (
              <button
                onClick={onDismissPermissionError}
                className="p-1 rounded-lg hover:bg-rose-900/50 text-rose-400 hover:text-white transition-colors"
                title="Dismiss warning"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rose-900/60">
            {onRequestMicrophone && (
              <button
                onClick={onRequestMicrophone}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>1. Prompt Mic Access</span>
              </button>
            )}

            <a
              href="https://ais-dev-ca6k2mro3ouhmhfhusiuy4-343718809013.asia-east1.run.app"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-cyan-700 hover:bg-cyan-600 text-white font-medium text-xs transition-colors flex items-center gap-1.5 shadow-sm"
              title="Open in a dedicated full tab to bypass iframe microphone restrictions"
            >
              <span>2. Open Direct Live Link</span>
            </a>

            {onOpenPermissionGuide && (
              <button
                onClick={onOpenPermissionGuide}
                className="px-3 py-1.5 rounded-xl bg-rose-900/70 hover:bg-rose-800 text-rose-200 border border-rose-700/60 font-medium text-xs transition-colors cursor-pointer"
              >
                Visual Guide
              </button>
            )}
          </div>
        </div>
      )}

      {/* Background HUD Rings */}
      <div className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center">
        {/* Outer Tech Ring with Notch Marks */}
        <div
          className={`absolute inset-0 rounded-full border border-dashed pointer-events-none transition-colors duration-500 ${
            speechDetected
              ? 'border-emerald-400 animate-spin-fast'
              : soundDetected
              ? 'border-cyan-400 animate-spin-slow'
              : isHandsFree
              ? 'border-emerald-500/40 animate-spin-slow'
              : 'border-cyan-500/20 animate-spin-slow'
          }`}
        />

        {/* Concentric rotating segmented ring */}
        <div
          className={`absolute inset-3 rounded-full border-2 border-r-transparent border-l-transparent pointer-events-none transition-all duration-500 ${
            speechDetected
              ? 'border-t-emerald-400 border-b-cyan-400 scale-105 animate-spin-fast'
              : isListening
              ? 'border-t-emerald-400 border-b-cyan-400 animate-spin-reverse'
              : isSpeaking
              ? 'border-t-cyan-300 border-b-blue-400 animate-spin-reverse'
              : 'border-t-cyan-500/30 border-b-slate-700 animate-spin-reverse'
          }`}
        />

        {/* Inner Counter-rotating ring */}
        <div className="absolute inset-8 rounded-full border border-slate-700/80 border-dashed pointer-events-none" />
        <div className="absolute inset-10 rounded-full border border-cyan-400/30 border-dotted animate-spin-fast pointer-events-none" />

        {/* Ambient Glow Aura */}
        <div
          className={`absolute inset-12 rounded-full transition-all duration-700 filter blur-xl opacity-40 ${
            speechDetected
              ? 'bg-emerald-400/80 scale-125 animate-pulse'
              : soundDetected
              ? 'bg-cyan-400/70 scale-120'
              : status === 'listening' || isListening
              ? 'bg-emerald-500/60 scale-115'
              : status === 'speaking'
              ? 'bg-cyan-400/70 scale-125 animate-pulse-glow'
              : isHandsFree
              ? 'bg-emerald-600/25 scale-100'
              : 'bg-cyan-600/20 scale-95'
          }`}
        />

        {/* Main Central Interactive Core / Mic Button */}
        <button
          onClick={onToggleListen}
          title={isListening ? 'Click to stop listening' : 'Click to speak to Jervis'}
          aria-label={isListening ? 'Stop listening' : 'Start listening'}
          className={`relative z-10 w-36 h-36 md:w-44 md:h-44 rounded-full flex flex-col items-center justify-center transition-all duration-300 backdrop-blur-md cursor-pointer border shadow-2xl group ${
            speechDetected
              ? 'bg-emerald-900/90 border-emerald-300 text-white ring-4 ring-emerald-400/60 scale-105 shadow-emerald-400/80 animate-pulse'
              : soundDetected
              ? 'bg-cyan-950/90 border-cyan-300 text-cyan-200 ring-4 ring-cyan-400/50 shadow-cyan-400/50'
              : isListening
              ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300 ring-4 ring-emerald-500/40 shadow-emerald-500/60 animate-pulse'
              : isSpeaking
              ? 'bg-cyan-950/80 border-cyan-300 text-cyan-200 ring-4 ring-cyan-400/40 shadow-cyan-500/60 scale-105'
              : 'bg-slate-900/90 hover:bg-slate-800/90 border-cyan-500/40 hover:border-cyan-400 text-cyan-400 shadow-cyan-950/80 hover:shadow-cyan-500/20'
          }`}
        >
          {/* Inner Core Pulse Ring */}
          <div className="absolute inset-2 rounded-full border border-cyan-400/20 pointer-events-none" />

          {/* Central Icon */}
          <div className="relative flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            {isSpeaking ? (
              <Volume2 className="w-12 h-12 text-cyan-300 animate-pulse" />
            ) : isListening ? (
              <Mic className="w-12 h-12 text-emerald-400 animate-bounce" />
            ) : (
              <Mic className="w-11 h-11 text-cyan-400 group-hover:text-cyan-300" />
            )}
          </div>

          <span className="mt-2 text-[10px] md:text-xs font-hud font-semibold uppercase tracking-widest text-cyan-300/80">
            {speechDetected
              ? 'VOICE DETECTED'
              : soundDetected
              ? 'HEARING SOUND'
              : isListening
              ? 'LISTENING'
              : isSpeaking
              ? 'SPEAKING'
              : 'TAP TO TALK'}
          </span>
        </button>
      </div>

      {/* Audio Reactive Waveform Indicator */}
      <div className="mt-5 flex items-end justify-center gap-1.5 h-10 w-64 px-4 bg-slate-900/70 border border-cyan-500/20 rounded-xl backdrop-blur-md">
        {waveBars.map((height, idx) => (
          <div
            key={idx}
            style={{ height: `${height}%` }}
            className={`w-1.5 rounded-t-full transition-all duration-75 ${
              isSpeaking
                ? 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]'
                : speechDetected
                ? 'bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,1)]'
                : soundDetected
                ? 'bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.8)]'
                : isListening
                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                : 'bg-slate-700'
            }`}
          />
        ))}
      </div>

      {/* Mode Controls Bar: Status & Hands-free Switch */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        {/* Real-time Status Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/80">
          <span
            className={`w-2 h-2 rounded-full ${
              speechDetected
                ? 'bg-emerald-300 animate-ping'
                : soundDetected
                ? 'bg-cyan-400 animate-ping'
                : status === 'listening' || isListening
                ? 'bg-emerald-400 animate-ping'
                : status === 'speaking'
                ? 'bg-cyan-400 animate-pulse'
                : isHandsFree
                ? 'bg-emerald-400'
                : 'bg-slate-500'
            }`}
          />
          <span className="font-hud text-xs tracking-wider text-slate-300 font-medium">
            {getStatusText()}
          </span>
        </div>

        {/* Live Sound Detection Pill */}
        {isListening && (
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono-code transition-all ${
              speechDetected
                ? 'bg-emerald-950 border-emerald-400 text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.4)]'
                : soundDetected
                ? 'bg-cyan-950 border-cyan-400 text-cyan-300'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>{speechDetected ? 'Voice Recognized' : soundDetected ? 'Sound Active' : 'Waiting for Voice'}</span>
          </div>
        )}

        {/* Hands-Free Always-Listening Voice Toggle */}
        <button
          onClick={onToggleHandsFree}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all text-xs font-hud uppercase tracking-wider cursor-pointer ${
            isHandsFree
              ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
              : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
          }`}
          title="When enabled, Jervis automatically listens and responds continuously without pressing the mic button"
        >
          <Headphones className="w-3.5 h-3.5 text-emerald-400" />
          <span>Hands-Free: {isHandsFree ? 'ON' : 'OFF'}</span>
        </button>

        {/* Dedicated Live Tab launcher if inside iframe */}
        {isInIframe && (
          <a
            href="https://ais-dev-ca6k2mro3ouhmhfhusiuy4-343718809013.asia-east1.run.app"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-mono-code transition-colors"
            title="Open in top-level window for native microphone permission prompt"
          >
            <span>Live Tab</span>
            <ExternalLink className="w-3 h-3 text-cyan-400" />
          </a>
        )}

        {/* Audio Diagnostics Modal Trigger */}
        {onOpenDiagnostics && (
          <button
            onClick={onOpenDiagnostics}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-cyan-300 hover:text-cyan-200 text-xs font-hud uppercase tracking-wider transition-colors cursor-pointer"
            title="Open Audio Hardware & Sensor Diagnostics"
          >
            <span>Test Audio</span>
          </button>
        )}
      </div>

      {/* Live Interim Transcript */}
      {interimTranscript && (
        <div className="mt-4 px-5 py-2.5 bg-slate-900/95 border border-emerald-500/50 rounded-xl text-sm text-emerald-200 font-mono-code max-w-lg text-center shadow-[0_0_20px_rgba(16,185,129,0.2)] animate-pulse flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400 animate-spin-slow shrink-0" />
          <span>"{interimTranscript}"</span>
        </div>
      )}

      {/* Quick Utterances Simulation Bar */}
      {onQuickUtterance && (
        <div className="mt-4 w-full max-w-xl">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-mono-code mb-2">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Instant Voice Command Chips (Click to test anytime):</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sampleUtterances.map((cmd) => (
              <button
                key={cmd}
                onClick={() => onQuickUtterance(cmd)}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white text-[11px] font-mono-code transition-all cursor-pointer shadow-sm active:scale-95"
              >
                🗣️ "{cmd}"
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
