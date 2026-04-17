import speech_recognition as sr
import webbrowser
import pyttsx3
import musiclibrary

recognizer = sr.Recognizer()
engine = pyttsx3.init()


def speak(text):
    engine.say(text)
    engine.runAndWait()


def listen():
    with sr.Microphone() as source:
        print("Listening...")
        recognizer.adjust_for_ambient_noise(source)
        audio = recognizer.listen(source)

    try:
        command = recognizer.recognize_google(audio)
        command = command.lower()
        print("You said:", command)
        return command

    except sr.UnknownValueError:
        speak("Sorry boss, I didn't catch that.")
        return ""

    except sr.RequestError:
        speak("Internet issue boss.")
        return ""


if __name__ == "__main__":
    speak("Hey boss, how may I help you?")

    while True:
        command = listen()

        if not command:
            continue

        if "jervis" in command:
            speak("Yes boss, how can I help you?")

        elif "open google" in command:
            speak("Opening Google")
            webbrowser.open("https://www.google.com")

        elif "open youtube" in command:
            speak("Opening YouTube")
            webbrowser.open("https://www.youtube.com")

        elif "chatgpt" in command:
            speak("Opening ChatGPT")
            webbrowser.open("https://chatgpt.com")

        elif "facebook" in command:
            speak("Opening Facebook")
            webbrowser.open("https://www.facebook.com/")

        elif "whatsapp" in command:
            speak("Opening WhatsApp")
            webbrowser.open("https://web.whatsapp.com/")

        elif command.startswith("play"):
            song = command.replace("play", "").strip().lower()
            found = False

            for key in musiclibrary.music:
                if key.lower() in song:
                    speak(f"Playing {key}")
                    webbrowser.open(musiclibrary.music[key])
                    found = True
                    break

            if not found:
                speak("Song not found boss.")

        elif "exit" in command:
            speak("Goodbye boss!")
            break

        else:
            speak("Command not recognized boss.")