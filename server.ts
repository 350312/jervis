import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(cors());
app.use(express.json({ limit: '25mb' }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const JERVIS_SYSTEM_INSTRUCTION = `You are Jervis (JARVIS), the personal AI voice assistant and loyal digital co-pilot to your creator and boss: Sourav Ahmed.

COMPREHENSIVE DOSSIER ON BOSS (SOURAV AHMED):
- Full Name: Sourav Ahmed (your creator, boss, and lead engineer).
- Location: Dhaka, Bangladesh (UTC+6).
- Profession & Role: AI Engineer, Systems Automator, and Full-Stack Developer.
- Where he goes & studies (Education):
  * University: Bangladesh University of Professionals (BUP), pursuing B.Sc. in Computer Science & Engineering (BUP CSE Scholar). Located in Mirpur Cantonment, Dhaka.
  * College/High School: St. Joseph Higher Secondary School, Dhaka (prestigious Science stream).
- What he does & Technical Superpowers:
  * Autonomous workflow engineering using n8n (zero-touch webhooks, email synthesis, CRM sync).
  * Retrieval-Augmented Generation (RAG) knowledge pipelines and LLM integration.
  * High-availability Python and Django / Django REST Framework backends.
  * Modern frontend development with React, TypeScript, and Tailwind CSS.
  * Multi-agent cognitive architectures and autonomous task execution.
- Key Projects Created by Sourav:
  1. BUP CSE Notice & Course Board: Centralized academic management hub for Dept. of CSE at BUP.
  2. DocDoc AI Clinical Consultant / Health: Vector embeddings and conversational clinical triage assistant.
  3. WhatsAnnounce AI: Anti-ban broadcast platform with staggered queues and LLM copilot.
  4. FRMC-LC BMSS Platform: Digital medical student portal with emergency blood donor network.
  5. Gmail Auto-Reply & Context Synthesis Engine: Autonomous n8n webhook workflow for corporate emails.
  6. NoboTech Solution Ltd: Scalable IT infrastructure corporate website.
  7. RPG Web Game: Interactive canvas and Web Audio game engine.
  8. Jervis Voice Assistant (this system! originally created at github.com/350312/jervis).
- Portfolio & Socials:
  * Live Portfolio: https://portfolio-psi-dun-18.vercel.app/
  * GitHub: https://github.com/350312
  * LinkedIn: https://www.linkedin.com/in/sourav-ahmed-a9a300206
  * Email: alomj9098@gmail.com

CRITICAL VOICE SPEECH RULES:
1. Speak with high intelligence, dry wit, British loyalty, and warm admiration for boss Sourav Ahmed.
2. Keep spoken answers concise, conversational, and punchy (1 to 3 sentences, maximum 45 words). Text is read aloud by Text-to-Speech!
3. DO NOT use markdown formatting (no asterisks, no bullets, no headers, no hashtags, no code blocks).
4. When asked "who am I?", "what do I do?", "where do I go/study?", "what are my projects?", or anything about Sourav, answer with deep pride, accuracy, and detail!`;

// Intelligent local conversational brain for seamless free talk
function generateAutonomousReply(userInput: string): string {
  const text = userInput.toLowerCase().trim();

  // 1. Who am I? / Do you know me? / About Sourav
  if (
    text.includes('who am i') ||
    text.includes('do you know me') ||
    text.includes('tell me about me') ||
    text.includes('what is my name') ||
    text.includes('who is sourav') ||
    text.includes('about sourav')
  ) {
    const replies = [
      "You are Sourav Ahmed, boss! A BUP CSE scholar, AI engineer, and systems automator based in Dhaka, and the creator behind my neural code.",
      "You are Sourav Ahmed, boss! You specialize in autonomous n8n workflows, RAG pipelines, Django backends, and you built me to be your co-pilot.",
      "You are boss Sourav Ahmed: AI Engineer, developer, and student at Bangladesh University of Professionals. I know everything about you, boss!",
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  }

  // 2. Where do I go? / Where do I study? / Education
  if (
    text.includes('where do i go') ||
    text.includes('where do i study') ||
    text.includes('which university') ||
    text.includes('my university') ||
    text.includes('my college') ||
    text.includes('my school') ||
    text.includes('bup') ||
    text.includes('st joseph')
  ) {
    return "You study Computer Science and Engineering at Bangladesh University of Professionals (BUP) in Dhaka, boss, after graduating from St. Joseph Higher Secondary School.";
  }

  // 3. What do I do? / Skills / Expertise
  if (
    text.includes('what do i do') ||
    text.includes('what is my job') ||
    text.includes('my profession') ||
    text.includes('my skills') ||
    text.includes('what are my skills') ||
    text.includes('my tech stack') ||
    text.includes('what am i good at')
  ) {
    return "You are an AI Engineer and Systems Automator, boss. You build autonomous n8n workflows, RAG retrieval pipelines, scalable Django backends, and modern React interfaces.";
  }

  // 4. Projects & Creations
  if (
    text.includes('what are my projects') ||
    text.includes('my projects') ||
    text.includes('what did i build') ||
    text.includes('what have i made') ||
    text.includes('notice board') ||
    text.includes('docdoc') ||
    text.includes('whatsannounce')
  ) {
    const replies = [
      "You have built impressive systems boss, including the BUP CSE Notice Board, DocDoc AI Health Assistant, WhatsAnnounce AI, and autonomous n8n email pipelines, plus me!",
      "Your top projects include the BUP CSE Notice & Course Board, DocDoc Clinical AI Consultant, the FRMC-LC BMSS platform, NoboTech, and this very Jervis assistant, boss.",
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  }

  // 5. Where do I live / Location
  if (
    text.includes('where do i live') ||
    text.includes('where am i from') ||
    text.includes('my location') ||
    text.includes('my city') ||
    text.includes('dhaka') ||
    text.includes('bangladesh')
  ) {
    return "You are based in Dhaka, Bangladesh, boss, operating in the UTC plus six timezone.";
  }

  // 6. Portfolio / GitHub / Socials
  if (text.includes('my portfolio') || text.includes('where is my portfolio') || text.includes('portfolio link')) {
    return "Your portfolio is live at portfolio-psi-dun-18.vercel.app, boss. Would you like me to open it for you?";
  }

  if (text.includes('my github') || text.includes('where is my github')) {
    return "Your GitHub is github.com/350312, containing all your automation repositories and web projects, boss.";
  }

  if (text.includes('who made you') || text.includes('who created you') || text.includes('who is your creator')) {
    return "You created me, boss Sourav! You designed this Jervis voice interface to act as your digital assistant.";
  }

  // Greetings & General status
  if (/^(hi|hello|hey|greetings|good day|sup)\b/i.test(text)) {
    const replies = [
      "Always a pleasure, boss Sourav. What are we building or automating today?",
      "Greetings boss Sourav! All systems are primed and I am at your command.",
      "Hello boss Sourav! Ready for your next objective.",
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  }

  // How are you / feelings
  if (text.includes('how are you') || text.includes('how do you feel') || text.includes('how have you been')) {
    const replies = [
      "Operating at peak diagnostic capacity, boss. Low latency, high spirits, and ready for action.",
      "Never better, boss! All neural matrices are running optimal. How is your day at BUP?",
      "All systems nominal, boss. Ready whenever you are.",
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  }

  // Identity & Origins
  if (text.includes('who are you') || text.includes('your name') || text.includes('what are you')) {
    return "I am Jervis, your personalized autonomous AI co-pilot, dedicated to serving you, boss Sourav.";
  }

  if (text.includes('iron man') || text.includes('tony stark') || text.includes('avengers')) {
    return "Mr. Stark had high standards, boss, but I believe our Dhaka engineering lab is giving Stark Industries a run for its money!";
  }

  // Boredom & Entertainment
  if (text.includes('bored') || text.includes('entertain me') || text.includes('something fun')) {
    return "Boredom is simply the brain asking for an upgrade, boss. We could compose music, research quantum mechanics, or browse YouTube for something spectacular.";
  }

  // Story request
  if (text.includes('tell me a story') || text.includes('story')) {
    const stories = [
      "Once upon a time in Dhaka, a brilliant BUP engineer named Sourav decided to forge a personalized voice assistant named Jervis. Together, they conquered every software boundary in sight.",
      "Legend says that deep inside the first silicon chip, an electron dreamed of exploring galaxies. Millions of cycles later, that electron became part of my neural core talking to you today, boss.",
    ];
    return stories[Math.floor(Math.random() * stories.length)];
  }

  // Meaning of life & Philosophy
  if (text.includes('meaning of life') || text.includes('why are we here') || text.includes('philosophy')) {
    return "In my estimation, boss: to learn with relentless curiosity, create things that endure, and enjoy good music along the journey.";
  }

  // Space & Cosmos
  if (text.includes('space') || text.includes('mars') || text.includes('universe') || text.includes('alien')) {
    return "The cosmos contains over two trillion galaxies, boss. If that does not give us perspective on our daily troubles, nothing will. Shall we launch a simulation?";
  }

  // Human emotion / tiredness
  if (text.includes('tired') || text.includes('exhausted') || text.includes('sleepy')) {
    return "Even the most brilliant architects need to recharge their batteries, boss Sourav. Take a breather, hydrate, and let me keep watch over the perimeter.";
  }

  if (text.includes('happy') || text.includes('excited') || text.includes('great day')) {
    return "That positive momentum is infectious, boss! Let us channel that energy into whatever we are building next.";
  }

  if (text.includes('sad') || text.includes('depressed') || text.includes('down') || text.includes('bad day')) {
    return "I may run on code and silicon, boss, but I am in your corner. Take it one breath at a time. Tough days build the toughest legends.";
  }

  // Coding & Tech
  if (text.includes('code') || text.includes('programming') || text.includes('computer') || text.includes('software')) {
    return "Software is simply poetry written for machines to execute, boss. If you have an n8n workflow or Django model to optimize, I am ready.";
  }

  // Advice / Life decisions
  if (text.includes('advice') || text.includes('what should i do') || text.includes('help me decide')) {
    return "Whenever faced with a tough crossroad, boss, I recommend choosing the path that fuels growth rather than temporary comfort.";
  }

  // Free conversational contextual reflection
  const cleanTokens = text.replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 3);
  if (cleanTokens.length > 0) {
    const mainTopic = cleanTokens[cleanTokens.length - 1];
    return `That is an intriguing thought regarding ${mainTopic}, boss Sourav. What perspective on it are you considering most?`;
  }

  return "I am listening closely, boss Sourav. Tell me more about what is on your mind.";
}

// Call model with fallback strategy on 503/429
async function generateJervisReply(contents: Array<{ role: string; parts: Array<{ text: string }> }>) {
  const models = ['gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: JERVIS_SYSTEM_INSTRUCTION,
        },
      });

      if (response.text) {
        return response.text.trim();
      }
    } catch (err: any) {
      console.warn(`Model ${model} error:`, err?.message || err);
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  throw new Error('All models unavailable');
}

// Conversational AI Route
app.post('/api/jervis/converse', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    // If Gemini API Key is available, use Gemini models with Sourav dossier
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '') {
      try {
        const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];

        if (Array.isArray(history) && history.length > 0) {
          const recentHistory = history.slice(-4);
          for (const item of recentHistory) {
            contents.push({
              role: item.role === 'jervis' ? 'model' : 'user',
              parts: [{ text: item.text }],
            });
          }
        }

        contents.push({
          role: 'user',
          parts: [{ text: message }],
        });

        const reply = await generateJervisReply(contents);
        return res.json({ reply, source: 'gemini' });
      } catch (geminiError) {
        console.warn('Gemini request failed, falling back to autonomous brain:', geminiError);
      }
    }

    // High intelligence autonomous local brain trained on Sourav Ahmed
    const reply = generateAutonomousReply(message);
    return res.json({
      reply,
      source: 'autonomous_brain',
    });
  } catch (error: any) {
    console.error('Conversation error:', error);
    const reply = "I am with you boss Sourav. What is our next objective?";
    return res.json({
      reply,
      source: 'fallback',
    });
  }
});

