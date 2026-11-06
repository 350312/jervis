import React from 'react';
import { Globe, Video, MessageSquareCode, MessageCircle, Music, Clock, LogOut, Sparkles } from 'lucide-react';

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

interface QuickCommandsProps {
  onRunCommand: (command: string) => void;
  disabled?: boolean;
}

export const QuickCommands: React.FC<QuickCommandsProps> = ({
  onRunCommand,
  disabled,
}) => {
  const commands = [
    {
      label: 'Open Google',
      command: 'open google',
      icon: Globe,
      color: 'hover:border-blue-500/50 hover:bg-blue-950/30 text-blue-400',
    },
    {
      label: 'Open YouTube',
      command: 'open youtube',
      icon: Video,
      color: 'hover:border-red-500/50 hover:bg-red-950/30 text-red-400',
    },
    {
      label: 'ChatGPT',
      command: 'chatgpt',
      icon: MessageSquareCode,
      color: 'hover:border-emerald-500/50 hover:bg-emerald-950/30 text-emerald-400',
    },
    {
      label: 'WhatsApp',
      command: 'whatsapp',
      icon: MessageCircle,
      color: 'hover:border-green-500/50 hover:bg-green-950/30 text-green-400',
    },
    {
      label: 'Facebook',
      command: 'facebook',
      icon: FacebookIcon,
      color: 'hover:border-indigo-500/50 hover:bg-indigo-950/30 text-indigo-400',
    },
    {
      label: 'Play Galshun',
      command: 'play galshun',
      icon: Music,
      color: 'hover:border-cyan-500/50 hover:bg-cyan-950/30 text-cyan-400',
    },
    {
      label: 'Play Playlist',
      command: 'play playlist',
      icon: Music,
      color: 'hover:border-purple-500/50 hover:bg-purple-950/30 text-purple-400',
    },
    {
      label: 'Check Time',
      command: 'time',
      icon: Clock,
      color: 'hover:border-amber-500/50 hover:bg-amber-950/30 text-amber-400',
    },
    {
      label: 'Wake Jervis',
      command: 'jervis',
      icon: Sparkles,
      color: 'hover:border-cyan-400/50 hover:bg-cyan-950/30 text-cyan-300',
    },
    {
      label: 'Boss Portfolio',
      command: 'open portfolio',
      icon: Globe,
      color: 'hover:border-cyan-400/50 hover:bg-cyan-950/40 text-cyan-300',
    },
    {
      label: 'Who Am I?',
      command: 'who am i',
      icon: Sparkles,
      color: 'hover:border-emerald-400/50 hover:bg-emerald-950/40 text-emerald-300',
    },
    {
      label: 'Exit / Standby',
      command: 'exit',
      icon: LogOut,
      color: 'hover:border-rose-500/50 hover:bg-rose-950/30 text-rose-400',
    },
  ];

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-hud text-xs font-semibold uppercase tracking-wider text-slate-400">
          Core Command Matrix (je.py protocols)
        </h3>
        <span className="text-[11px] font-mono-code text-slate-500">
          Click to trigger
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
        {commands.map((cmd) => {
          const Icon = cmd.icon;
          return (
            <button
              key={cmd.command}
              disabled={disabled}
              onClick={() => onRunCommand(cmd.command)}
              className={`flex items-center gap-2 p-2.5 rounded-xl border border-slate-800 bg-slate-950/60 text-left transition-all group disabled:opacity-50 disabled:cursor-not-allowed ${cmd.color}`}
            >
              <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-200 truncate">
                  {cmd.label}
                </div>
                <div className="text-[10px] font-mono-code text-slate-500 truncate">
                  "{cmd.command}"
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
