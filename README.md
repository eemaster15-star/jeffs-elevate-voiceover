# Jeff's Elevate Voiceover Studio

A web app for generating AI voiceovers using the [Elevate Labs API](https://public-api.elevate.uno/v2/integration) (ElevenLabs TTS).

## What it does

- Convert text scripts to speech with ElevenLabs voices
- Choose model: Standard, V3 (emotion tags), Turbo, Flash, or Batman
- Auto-pause presets for audiobooks, learning content, and meditation
- Live generation status with audio preview and download
- Task history and API usage dashboard

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure your API key

Copy the example env file and add your Elevate API key:

```bash
copy .env.example .env.local
```

Edit `.env.local`:

```env
ELEVATE_API_KEY=elv_your_actual_key_here
ELEVATE_DEFAULT_VOICE_ID=optional_default_voice_id
```

Get your API key from [elevate.uno/dashboard/api](https://elevate.uno/dashboard/api).

Voice IDs come from your [Elevate dashboard](https://elevate.uno/dashboard) — these are ElevenLabs voice IDs routed through Elevate.

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Generate your first voiceover

1. Paste your script in the text area
2. Enter your Voice ID from the Elevate dashboard
3. Pick a model (Standard is the default multilingual ElevenLabs model)
4. Click **Generate Voiceover**
5. Wait ~5 seconds, then preview or download the MP3

## Production build

```bash
npm run build
npm start
```

Deploy to Vercel, Railway, or any Node.js host. Set `ELEVATE_API_KEY` as an environment variable in your hosting dashboard — never expose it in the browser (this app keeps the key server-side).

## API reference

| Action | Endpoint |
|--------|----------|
| Create TTS | `POST /v2/media` with `type: "tts"` |
| Check status | `GET /v2/media/{id}?type=tts` |
| List tasks | `GET /v2/media/tasks?type=tts` |
| Usage limits | `GET /v2/media/usage` |

Docs: [Integration guide](https://public-api.elevate.uno/v2/integration) · [Swagger UI](https://public-api.elevate.uno/docs)

## Project structure

```
src/
├── app/
│   ├── api/tts/route.ts   # Server-side proxy to Elevate API
│   ├── page.tsx           # Main page
│   └── layout.tsx
├── components/
│   ├── Studio.tsx         # Main layout
│   ├── TTSForm.tsx        # Generation form
│   ├── TaskHistory.tsx    # Recent tasks
│   └── UsagePanel.tsx     # API status & limits
└── lib/
    ├── elevate-api.ts     # Elevate API client
    └── types.ts           # Shared types
```

## Troubleshooting

| Error | Fix |
|-------|-----|
| `ELEVATE_API_KEY is not configured` | Add key to `.env.local` and restart dev server |
| `UNAUTHORIZED` | Check your API key is valid |
| `RATE_LIMIT_EXCEEDED` | Wait for slots to free up; check usage panel |
| Invalid voice ID | Use a voice ID from your Elevate dashboard |
