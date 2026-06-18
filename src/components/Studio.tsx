"use client";

import TaskHistory from "@/components/TaskHistory";
import TTSForm from "@/components/TTSForm";
import UsagePanel from "@/components/UsagePanel";
import { useState } from "react";

interface StudioProps {
  defaultVoiceId: string;
}

export default function Studio({ defaultVoiceId }: StudioProps) {
  const [historyKey, setHistoryKey] = useState(0);

  const handleGenerated = () => {
    setHistoryKey((k) => k + 1);
  };

  return (
    <div className="gradient-bg min-h-screen">
      <header className="border-b border-card-border/60">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Jeff&apos;s Elevate Voiceover Studio
          </h1>
          <p className="mt-0.5 text-sm text-muted">
            ElevenLabs-powered text-to-speech via Elevate Labs API
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="glass-card rounded-2xl p-6 sm:p-8">
              <h2 className="mb-6 text-lg font-semibold">Create Voiceover</h2>
              <TTSForm defaultVoiceId={defaultVoiceId} onGenerated={handleGenerated} />
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <UsagePanel />
            </div>

            <div className="glass-card rounded-2xl p-6">
              <TaskHistory key={historyKey} />
            </div>
          </div>
        </div>

        <section className="mt-10 glass-card rounded-2xl p-6 sm:p-8">
          <h2 className="mb-4 text-lg font-semibold">Quick API Reference</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">Create TTS</p>
              <pre className="overflow-x-auto rounded-xl bg-background p-4 font-mono text-xs leading-relaxed text-zinc-400">
{`POST /v2/media
Authorization: Bearer YOUR_API_KEY

{
  "type": "tts",
  "prompt": "Hello world",
  "voice_id": "YOUR_VOICE_ID",
  "model_id": "standard"
}`}
              </pre>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">Poll Status</p>
              <pre className="overflow-x-auto rounded-xl bg-background p-4 font-mono text-xs leading-relaxed text-zinc-400">
{`GET /v2/media/{id}?type=tts

Statuses: queued → processing
         → completed | failed

result_url = direct MP3 download`}
              </pre>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted">
            Full docs:{" "}
            <a
              href="https://public-api.elevate.uno/v2/integration"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              public-api.elevate.uno/v2/integration
            </a>{" "}
            ·{" "}
            <a
              href="https://public-api.elevate.uno/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              Swagger UI
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}
