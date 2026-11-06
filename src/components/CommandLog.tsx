import React from 'react';
import { CommandLogItem } from '../types';
import { Bot, User, ExternalLink, Play, Trash2, CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';

interface CommandLogProps {
  logs: CommandLogItem[];
  onClearLogs: () => void;
  onReplaySpeech: (text: string) => void;
}

export const CommandLog: React.FC<CommandLogProps> = ({
  logs,
  onClearLogs,
  onReplaySpeech,
}) => {
  return (
    <div className="flex flex-col h-full bg-slate-900/70 border border-cyan-500/20 rounded-2xl p-4 backdrop-blur-md">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
          <h2 className="font-hud text-sm font-semibold tracking-wider text-slate-200 uppercase">
            Telemetry & Voice Feed
          </h2>
          <span className="px-2 py-0.5 text-[10px] font-mono-code bg-slate-800 text-cyan-400 rounded-full border border-cyan-500/20">
            {logs.length} entries
          </span>
        </div>

        {logs.length > 0 && (
          <button
            onClick={onClearLogs}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-400 transition-colors p-1"
            title="Clear logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 mt-3 pr-1 max-h-[360px] md:max-h-[460px]">
        {logs.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-slate-500 text-center px-4">
            <Bot className="w-8 h-8 mb-2 text-slate-600" />
            <p className="text-sm">No commands recorded yet.</p>
            <p className="text-xs text-slate-600 mt-1">
              Tap the microphone or type below: "open youtube", "play galshun", or "chatgpt".
            </p>
          </div>
        ) : (
          logs.map((log) => {
            const isUser = log.sender === 'user';
            return (
              <div
                key={log.id}
                className={`flex gap-3 p-3 rounded-xl border transition-all text-sm ${
                  isUser
                    ? 'bg-slate-950/70 border-slate-800 ml-4'
                    : 'bg-cyan-950/30 border-cyan-500/20 mr-4'
                }`}
              >
                <div className="mt-0.5">
                  {isUser ? (
                    <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300">
                      <User className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-cyan-900/60 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shadow-sm">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-hud text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      {isUser ? 'BOSS' : 'JERVIS'}
                    </span>
                    <span className="text-[10px] font-mono-code text-slate-500">
                      {log.timestamp}
                    </span>
                  </div>

                  <p className={`font-mono-code text-sm ${isUser ? 'text-slate-200' : 'text-cyan-100'}`}>
                    {log.text}
                  </p>

                  {log.actionTaken && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-md bg-slate-800/80 border border-slate-700 text-slate-300">
                        {log.status === 'success' && (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        )}
                        {log.status === 'warning' && (
                          <AlertTriangle className="w-3 h-3 text-amber-400" />
                        )}
                        {log.status === 'error' && (
                          <XCircle className="w-3 h-3 text-rose-400" />
                        )}
                        {log.status === 'info' && (
                          <Info className="w-3 h-3 text-cyan-400" />
                        )}
                        {log.actionTaken}
                      </span>

                      {log.urlOpened && (
                        <a
                          href={log.urlOpened}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-md bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Visit URL</span>
                        </a>
                      )}

                      {!isUser && (
                        <button
                          onClick={() => onReplaySpeech(log.text)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                          title="Speak again"
                        >
                          <Play className="w-3 h-3 text-cyan-400" />
                          <span>Replay</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
