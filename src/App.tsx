import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArcReactor } from './components/ArcReactor';
import { CommandLog } from './components/CommandLog';
import { QuickCommands } from './components/QuickCommands';
import { EmbeddedPlayerModal } from './components/EmbeddedPlayerModal';
import { MusicLibraryModal } from './components/MusicLibraryModal';
import { SettingsModal } from './components/SettingsModal';
import { MicrophonePermissionGuide } from './components/MicrophonePermissionGuide';
import { AudioDiagnosticsModal } from './components/AudioDiagnosticsModal';
import { NavigationBanner } from './components/NavigationBanner';
import { useSpeech } from './hooks/useSpeech';
import { processJervisCommand, queryJervisAI } from './services/commandProcessor';
import { playAlarmChime } from './services/soundEffects';
import { INITIAL_MUSIC_ITEMS } from './data/musicLibrary';
import { AssistantStatus, CommandLogItem, MusicItem, VoiceSettings, ActiveTimer } from './types';
import {
  Mic,
  MicOff,
  Send,
  Music,
  Sliders,
  Volume2,
  VolumeX,
  Sparkles,
  Headphones,
  Cpu,
  Clock,
  HelpCircle,
  ExternalLink,
  X
} from 'lucide-react';

const LOCAL_STORAGE_MUSIC_KEY = 'jervis_music_library_v2';
const LOCAL_STORAGE_SETTINGS_KEY = 'jervis_voice_settings_v2';