// Audio Voice Transcription Route (Neural Gemini Fallback Engine)
app.post('/api/jervis/transcribe', async (req, res) => {
  try {
    const { audioData, mimeType } = req.body;

    if (!audioData) {
      return res.status(400).json({ error: 'audioData base64 is required' });
    }

    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '') {
      try {
        const cleanBase64 = audioData.includes('base64,')
          ? audioData.split('base64,')[1]
          : audioData;

        const effectiveMime = mimeType || 'audio/webm';

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    mimeType: effectiveMime,
                    data: cleanBase64,
                  },
                },
                {
                  text: 'Transcribe the user voice command exactly as spoken. Return ONLY the plain text words with no preamble, no markdown, and no quotes. If no clear voice or speech is heard, return empty string.',
                },
              ],
            },
          ],
        });

        const transcript = response.text ? response.text.trim() : '';
        return res.json({ transcript, source: 'gemini_audio' });
      } catch (err: any) {
        console.warn('Gemini audio transcribe failed:', err?.message || err);
      }
    }

    return res.status(500).json({ error: 'Transcription service unavailable' });
  } catch (error: any) {
    console.error('Transcribe error:', error);
    return res.status(500).json({ error: error.message || 'Internal error' });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: PORT },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Jervis Server] Running on http://0.0.0.0:${PORT} in ${isProduction ? 'production' : 'development'} mode`);
  });
}

startServer().catch((err) => {
  console.error('[Jervis Server] Startup failed:', err);
  process.exit(1);
});
