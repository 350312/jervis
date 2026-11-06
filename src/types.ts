export type AssistantStatus = 'idle' | 'listening' | 'processing' | 'speaking';

export interface CommandLogItem {
  id: string;
  timestamp: string;
  sender: 'user' | 'jervis';
  text: string;
  actionTaken?: string;
  urlOpened?: string;
  status?: 'success' | 'warning' | 'error' | 'info';
}

export interface MusicItem {
  id: string;
  name: string;
  url: string;
  artist?: string;
  addedAt: string;
}

export interface VoiceSettings {
  voiceName: string;
  lang: string;
  pitch: number;
  rate: number;
  volume: number;
  autoSpeak: boolean;
  handsFreeContinuous: boolean;
  soundEffects: boolean;
}

export interface ActiveTimer {
  id: string;
  durationSeconds: number;
  remainingSeconds: number;
  label: string;
}