export default function App() {
  // Voice Settings state
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_SETTINGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return {
      voiceName: '',
      lang: 'en-US',
      pitch: 1.0,
      rate: 1.0,
      volume: 1.0,
      autoSpeak: true,
      handsFreeContinuous: true, // Default to continuous voice conversation!
      soundEffects: true,
    };
  });

  // Music Library state
  const [musicList, setMusicList] = useState<MusicItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_MUSIC_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return INITIAL_MUSIC_ITEMS;
  });

  // Assistant status state
  const [status, setStatus] = useState<AssistantStatus>('idle');
  const [logs, setLogs] = useState<CommandLogItem[]>([]);
  const [inputText, setInputText] = useState('');
  const [timers, setTimers] = useState<ActiveTimer[]>([]);

  // Modals state
  const [isMusicModalOpen, setIsMusicModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isPermissionGuideOpen, setIsPermissionGuideOpen] = useState(false);
  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = useState(false);
  const [navigationTarget, setNavigationTarget] = useState<{ url: string; title: string } | null>(null);
  const [playerModal, setPlayerModal] = useState<{
    isOpen: boolean;
    name: string;
    url: string;
  }>({
    isOpen: false,
    name: '',
    url: '',
  });

  const appendLog = useCallback((item: Omit<CommandLogItem, 'id' | 'timestamp'>) => {
    const newLog: CommandLogItem = {
      ...item,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    setLogs((prev) => [newLog, ...prev]);
  }, []);

  // Execution pipeline for user voice / text command
  const executeCommand = useCallback(
    async (commandText: string) => {
      const cleanCommand = commandText.trim();
      if (!cleanCommand) return;

      // Stop speech synthesis if interrupting
      stopSpeaking();

      // Log user command
      appendLog({
        sender: 'user',
        text: cleanCommand,
      });

      setStatus('processing');

      // Process using Jervis command intelligence & original je.py protocol
      const result = processJervisCommand(cleanCommand, musicList);

      // 1. If command is conversational AI (outside fixed commands), talk freely via Gemini!
      if (result.isAiConversation) {
        const history = logs.slice(0, 6).reverse().map((l) => ({
          role: l.sender,
          text: l.text,
        }));

        try {
          const aiResponse = await queryJervisAI(cleanCommand, history);
          setStatus('speaking');
          speak(aiResponse, () => {
            setStatus('idle');
          });
          appendLog({
            sender: 'jervis',
            text: aiResponse,
            actionTaken: 'Conversational response',
            status: 'info',
          });
        } catch (e) {
          const fallback = "I am listening closely, boss. How else may I assist you?";
          setStatus('speaking');
          speak(fallback, () => {
            setStatus('idle');
          });
          appendLog({
            sender: 'jervis',
            text: fallback,
            actionTaken: 'Standby speech',
            status: 'info',
          });
        }
        return;
      }

      setStatus('speaking');

      // Handle volume voice adjustment
      if (result.volumeChange) {
        if (result.volumeChange === 'up') {
          setVoiceSettings((s) => ({ ...s, volume: Math.min(1, s.volume + 0.2) }));
        } else if (result.volumeChange === 'down') {
          setVoiceSettings((s) => ({ ...s, volume: Math.max(0.1, s.volume - 0.2) }));
        } else if (result.volumeChange === 'mute') {
          setVoiceSettings((s) => ({ ...s, autoSpeak: false }));
        } else if (result.volumeChange === 'unmute') {
          setVoiceSettings((s) => ({ ...s, autoSpeak: true }));
        }
      }

      // Handle voice timer request
      if (result.newTimer) {
        const newTimerObj: ActiveTimer = {
          id: `timer-${Date.now()}`,
          durationSeconds: result.newTimer.seconds,
          remainingSeconds: result.newTimer.seconds,
          label: result.newTimer.label,
        };
        setTimers((prev) => [...prev, newTimerObj]);
      }

      // Handle web navigation / music
      if (result.urlToOpen) {
        if (result.shouldPlayEmbedded) {
          setPlayerModal({
            isOpen: true,
            name: result.speechResponse.replace('Playing ', ''),
            url: result.urlToOpen,
          });
        } else {
          // Open direct navigation banner so popup blockers cannot prevent opening!
          setNavigationTarget({
            url: result.urlToOpen,
            title: result.destinationTitle || 'Web Application',
          });
        }
      }

      // If user commanded exit
      if (result.shouldExit) {
        stopListening();
      }

      // Speak back Jervis's response
      speak(result.speechResponse, () => {
        setStatus('idle');
      });

      // Log Jervis reply
      appendLog({
        sender: 'jervis',
        text: result.speechResponse,
        actionTaken: result.actionTaken,
        urlOpened: result.urlToOpen,
        status: result.status,
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [musicList, logs]
  );

  const {
    isListening,
    isSpeaking,
    soundDetected,
    speechDetected,
    speechSupported,
    permissionError,
    diagnosticError,
    availableVoices,
    interimTranscript,
    micVolume,
    activeMicName,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
    startDiagnosticAudioMeter,
    releaseHardwareStream,
    requestMicrophoneAccess,
    clearPermissionError,
  } = useSpeech({
    voiceSettings,
    onCommandReceived: executeCommand,
  });

  // Sync assistant status with listening / speaking states
  useEffect(() => {
    if (isListening) {
      setStatus('listening');
    } else if (isSpeaking) {
      setStatus('speaking');
    } else if (status !== 'processing') {
      setStatus('idle');
    }
  }, [isListening, isSpeaking, status]);

  // Timer countdown ticker
  useEffect(() => {
    if (timers.length === 0) return;

    const interval = setInterval(() => {
      setTimers((prevTimers) => {
        return prevTimers
          .map((t) => {
            const nextRemaining = t.remainingSeconds - 1;
            if (nextRemaining <= 0) {
              playAlarmChime();
              appendLog({
                sender: 'jervis',
                text: `Boss, timer for ${t.label} has finished!`,
                actionTaken: "Timer alarm triggered",
                status: 'info',
              });
              speak(`Boss, your timer for ${t.label} is up!`);
              return null;
            }
            return { ...t, remainingSeconds: nextRemaining };
          })
          .filter(Boolean) as ActiveTimer[];
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timers, appendLog, speak]);

  // Persist settings & tracks
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_SETTINGS_KEY, JSON.stringify(voiceSettings));
    } catch (e) {
      console.warn(e);
    }
  }, [voiceSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_MUSIC_KEY, JSON.stringify(musicList));
    } catch (e) {
      console.warn(e);
    }
  }, [musicList]);

  // Wake Jervis / Welcome Greeting
  const hasGreetedRef = useRef(false);
  const triggerGreeting = () => {
    const greetingText = "Greetings boss Sourav. I have recognized your profile and engineering dossier. How may I assist you today?";
    appendLog({
      sender: 'jervis',
      text: greetingText,
      actionTaken: "Dossier Loaded: Sourav Ahmed (BUP CSE)",
      status: 'info',
    });
    speak(greetingText, () => {
      if (voiceSettings.handsFreeContinuous) {
        startListening();
      }
    });
  };

  const handleToggleListen = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleToggleHandsFree = () => {
    const nextVal = !voiceSettings.handsFreeContinuous;
    setVoiceSettings((s) => ({ ...s, handsFreeContinuous: nextVal }));

    if (nextVal) {
      appendLog({
        sender: 'jervis',
        text: 'Hands-free voice mode armed. Listening continuously for commands.',
        actionTaken: 'Hands-free active',
        status: 'info',
      });
      startListening();
    } else {
      stopListening();
      appendLog({
        sender: 'jervis',
        text: 'Hands-free voice mode deactivated.',
        actionTaken: 'Hands-free standby',
        status: 'info',
      });
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    executeCommand(inputText);
    setInputText('');
  };

  const handleAddTrack = (track: MusicItem) => {
    setMusicList((prev) => [track, ...prev]);
    appendLog({
      sender: 'jervis',
      text: `Added "${track.name}" to music library boss.`,
      actionTaken: `Stored track: ${track.name}`,
      status: 'success',
    });
    speak(`Added ${track.name} to music library boss.`);
  };

  const handleDeleteTrack = (id: string) => {
    setMusicList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetDefaults = () => {
    setMusicList(INITIAL_MUSIC_ITEMS);
    appendLog({
      sender: 'jervis',
      text: "Music library reset to original defaults boss.",
      actionTaken: "Restored musiclibrary.py tracks",
      status: 'info',
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col scanline-effect selection:bg-cyan-500 selection:text-black">
      {/* Top HUD Header Bar */}
      <header className="border-b border-cyan-500/20 bg-slate-950/85 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-400/50 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <Cpu className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-hud text-lg font-bold tracking-widest text-cyan-300">
                  JERVIS
                </h1>
                <span className="text-[10px] font-mono-code px-1.5 py-0.2 bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 rounded">
                  VOICE CO-PILOT
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono-code hidden sm:block">
                Voice Assistant • Speak or command hands-free
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Hands-Free Button in Header */}
            <button
              onClick={handleToggleHandsFree}
              className={`p-2 sm:px-3 rounded-xl border transition-colors flex items-center gap-1.5 text-xs font-hud tracking-wider uppercase ${
                voiceSettings.handsFreeContinuous
                  ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
              title="Continuous Hands-free conversation mode"
            >
              <Headphones className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Hands-Free</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  voiceSettings.handsFreeContinuous ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'
                }`}
              />
            </button>

            {/* Audio Mute/Unmute toggle */}
            <button
              onClick={() =>
                setVoiceSettings((s) => ({ ...s, autoSpeak: !s.autoSpeak }))
              }
              className={`p-2 rounded-xl border transition-colors flex items-center gap-1.5 text-xs font-mono-code ${
                voiceSettings.autoSpeak
                  ? 'bg-slate-900 border-cyan-500/30 text-cyan-300 hover:bg-slate-800'
                  : 'bg-slate-900 border-rose-500/30 text-rose-400 hover:bg-slate-800'
              }`}
              title={voiceSettings.autoSpeak ? 'Audio speech enabled' : 'Audio muted'}
            >
              {voiceSettings.autoSpeak ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            {/* Music Library Button */}
            <button
              onClick={() => setIsMusicModalOpen(true)}
              className="p-2 sm:px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/40 text-slate-200 transition-colors flex items-center gap-1.5 text-xs font-hud tracking-wider uppercase"
              title="Manage Music Library (musiclibrary.py)"
            >
              <Music className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Music</span>
              <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded-full text-cyan-300">
                {musicList.length}
              </span>
            </button>

            {/* Audio Diagnostics */}
            <button
              onClick={() => {
                startDiagnosticAudioMeter();
                setIsDiagnosticsOpen(true);
              }}
              className="p-2 sm:px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/40 text-cyan-300 transition-colors flex items-center gap-1.5 text-xs font-hud tracking-wider uppercase cursor-pointer"
              title="Microphone & Audio Sensor Diagnostics"
            >
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Test Audio</span>
            </button>

            {/* Live App Link Button */}
            <a
              href="https://ais-dev-ca6k2mro3ouhmhfhusiuy4-343718809013.asia-east1.run.app"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 sm:px-3 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 transition-colors flex items-center gap-1.5 text-xs font-hud tracking-wider uppercase shadow-sm"
              title="Open full Live App in dedicated tab (bypasses iframe microphone blockers)"
            >
              <ExternalLink className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Live Link</span>
            </a>

            {/* Voice Settings */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Voice & Audio Settings"
            >
              <Sliders className="w-4 h-4" />
            </button>

            {/* Help / Protocols */}
            <button
              onClick={() => setIsHelpOpen(true)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Voice Commands Guide"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Arc Reactor Core & Voice Interactions */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          {/* Active Voice Timers Banner */}
          {timers.length > 0 && (
            <div className="p-3 bg-amber-950/50 border border-amber-500/40 rounded-2xl flex flex-wrap items-center gap-3">
              <Clock className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
              <div className="flex-1 flex flex-wrap gap-2">
                {timers.map((timer) => (
                  <div
                    key={timer.id}
                    className="flex items-center gap-2 px-3 py-1 bg-amber-900/40 border border-amber-500/30 rounded-lg text-xs font-mono-code text-amber-200"
                  >
                    <span>{timer.label}:</span>
                    <span className="font-bold text-amber-400">
                      {Math.floor(timer.remainingSeconds / 60)}:
                      {String(timer.remainingSeconds % 60).padStart(2, '0')}
                    </span>
                    <button
                      onClick={() =>
                        setTimers((prev) => prev.filter((t) => t.id !== timer.id))
                      }
                      className="hover:text-rose-400 text-amber-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Wake Banner if fresh session */}
          {logs.length === 0 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/60 to-slate-900/60 border border-cyan-500/30 backdrop-blur-md flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-cyan-400 shrink-0" />
                <div className="text-xs">
                  <span className="font-semibold text-cyan-200">
                    Talk to Jervis using your voice anytime.
                  </span>{' '}
                  <span className="text-slate-400 hidden sm:inline">
                    Tap the Arc Reactor to speak or activate Hands-Free conversation mode!
                  </span>
                </div>
              </div>
              <button
                onClick={triggerGreeting}
                className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs font-hud tracking-wider uppercase shadow-lg transition-transform hover:scale-105 shrink-0"
              >
                Wake Jervis
              </button>
            </div>
          )}

          {/* Holographic Arc Reactor Display */}
          <div className="bg-slate-900/50 border border-cyan-500/20 rounded-3xl p-6 backdrop-blur-xl relative overflow-hidden flex flex-col items-center">
            {/* Tech Corner Accents */}
            <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-cyan-500/60" />
            <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-cyan-500/60" />
            <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-cyan-500/60" />
            <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-cyan-500/60" />

            <div className="w-full flex items-center justify-between text-xs font-mono-code text-slate-400 mb-2">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isListening ? 'bg-emerald-400 animate-ping' : 'bg-cyan-400'
                  }`}
                />
                <span className="text-cyan-400 font-semibold font-hud">VOICE CHANNEL:</span>
                <span className="uppercase text-slate-300">
                  {isListening ? `OPEN (MIC ${micVolume}%)` : status}
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                MIC: {voiceSettings.lang}
              </div>
            </div>

            <ArcReactor
              status={status}
              isListening={isListening}
              isSpeaking={isSpeaking}
              isHandsFree={voiceSettings.handsFreeContinuous}
              soundDetected={soundDetected}
              speechDetected={speechDetected}
              onToggleListen={handleToggleListen}
              onToggleHandsFree={handleToggleHandsFree}
              onQuickUtterance={(cmd) => executeCommand(cmd)}
              interimTranscript={interimTranscript}
              permissionError={permissionError}
              diagnosticError={diagnosticError}
              micVolume={micVolume}
              onOpenPermissionGuide={() => setIsPermissionGuideOpen(true)}
              onRequestMicrophone={requestMicrophoneAccess}
              onDismissPermissionError={clearPermissionError}
              onOpenDiagnostics={() => {
                startDiagnosticAudioMeter();
                setIsDiagnosticsOpen(true);
              }}
            />

            {/* Instruction tooltip */}
            <p className="mt-3 text-center text-xs text-slate-400 font-mono-code max-w-md">
              Try saying: <span className="text-cyan-300 font-semibold">"How are you?"</span>,{' '}
              <span className="text-cyan-300 font-semibold">"Search for latest SpaceX news"</span>,{' '}
              <span className="text-cyan-300 font-semibold">"Open YouTube"</span>, or{' '}
              <span className="text-cyan-300 font-semibold">"Tell me a joke"</span>
            </p>
          </div>

          {/* Command Prompt Input Bar */}
          <form
            onSubmit={handleTextSubmit}
            className="flex items-center gap-2 p-2 bg-slate-900/80 border border-cyan-500/30 rounded-2xl backdrop-blur-md shadow-lg"
          >
            <button
              type="button"
              onClick={handleToggleListen}
              className={`p-3 rounded-xl transition-all cursor-pointer ${
                isListening
                  ? 'bg-emerald-600 text-white animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300'
              }`}
              title={isListening ? 'Click to stop listening' : 'Start speaking'}
            >
              {isListening ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Or type a command: 'play galshun', 'calculate 25 * 4', 'tell me a joke'..."
              className="flex-1 bg-transparent border-0 px-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none font-mono-code"
            />

            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:hover:bg-cyan-600 text-slate-950 font-bold transition-all cursor-pointer disabled:cursor-not-allowed"
              title="Execute command"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Action Matrix from original je.py */}
          <QuickCommands onRunCommand={executeCommand} disabled={isListening} />
        </div>

        {/* Right Column: Telemetry & Activity Feed */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          {/* Boss Sourav Dossier Card */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-cyan-500/30 backdrop-blur-md">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <h3 className="font-hud text-xs font-semibold text-cyan-300 uppercase tracking-wider">
                  Target Identity: Sourav Ahmed
                </h3>
              </div>
              <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                BUP CSE Scholar
              </span>
            </div>

            <div className="mt-2.5 text-xs text-slate-300 space-y-1">
              <p className="font-medium text-slate-100">
                AI Engineer & Systems Automator • Dhaka, Bangladesh
              </p>
              <p className="text-[11px] text-slate-400">
                Expertise: Autonomous n8n Workflows, RAG Pipelines, Django & React
              </p>
            </div>

            {/* Quick Links & Test Questions */}
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="https://portfolio-psi-dun-18.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-[11px] font-medium flex items-center gap-1 transition-colors"
              >
                <span>Portfolio</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <a
                href="https://github.com/350312"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium flex items-center gap-1 transition-colors"
              >
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <button
                onClick={() => executeCommand('who am i')}
                className="px-2.5 py-1 rounded-lg bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-[11px] font-medium transition-colors"
                title="Ask Jervis who you are"
              >
                Ask "Who am I?"
              </button>

              <button
                onClick={() => executeCommand('what do i do')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition-colors"
                title="Ask Jervis what you do"
              >
                "What do I do?"
              </button>
            </div>
          </div>

          <CommandLog
            logs={logs}
            onClearLogs={() => setLogs([])}
            onReplaySpeech={(text) => speak(text)}
          />

          {/* Active Track Card if one was played */}
          {playerModal.url && (
            <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 backdrop-blur-md flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-cyan-900/50 flex items-center justify-center text-cyan-300">
                  <Music className="w-5 h-5 animate-pulse" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-hud text-cyan-400 uppercase tracking-wider">
                    Recent Music Stream
                  </div>
                  <div className="text-xs font-semibold text-slate-200 capitalize truncate max-w-[180px]">
                    {playerModal.name}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setPlayerModal((prev) => ({ ...prev, isOpen: true }))
                  }
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs font-hud tracking-wider uppercase transition-colors"
                >
                  Open Player
                </button>
                <a
                  href={playerModal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                  title="Open in new tab"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-3 text-center text-xs text-slate-500 font-mono-code">
        <span>Jervis Autonomous Voice System • Web Speech Recognition & Synthesis</span>
      </footer>

      {/* Modals */}
      <MusicLibraryModal
        isOpen={isMusicModalOpen}
        onClose={() => setIsMusicModalOpen(false)}
        musicList={musicList}
        onAddTrack={handleAddTrack}
        onDeleteTrack={handleDeleteTrack}
        onPlayTrack={(name) => executeCommand(`play ${name}`)}
        onResetDefaults={handleResetDefaults}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={voiceSettings}
        onUpdateSettings={(newVals) =>
          setVoiceSettings((prev) => ({ ...prev, ...newVals }))
        }
        availableVoices={availableVoices}
        onTestVoice={() => speak("Hey boss, how may I help you?")}
      />

      <EmbeddedPlayerModal
        isOpen={playerModal.isOpen}
        onClose={() => setPlayerModal((prev) => ({ ...prev, isOpen: false }))}
        trackName={playerModal.name}
        trackUrl={playerModal.url}
      />

      {/* Help Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-2xl p-6">
            <h3 className="font-hud text-base font-semibold text-cyan-300 uppercase tracking-wider mb-2">
              Jervis Voice Command Protocols
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Speak naturally anytime when Hands-Free Loop is active or after tapping the Arc Reactor:
            </p>

            <div className="space-y-2 text-xs font-mono-code text-slate-300 max-h-[60vh] overflow-y-auto">
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-cyan-400 font-semibold">"how are you?" / "hello" / "who are you?"</span>
                <p className="text-slate-400 text-[11px] mt-0.5">Conversational banter, identity, and status check.</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-cyan-400 font-semibold">"search for &lt;topic&gt;" / "google &lt;topic&gt;"</span>
                <p className="text-slate-400 text-[11px] mt-0.5">Searches Google by voice for any subject.</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-cyan-400 font-semibold">"tell me a joke"</span>
                <p className="text-slate-400 text-[11px] mt-0.5">Jervis shares humorous tech and programmer jokes.</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-cyan-400 font-semibold">"calculate 25 * 4" / "what is 50 + 12"</span>
                <p className="text-slate-400 text-[11px] mt-0.5">Evaluates math operations and speaks the result.</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-cyan-400 font-semibold">"set a timer for 5 minutes"</span>
                <p className="text-slate-400 text-[11px] mt-0.5">Arms a real-time countdown timer with voice alarm.</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-cyan-400 font-semibold">"open google" / "open youtube" / "chatgpt" / "facebook" / "whatsapp"</span>
                <p className="text-slate-400 text-[11px] mt-0.5">Original je.py web application triggers.</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-cyan-400 font-semibold">"play galshun" / "play playlist"</span>
                <p className="text-slate-400 text-[11px] mt-0.5">Plays tracks directly from your music library.</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-cyan-400 font-semibold">"volume up" / "volume down" / "mute"</span>
                <p className="text-slate-400 text-[11px] mt-0.5">Controls speech synthesis output level by voice.</p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setIsHelpOpen(false)}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs uppercase font-hud tracking-wider"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Microphone Permission Guide Modal */}
      <MicrophonePermissionGuide
        isOpen={isPermissionGuideOpen}
        onClose={() => setIsPermissionGuideOpen(false)}
        onRequestAccess={requestMicrophoneAccess}
        onRetryListen={handleToggleListen}
      />

      {/* Audio Diagnostics Modal */}
      <AudioDiagnosticsModal
        isOpen={isDiagnosticsOpen}
        onClose={() => {
          releaseHardwareStream();
          setIsDiagnosticsOpen(false);
        }}
        micVolume={micVolume}
        activeMicName={activeMicName}
        isListening={isListening}
        isSpeaking={isSpeaking}
        speechSupported={speechSupported}
        permissionError={permissionError}
        diagnosticError={diagnosticError}
        onTestSpeech={() => speak("Audio output verified. I can speak and all sound protocols are functional, boss!")}
        onSimulateCommand={(cmd) => executeCommand(cmd)}
        onToggleListen={handleToggleListen}
        onRequestMic={requestMicrophoneAccess}
      />

      {/* Direct Navigation Banner (bypasses browser popup blockers) */}
      <NavigationBanner
        url={navigationTarget?.url || null}
        title={navigationTarget?.title || 'Web Target'}
        onClose={() => setNavigationTarget(null)}
      />
    </div>
  );
}
