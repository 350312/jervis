# Jervis Voice Assistant (React)

A voice assistant and command hub ported from the original Python Jervis (`je.py` / `musiclibrary.py`) into a React + TypeScript application with Tailwind CSS.

## Features Ported & Enhanced

- **Speech Recognition (`speech_recognition` -> Web Speech API)**: Listens to your voice commands through the microphone in real time with interim results and noise tolerance.
- **Voice Synthesis (`pyttsx3` -> Web SpeechSynthesis)**: Speaks back to the user with adjustable speed, pitch, volume, and browser voice selection.
- **Core Command Protocols**:
  - `jervis`: Wakes the assistant ("Yes boss, how can I help you?")
  - `open google`: Navigates to Google
  - `open youtube`: Navigates to YouTube
  - `chatgpt`: Navigates to OpenAI ChatGPT
  - `facebook`: Navigates to Facebook
  - `whatsapp`: Navigates to WhatsApp Web
  - `play <song>`: Plays tracks from the music library (e.g., `galshun`, `playlist`)
  - `exit`: Puts Jervis on standby ("Goodbye boss!")
  - Extra protocols: `time`, `date`, `help`
- **Music Library Manager**: Includes original preset tracks (`galshun`, `playlist`) with support for adding custom songs and playing them in an embedded YouTube player or external window.
- **Holographic Arc Reactor HUD**: Animated central core with reactive audio frequency bars, rotating tech rings, and status tracking (Standby, Listening, Processing, Speaking).
- **Telemetry & Activity Feed**: Interactive log of all spoken commands, responses, and actions with audio replay buttons.
- **Keyboard Fallback**: Command prompt input for hands-free or quiet typing.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start development server:
   ```bash
   npm run dev
   ```
3. Open on `http://localhost:3000`.
