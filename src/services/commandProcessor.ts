import { MusicItem, ActiveTimer } from '../types';

export interface CommandResult {
  speechResponse: string;
  actionTaken?: string;
  urlToOpen?: string;
  destinationTitle?: string;
  shouldPlayEmbedded?: boolean;
  shouldExit?: boolean;
  isAiConversation?: boolean;
  newTimer?: { seconds: number; label: string };
  volumeChange?: 'up' | 'down' | 'mute' | 'unmute';
  status: 'success' | 'warning' | 'error' | 'info';
}

const TECH_JOKES = [
  "Why do programmers prefer dark mode? Because light attracts bugs, boss!",
  "There are 10 types of people in the world: those who understand binary, and those who don't.",
  "Why did the developer go broke? Because he used up all his cache!",
  "A SQL query walks into a bar, walks up to two tables and asks: 'Can I join you?'",
  "Artificial intelligence is no match for natural stupidity, boss... but don't worry, you and I are safe!",
];

export async function queryJervisAI(
  message: string,
  history: Array<{ role: string; text: string }> = []
): Promise<string> {
  try {
    const res = await fetch('/api/jervis/converse', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, history }),
    });

    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }

    const data = await res.json();
    if (data.reply) {
      return data.reply;
    }
  } catch (err) {
    console.warn('Conversational AI endpoint error:', err);
  }

  // Graceful offline fallback
  return "I understand your thought, boss. My high-bandwidth conversational node is currently synchronizing, but I am right here listening.";
}

