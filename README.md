# 🤖 AI Chatbot

A production-ready AI chatbot powered by Claude (Anthropic), built with Node.js + Express. Deployable on Render in minutes.

## Features

- ✅ Streaming responses (real-time text)
- ✅ Multi-turn conversation memory
- ✅ Beautiful, responsive UI
- ✅ Customizable system prompt
- ✅ One-click Render deployment

---

## 🚀 Deploy to Render

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial chatbot"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### Step 2 — Create a Render Web Service

1. Go to [https://render.com](https://render.com) and sign in
2. Click **New → Web Service**
3. Connect your GitHub repo
4. Render will auto-detect the settings from `render.yaml`

### Step 3 — Set Environment Variables

In the Render dashboard → **Environment**:

| Key | Value |
|-----|-------|
| `ANTHROPIC_API_KEY` | Your key from [console.anthropic.com](https://console.anthropic.com) |
| `SYSTEM_PROMPT` | *(Optional)* Custom personality for your bot |

### Step 4 — Deploy

Click **Deploy**. Your chatbot will be live at `https://your-app-name.onrender.com` 🎉

---

## 🛠 Run Locally

```bash
# Install dependencies
npm install

# Copy env file and add your API key
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# Start the server
npm start        # production
npm run dev      # with auto-reload (nodemon)
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🎨 Customization

### Change the bot's personality

Set `SYSTEM_PROMPT` in your `.env` or Render environment:

```
SYSTEM_PROMPT=You are a customer support agent for AcmeCorp. Be professional and helpful. Only answer questions about our products.
```

### Change the UI title / branding

Edit `public/index.html` — search for `"AI Assistant"` and replace with your brand name.

---

## 📁 Project Structure

```
├── server.js          # Express server + Claude API integration
├── public/
│   └── index.html     # Frontend UI (single file)
├── package.json
├── render.yaml        # Render deployment config
├── .env.example       # Environment variable template
└── .gitignore
```

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Chatbot UI |
| `/api/chat` | POST | Send messages, streams response |
| `/api/health` | GET | Health check |
