 PaidGPT 🤖

PaidGPT is a modern AI-powered web application built using the MERN Stack.  
It provides an intelligent AI chatbot experience along with AI image generation features in a clean and user-friendly interface.

Users can chat with AI, generate creative images, manage conversations, and enjoy a fast and responsive experience across all devices.

---

## 🚀 Features

- 💬 AI Chatbot
- 🎨 AI Image Generation
- 🔐 User Authentication & Authorization
- 🌙 Modern Responsive UI
- ⚡ Fast & Smooth Performance
- 📱 Mobile Friendly Design
- 🗂️ Chat History Management
- ☁️ MERN Stack Architecture
- 🔒 Secure Backend APIs

---

## 🛠️ Tech Stack

### Frontend
- React.js
- CSS3
- JavaScript
- Axios

### Backend
- Node.js
- Express.js

### Database
- MongoDB

### Authentication
- JWT Authentication

---

## 📂 Project Structure

```bash
PaidGPT/
│
├── client/          # Frontend React Application
├── server/          # Backend Express Server
└── README.md

---

## Day 2 Backend (Express server)

A small Express server lives in `server/`. It runs in **demo mode** when no API key is set, so it can be tested without any secret.

### Run the server

```bash
cd server
cp .env.example .env   # then edit .env locally if needed - never commit .env
npm install
npm start              # http://localhost:5000
```

With Node's watch mode: `npm run dev`

### Endpoints

- `GET /api/health` - returns `{ ok: true, demoMode }`
- `POST /api/chat` - body `{ "message": "...", "userId": "demo-user" }`, returns a demo reply and remaining credits
- `POST /api/image` - body `{ "prompt": "...", "userId": "demo-user" }`, returns a placeholder image URL and remaining credits

Try it:

```bash
curl http://localhost:5000/api/health
curl -X POST http://localhost:5000/api/chat -H "Content-Type: application/json" -d '{"message":"hello"}'
```

### Learning points

- **Secrets stay on the server:** API keys are loaded from `server/.env` with dotenv. `.env.example` shows the shape without any real key, and `.gitignore` keeps `.env` out of git.
- **CORS:** the browser client runs on a different origin, so the server allows the configured `CLIENT_ORIGIN` (default `http://localhost:5173`).
- **Credits are checked on the server:** each chat/image request checks and deducts one credit server-side and returns `402` when out of credits. The current store is in-memory for this stage.
- **Demo mode:** with no `OPENAI_API_KEY`, endpoints answer with demo data. Wiring the real provider call is the next stage.

### Next stage note

Connecting the frontend in `client/` to this server (keeping the theme/design exactly the same) is planned for the next stage, after this backend is merged.

---

## Day 3: Frontend connected to backend

The chatbox now sends prompts to the local server instead of using only local demo replies:

- Text mode sends `POST /api/chat` with `{ message }`.
- Image mode sends `POST /api/image` with `{ prompt, style, size }`.
- Credits shown in the UI are updated from the server response (`creditsRemaining`).
- A loading state is shown while the server responds.
- If the server is offline, a clear error message is shown and the built-in demo fallback reply is used instead.
- No API key is stored in the frontend. The Vite dev server proxies `/api` to `http://localhost:5000` (see `client/vite.config.js`).

### How to run (Day 3)

Open two terminals.

Terminal 1 — start the backend (demo mode, no API key needed):

```bash
cd server
npm install
npm run dev
```

The server listens on http://localhost:5000 — check http://localhost:5000/api/health.

Terminal 2 — start the frontend:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173, send a chat message or switch to image mode and generate an image. If you stop the server, the UI shows the offline error and the demo fallback note instead of failing silently.