export function processJervisCommand(
  rawCommand: string,
  musicList: MusicItem[]
): CommandResult {
  let command = rawCommand.toLowerCase().trim();

  // Strip leading punctuation and wake word prefixes
  command = command.replace(/^[.,?!:;\s]+/, '').replace(/[.,?!:;\s]+$/, '');

  if (!command) {
    return {
      speechResponse: "Sorry boss, I didn't catch that.",
      status: 'warning',
    };
  }

  // 1. Wake word triggers from je.py
  if (
    command === 'jervis' ||
    command === 'jarvis' ||
    command === 'hey jervis' ||
    command === 'hey jarvis' ||
    command === 'hello jervis' ||
    command === 'ok jervis'
  ) {
    return {
      speechResponse: "Yes boss, how can I help you?",
      actionTaken: "Awaiting your voice command",
      status: 'info',
    };
  }

  // If command begins with wake word like "jervis open youtube" or "hey jervis play galshun"
  if (/^(?:hey\s+)?(?:jervis|jarvis|ok\s+jervis|hello\s+jervis)\s+/i.test(command)) {
    const stripped = command.replace(/^(?:hey\s+)?(?:jervis|jarvis|ok\s+jervis|hello\s+jervis)\s+/i, '').trim();
    if (stripped) {
      return processJervisCommand(stripped, musicList);
    }
  }

  // 2. Identity & Human-like Dossier Instant Responses (Immediate 0ms response)
  if (
    /^(?:who\s+are\s+you|what\s+is\s+your\s+name|what('s|\s+is)\s+your\s+identity|tell\s+me\s+about\s+yourself)$/i.test(command) ||
    command.includes('who are you')
  ) {
    return {
      speechResponse: "I am Jervis, your personalized AI voice assistant and digital co-pilot, created and trained by Sourav Ahmed. I am online and at your command, boss.",
      actionTaken: "Reported system identity",
      status: 'info',
    };
  }

  if (
    /^(?:who\s+(?:made|created|built|designed|developed|programmed)\s+you|who\s+is\s+your\s+(?:creator|boss|master|father|maker))$/i.test(command) ||
    command.includes('who made you') ||
    command.includes('who is your boss')
  ) {
    return {
      speechResponse: "I was engineered and trained by boss Sourav Ahmed, an AI Engineer and Computer Science scholar at Bangladesh University of Professionals.",
      actionTaken: "Reported creator: Sourav Ahmed",
      status: 'info',
    };
  }

  if (
    /^(?:who\s+am\s+i|what('s|\s+is)\s+my\s+name|do\s+you\s+know\s+me)$/i.test(command) ||
    command.includes('who am i')
  ) {
    return {
      speechResponse: "You are boss Sourav Ahmed — AI Engineer, automation specialist, and BUP CSE scholar from Dhaka, Bangladesh. Creator of DocDoc AI, BUP Notice Board, and this Jervis system.",
      actionTaken: "Identified User: Sourav Ahmed",
      status: 'info',
    };
  }

  if (
    /^(?:what\s+do\s+i\s+do|what\s+is\s+my\s+profession|tell\s+me\s+about\s+me)$/i.test(command) ||
    command.includes('what do i do')
  ) {
    return {
      speechResponse: "You build cutting-edge autonomous AI workflows, RAG systems, machine learning models, and full-stack software solutions. You study CSE at BUP and build scalable intelligent agents.",
      actionTaken: "Retrieved Sourav Ahmed Dossier",
      status: 'info',
    };
  }

  // 3. Open Google (from je.py)
  if (
    /\b(?:open|launch|go to|show|start)?\s*(?:the\s+)?google(?:\.com)?\b/i.test(command) ||
    command === 'google'
  ) {
    return {
      speechResponse: "Opening Google, boss.",
      actionTaken: "Navigating to Google Search",
      urlToOpen: "https://www.google.com",
      destinationTitle: "Google Search",
      status: 'success',
    };
  }

  // 4. Open YouTube (from je.py) - matches "youtube", "open youtube", "open the youtube", "go to youtube", "launch youtube"
  if (
    /\b(?:open|launch|go to|show|start)?\s*(?:the\s+)?youtube(?:\.com)?\b/i.test(command) ||
    command === 'youtube'
  ) {
    return {
      speechResponse: "Opening YouTube, boss.",
      actionTaken: "Navigating to YouTube",
      urlToOpen: "https://www.youtube.com",
      destinationTitle: "YouTube",
      status: 'success',
    };
  }

  // 5. ChatGPT (from je.py)
  if (
    /\b(?:open|launch|go to)?\s*(?:the\s+)?chat\s*gpt(?:\.com)?\b/i.test(command) ||
    command.includes('chatgpt') ||
    command.includes('open chat')
  ) {
    return {
      speechResponse: "Opening ChatGPT, boss.",
      actionTaken: "Navigating to OpenAI ChatGPT",
      urlToOpen: "https://chatgpt.com",
      destinationTitle: "OpenAI ChatGPT",
      status: 'success',
    };
  }

  // 6. Facebook (from je.py)
  if (
    /\b(?:open|launch|go to)?\s*(?:the\s+)?face\s*book(?:\.com)?\b/i.test(command) ||
    command === 'facebook'
  ) {
    return {
      speechResponse: "Opening Facebook, boss.",
      actionTaken: "Navigating to Facebook",
      urlToOpen: "https://www.facebook.com/",
      destinationTitle: "Facebook",
      status: 'success',
    };
  }

  // 7. WhatsApp (from je.py)
  if (
    /\b(?:open|launch|go to)?\s*(?:the\s+)?whats\s*app(?:\.com)?\b/i.test(command) ||
    command === 'whatsapp'
  ) {
    return {
      speechResponse: "Opening WhatsApp Web, boss.",
      actionTaken: "Navigating to WhatsApp Web",
      urlToOpen: "https://web.whatsapp.com/",
      destinationTitle: "WhatsApp Web",
      status: 'success',
    };
  }

  // Boss Sourav's Custom Portfolio & Links
  if (
    /\b(?:open|launch|go to)?\s*(?:my\s+)?(?:portfolio|website|site)\b/i.test(command) ||
    command.includes('portfolio')
  ) {
    return {
      speechResponse: "Opening your portfolio, boss Sourav.",
      actionTaken: "Navigating to Sourav's Portfolio",
      urlToOpen: "https://portfolio-psi-dun-18.vercel.app/",
      destinationTitle: "Sourav Ahmed Portfolio",
      status: 'success',
    };
  }

  if (
    /\b(?:open|launch|go to)?\s*(?:my\s+)?(?:github|git\s*hub|repo|repositories)\b/i.test(command) ||
    command.includes('github')
  ) {
    return {
      speechResponse: "Opening your GitHub profile, boss Sourav.",
      actionTaken: "Navigating to GitHub (350312)",
      urlToOpen: "https://github.com/350312",
      destinationTitle: "GitHub: Sourav Ahmed (350312)",
      status: 'success',
    };
  }

  if (command.includes('linkedin')) {
    return {
      speechResponse: "Opening your LinkedIn profile, boss.",
      actionTaken: "Navigating to LinkedIn",
      urlToOpen: "https://www.linkedin.com/in/sourav-ahmed-a9a300206",
      destinationTitle: "LinkedIn: Sourav Ahmed",
      status: 'success',
    };
  }

  if (command.includes('notice board') || command.includes('bup notice') || command.includes('notice')) {
    return {
      speechResponse: "Opening your BUP CSE Notice Board project, boss.",
      actionTaken: "Navigating to BUP CSE Notice Board",
      urlToOpen: "https://bup-cse-notice-management.vercel.app/",
      destinationTitle: "BUP CSE Notice Board",
      status: 'success',
    };
  }

  if (command.includes('docdoc') || command.includes('doc doc') || command.includes('doctor app')) {
    return {
      speechResponse: "Opening your DocDoc AI Health project, boss.",
      actionTaken: "Navigating to DocDoc AI",
      urlToOpen: "https://doc-doc-app.vercel.app/",
      destinationTitle: "DocDoc AI Clinical Consultant",
      status: 'success',
    };
  }

  // 7. Play music command (from je.py)
  if (command.startsWith('play') || command.includes('play ')) {
    const songQuery = command.replace(/^.*?play\s*/, '').trim().toLowerCase();

    if (!songQuery) {
      return {
        speechResponse: "Which song would you like me to play boss?",
        status: 'warning',
      };
    }

    // Check music library keys matching je.py logic
    for (const item of musicList) {
      const key = item.name.toLowerCase();
      if (key.includes(songQuery) || songQuery.includes(key)) {
        return {
          speechResponse: `Playing ${item.name}`,
          actionTaken: `Playing track "${item.name}"`,
          urlToOpen: item.url,
          destinationTitle: item.name,
          shouldPlayEmbedded: true,
          status: 'success',
        };
      }
    }

    // If song is not in the library, offer to search YouTube for it directly!
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(songQuery)}`;
    return {
      speechResponse: `I didn't find ${songQuery} in your preset library boss, but I am launching YouTube search for it.`,
      actionTaken: `Searching YouTube for "${songQuery}"`,
      urlToOpen: searchUrl,
      destinationTitle: `YouTube: "${songQuery}"`,
      status: 'warning',
    };
  }

  // 8. Exit / standby (from je.py)
  if (command.includes('exit') || command === 'bye' || command === 'goodbye' || command === 'shut down' || command === 'sleep') {
    return {
      speechResponse: "Goodbye boss! Systems transitioning to standby.",
      actionTaken: "Voice assistant standby",
      shouldExit: true,
      status: 'info',
    };
  }

  // 9. Web Searches by Voice: "search for <topic>" or "google <topic>"
  if (command.startsWith('search for ') || command.startsWith('google ') || command.startsWith('search ')) {
    const query = command
      .replace(/^(search for|google|search)\s+/, '')
      .trim();
    if (query) {
      return {
        speechResponse: `Searching Google for ${query}, boss.`,
        actionTaken: `Google Search: "${query}"`,
        urlToOpen: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        destinationTitle: `Google: "${query}"`,
        status: 'success',
      };
    }
  }

  // 10. YouTube Search: "youtube <topic>" or "search youtube for <topic>"
  if (command.startsWith('search youtube for ') || (command.startsWith('youtube ') && !command.includes('open'))) {
    const query = command
      .replace(/^(search youtube for|youtube)\s+/, '')
      .trim();
    if (query) {
      return {
        speechResponse: `Searching YouTube for ${query}, boss.`,
        actionTaken: `YouTube Search: "${query}"`,
        urlToOpen: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
        destinationTitle: `YouTube: "${query}"`,
        status: 'success',
      };
    }
  }

  // 11. Math & Calculation queries (e.g. "calculate 25 * 4", "what is 50 plus 12")
  const mathMatch = command.match(/(?:calculate|what is|how much is)\s+([0-9\s\+\-\*\/\.\(\)x]+)/i);
  if (mathMatch && mathMatch[1]) {
    try {
      const sanitizedExpr = mathMatch[1].replace(/x/g, '*').replace(/[^0-9\+\-\*\/\.\(\)]/g, '');
      if (sanitizedExpr && /^[0-9\+\-\*\/\.\(\)]+$/.test(sanitizedExpr)) {
        // eslint-disable-next-line no-eval
        const result = Function(`'use strict'; return (${sanitizedExpr})`)();
        if (typeof result === 'number' && !isNaN(result)) {
          return {
            speechResponse: `That equals ${result}, boss.`,
            actionTaken: `Calculated ${sanitizedExpr} = ${result}`,
            status: 'success',
          };
        }
      }
    } catch {
      // ignore eval error and continue to AI
    }
  }

  // 12. Timer Voice Command: "set a timer for 5 minutes", "timer 30 seconds"
  const timerMatch = command.match(/(?:timer|set a timer for|set timer for)\s+(\d+)\s*(minute|minutes|min|second|seconds|sec)/i);
  if (timerMatch) {
    const amount = parseInt(timerMatch[1], 10);
    const unit = timerMatch[2].toLowerCase();
    const isMinute = unit.startsWith('m');
    const totalSeconds = isMinute ? amount * 60 : amount;

    return {
      speechResponse: `Setting a timer for ${amount} ${isMinute ? (amount === 1 ? 'minute' : 'minutes') : (amount === 1 ? 'second' : 'seconds')}, boss.`,
      actionTaken: `Timer armed: ${amount} ${unit}`,
      newTimer: {
        seconds: totalSeconds,
        label: `${amount} ${isMinute ? 'min' : 'sec'} timer`,
      },
      status: 'success',
    };
  }

  // 13. Volume Voice Commands
  if (command.includes('volume up') || command.includes('louder')) {
    return {
      speechResponse: "Increasing volume boss.",
      actionTaken: "Volume increased",
      volumeChange: 'up',
      status: 'info',
    };
  }
  if (command.includes('volume down') || command.includes('quieter') || command.includes('lower volume')) {
    return {
      speechResponse: "Decreasing volume boss.",
      actionTaken: "Volume decreased",
      volumeChange: 'down',
      status: 'info',
    };
  }
  if (command === 'mute' || command.includes('mute audio')) {
    return {
      speechResponse: "Muting speech output boss.",
      actionTaken: "Audio muted",
      volumeChange: 'mute',
      status: 'info',
    };
  }
  if (command === 'unmute' || command.includes('unmute audio')) {
    return {
      speechResponse: "Speech output unmuted boss.",
      actionTaken: "Audio unmuted",
      volumeChange: 'unmute',
      status: 'info',
    };
  }

  // 14. Time & Date
  if (command === 'time' || command === 'what is the time' || command === "what's the time" || command.includes('what time is it')) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return {
      speechResponse: `The time is currently ${timeStr}, boss.`,
      actionTaken: "Reported current time",
      status: 'info',
    };
  }

  if (command === 'date' || command === 'what is the date' || command === "what's today's date" || command.includes('what day is it')) {
    const now = new Date();
    const dateStr = now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    return {
      speechResponse: `Today is ${dateStr}, boss.`,
      actionTaken: "Reported current date",
      status: 'info',
    };
  }

  // 15. Help query
  if (command === 'help' || command === 'what can you do') {
    return {
      speechResponse: "I am Jervis, boss. You can talk freely to me about anything, or command me to open YouTube, Google, ChatGPT, WhatsApp, play music, or set timers.",
      actionTaken: "Displayed capability manual",
      status: 'info',
    };
  }

  // 16. Universal Conversational AI Trigger:
  // Instead of static "Command not recognized", route to Gemini 3.8 Flash!
  // This enables Jervis to converse naturally about ANY topic!
  return {
    speechResponse: "Thinking...",
    actionTaken: "Conversing with Jervis AI",
    isAiConversation: true,
    status: 'info',
  };
}
