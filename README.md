# AI CHATBOT PROJECT

A beginner-friendly AI chatbot project built with **HTML, CSS, JavaScript and React**.

## Features
- React-based chat interface
- Real AI responses through Google Gemini API
- Multiple conversations, chat history saved in browser localStorage
- Create and delete chats
- Dark / light theme
- Suggested prompts, loading indicator and copy answer
- Responsive layout for desktop and mobile

## Run in VS Code (no Node.js / npm / Vite required)
1. Extract the ZIP file.
2. Open the `Nova-AI-Chatbot` folder in VS Code.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html` and choose **Open with Live Server**.
5. Your browser will open the project (usually at `http://127.0.0.1:5500`).

> Internet is required because React and Babel are loaded from CDN.

## Connect Gemini
1. Create a Gemini API key from Google AI Studio: https://aistudio.google.com/app/apikey
2. Open the chatbot and click the gear icon / API settings.
3. Paste your API key. Default model is `gemini-3.5-flash-lite`.
4. Save settings and send a message.

If the model is unavailable for your API key, check the current model names available in Google AI Studio and replace the model field in API settings.

## Important security note
This is a learning/demo frontend. The API key is held in browser memory for the current tab and is sent directly to Google's API. A browser-only app cannot keep an API key secret from its user. Do not deploy this publicly with a private/production key. For a public production app, add a backend or serverless function to protect the key.

## Project structure
```text
AI-CHATBOT-PROJECT/
├── index.html
├── style.css
├── app.js
└── README.md
```

## Skills used
- HTML: semantic page shell and app entry point
- CSS: responsive layout, theme, chat UI and modal
- JavaScript: state updates, fetch API, localStorage, events
- React: components, hooks (`useState`, `useEffect`, `useRef`), rendering lists and conditional UI
