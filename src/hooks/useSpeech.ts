import { useState, useEffect, useRef, useCallback } from 'react';
import { VoiceSettings } from '../types';
import { playWakeChime, playSuccessChime, playStandbyChime } from '../services/soundEffects';

interface UseSpeechProps {
  voiceSettings: VoiceSettings;
  onCommandReceived: (command: string) => void;
}

export function useSpeech({ voiceSettings, onCommandReceived }: UseSpeechProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [soundDetected, setSoundDetected] = useState(false);
  const [speechDetected, setSpeechDetected] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [diagnosticError, setDiagnosticError] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [micVolume, setMicVolume] = useState<number>(0);
  const [activeMicName, setActiveMicName] = useState<string>('Default Microphone');

  const recognitionRef = useRef<any>(null);
  const isSpeakingRef = useRef(false);
  const isContinuousActiveRef = useRef(voiceSettings.handsFreeContinuous);
  const restartTimeoutRef = useRef<any>(null);
  const silenceTimeoutRef = useRef<any>(null);
  const onCommandReceivedRef = useRef(onCommandReceived);
  const lastAccumulatedTextRef = useRef<string>('');
  const isExplicitlyStoppedRef = useRef(false);
  const hasDispatchedCurrentRef = useRef(false);

  // Persistent reference to protect SpeechSynthesisUtterance from Chrome GC bugs
  const activeUtterancesRef = useRef<Set<SpeechSynthesisUtterance>>(new Set());

  // Hardware audio references strictly for diagnostic test modal
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    onCommandReceivedRef.current = onCommandReceived;
  }, [onCommandReceived]);

  useEffect(() => {
    isContinuousActiveRef.current = voiceSettings.handsFreeContinuous;
  }, [voiceSettings.handsFreeContinuous]);

  // Load available speech synthesis voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    const loadVoices = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          setAvailableVoices(voices);
        }
      } catch (e) {
        console.warn('Failed to load voices', e);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Safe hardware release so speech recognition never gets locked
  const releaseHardwareStream = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {}
      });
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try {
        audioContextRef.current.close().catch(() => {});
      } catch (e) {}
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setMicVolume(0);
  }, []);

  // Safe diagnostic meter strictly for the diagnostics modal
  const startDiagnosticAudioMeter = useCallback(async () => {
    if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;

    try {
      releaseHardwareStream();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const track = stream.getAudioTracks()[0];
      if (track && track.label) {
        setActiveMicName(track.label);
      }

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateMeter = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const level = Math.min(100, Math.round((avg / 128) * 100));
        setMicVolume(level);

        animFrameRef.current = requestAnimationFrame(updateMeter);
      };

      animFrameRef.current = requestAnimationFrame(updateMeter);
    } catch (err: any) {
      console.warn('Diagnostic audio meter error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setPermissionError('Microphone permission blocked. Please allow microphone in browser address bar or open in a dedicated tab.');
      }
    }
  }, [releaseHardwareStream]);

  // Continuous speech recognition architecture
  // Keeps recognition running without aborting during speech, preventing user-gesture expiration
  const createContinuousRecognition = useCallback(() => {
    if (typeof window === 'undefined') return null;

    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setSpeechSupported(false);
      return null;
    }

    const rec = new SpeechRecognitionClass();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = voiceSettings.lang || 'en-US';
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      setIsListening(true);
      setPermissionError(null);
      setDiagnosticError(null);
      lastAccumulatedTextRef.current = '';
      hasDispatchedCurrentRef.current = false;
    };

    // Native sound activity detection
    rec.onsoundstart = () => {
      setSoundDetected(true);
    };

    rec.onsoundend = () => {
      setSoundDetected(false);
    };

    // Native speech activity detection
    rec.onspeechstart = () => {
      setSpeechDetected(true);
      hasDispatchedCurrentRef.current = false;
      lastAccumulatedTextRef.current = '';
    };

    rec.onspeechend = () => {
      setSpeechDetected(false);
    };

    rec.onresult = (event: any) => {
      // If Jervis is speaking aloud, ignore incoming microphone audio to prevent feedback
      if (isSpeakingRef.current) {
        return;
      }

      let currentInterim = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          currentInterim += transcript;
        }
      }

      const activeText = (finalTranscript || currentInterim).trim();
      if (activeText) {
        lastAccumulatedTextRef.current = activeText;
        setInterimTranscript(activeText);
      }

      // If browser emitted a final transcript, submit immediately!
      if (finalTranscript.trim() && !hasDispatchedCurrentRef.current) {
        hasDispatchedCurrentRef.current = true;
        const textToSubmit = finalTranscript.trim();
        lastAccumulatedTextRef.current = '';
        setInterimTranscript('');
        clearTimeout(silenceTimeoutRef.current);
        playSuccessChime(voiceSettings.soundEffects);
        onCommandReceivedRef.current(textToSubmit);

        // Reset dispatch lock so subsequent commands in hands-free mode are immediately captured
        setTimeout(() => {
          hasDispatchedCurrentRef.current = false;
        }, 400);
        return;
      }

      // Snappy 350ms pause fallback: executes single voice command without delay
      clearTimeout(silenceTimeoutRef.current);
      if (currentInterim.trim() && !hasDispatchedCurrentRef.current) {
        silenceTimeoutRef.current = setTimeout(() => {
          if (
            lastAccumulatedTextRef.current.trim() &&
            !isSpeakingRef.current &&
            !hasDispatchedCurrentRef.current
          ) {
            hasDispatchedCurrentRef.current = true;
            const captured = lastAccumulatedTextRef.current.trim();
            lastAccumulatedTextRef.current = '';
            setInterimTranscript('');
            playSuccessChime(voiceSettings.soundEffects);
            onCommandReceivedRef.current(captured);

            setTimeout(() => {
              hasDispatchedCurrentRef.current = false;
            }, 400);
          }
        }, 350);
      }
    };

    rec.onerror = (event: any) => {
      console.warn('SpeechRecognition event error:', event.error);

      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        setPermissionError(
          'Microphone permission blocked. Please allow microphone in browser settings or open in a dedicated tab.'
        );
        setIsListening(false);
      } else if (event.error === 'network') {
        setDiagnosticError(
          'Google Speech Recognition service unreachable on this network. You can use the Quick Voice Chips below to test commands!'
        );
      } else if (event.error === 'audio-capture') {
        setDiagnosticError('No microphone hardware detected. Make sure your microphone is plugged in.');
        setIsListening(false);
      } else if (event.error === 'no-speech') {
        // Normal silence event in continuous mode; do not stop listening
      }
    };

    rec.onend = () => {
      setIsListening(false);
      setSoundDetected(false);
      setSpeechDetected(false);

      // If pending text exists before ending, submit it
      if (
        lastAccumulatedTextRef.current.trim() &&
        !isSpeakingRef.current &&
        !hasDispatchedCurrentRef.current
      ) {
        hasDispatchedCurrentRef.current = true;
        const text = lastAccumulatedTextRef.current.trim();
        lastAccumulatedTextRef.current = '';
        setInterimTranscript('');
        onCommandReceivedRef.current(text);
      }

      // Auto-restart if in continuous hands-free mode and not explicitly stopped
      if (
        isContinuousActiveRef.current &&
        !isExplicitlyStoppedRef.current
      ) {
        clearTimeout(restartTimeoutRef.current);
        restartTimeoutRef.current = setTimeout(() => {
          if (!isExplicitlyStoppedRef.current) {
            try {
              rec.start();
            } catch (e) {
              // If already active or starting
            }
          }
        }, 150);
      }
    };

    return rec;
  }, [voiceSettings.lang, voiceSettings.soundEffects]);

  // Clean start listening (called directly on user click)
  const startListening = useCallback(() => {
    isExplicitlyStoppedRef.current = false;
    hasDispatchedCurrentRef.current = false;
    clearTimeout(restartTimeoutRef.current);
    clearTimeout(silenceTimeoutRef.current);

    // Cancel speech synthesis if speaking
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    isSpeakingRef.current = false;
    setIsSpeaking(false);

    releaseHardwareStream();

    if (!recognitionRef.current) {
      const rec = createContinuousRecognition();
      if (!rec) {
        setSpeechSupported(false);
        return;
      }
      recognitionRef.current = rec;
    }

    try {
      playWakeChime(voiceSettings.soundEffects);
      recognitionRef.current.start();
    } catch (e: any) {
      // If already started or aborting
      try {
        recognitionRef.current.abort();
        setTimeout(() => {
          try {
            recognitionRef.current.start();
          } catch (err) {}
        }, 100);
      } catch (err) {}
    }
  }, [createContinuousRecognition, releaseHardwareStream, voiceSettings.soundEffects]);

  // Stop listening
  const stopListening = useCallback(() => {
    isExplicitlyStoppedRef.current = true;
    clearTimeout(restartTimeoutRef.current);
    clearTimeout(silenceTimeoutRef.current);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }

    releaseHardwareStream();
    setIsListening(false);
    setSoundDetected(false);
    setSpeechDetected(false);
    setInterimTranscript('');
    lastAccumulatedTextRef.current = '';
    playStandbyChime(voiceSettings.soundEffects);
  }, [voiceSettings.soundEffects, releaseHardwareStream]);

  // Speak function with GC protection and fallback watchdog
  // Does NOT abort recognition — instead sets isSpeakingRef so recognition stays alive
  const speak = useCallback(
    (text: string, onDone?: () => void) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        onDone?.();
        return;
      }

      if (!voiceSettings.autoSpeak) {
        onDone?.();
        return;
      }

      try {
        window.speechSynthesis.cancel();

        setTimeout(() => {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = voiceSettings.rate;
          utterance.pitch = voiceSettings.pitch;
          utterance.volume = voiceSettings.volume;

          if (voiceSettings.voiceName && availableVoices.length > 0) {
            const matchedVoice = availableVoices.find(
              (v) => v.name === voiceSettings.voiceName
            );
            if (matchedVoice) {
              utterance.voice = matchedVoice;
            }
          }

          // Guard: Store in persistent reference to prevent Chrome GC bug
          activeUtterancesRef.current.add(utterance);

          let hasFinished = false;

          const finishSpeaking = () => {
            if (hasFinished) return;
            hasFinished = true;

            clearTimeout(watchdogTimer);
            activeUtterancesRef.current.delete(utterance);
            isSpeakingRef.current = false;
            setIsSpeaking(false);
            onDone?.();
          };

          utterance.onstart = () => {
            isSpeakingRef.current = true;
            setIsSpeaking(true);
          };

          utterance.onend = finishSpeaking;
          utterance.onerror = (e) => {
            console.warn('SpeechSynthesis utterance error:', e);
            finishSpeaking();
          };

          // Watchdog timer: If Chrome drops utterance.onend, force finish after expected speech duration
          const words = text.split(/\s+/).length;
          const estimatedDuration = Math.max(2000, words * 450 + 1200);
          const watchdogTimer = setTimeout(() => {
            if (!hasFinished) {
              console.warn('[Jervis Speech] Utterance watchdog forced completion');
              finishSpeaking();
            }
          }, estimatedDuration);

          window.speechSynthesis.speak(utterance);

          // Force resume stuck queues in Chrome
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
        }, 30);
      } catch (err) {
        console.error('Failed to speak:', err);
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        onDone?.();
      }
    },
    [voiceSettings, availableVoices]
  );

  const stopSpeaking = useCallback(() => {
    isSpeakingRef.current = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  // Explicitly prompt for mic permission
  const requestMicrophoneAccess = useCallback(async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());

        setPermissionError(null);
        setDiagnosticError(null);
        startListening();
        return true;
      }
    } catch (err: any) {
      console.warn('getUserMedia request error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setPermissionError(
          'Microphone permission blocked. Please allow microphone in browser address bar or open in a dedicated tab.'
        );
      } else {
        setDiagnosticError(`Microphone error: ${err.message || 'Device error'}`);
      }
      return false;
    }
    return false;
  }, [startListening]);

  return {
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
    clearPermissionError: () => {
      setPermissionError(null);
      setDiagnosticError(null);
    },
  };
}
