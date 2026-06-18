"use client";

import { MediaTask, TTSModelId, TTS_MODELS, AUTO_PAUSE_PRESETS } from "@/lib/types";
import { useCallback, useEffect, useState } from "react";

interface TTSFormProps {
  defaultVoiceId: string;
  onGenerated: (task: MediaTask) => void;
}

type GenerationState = "idle" | "creating" | "polling" | "completed" | "failed";

export default function TTSForm({ defaultVoiceId, onGenerated }: TTSFormProps) {
  const [prompt, setPrompt] = useState("");
  const [voiceId, setVoiceId] = useState(defaultVoiceId);
  const [modelId, setModelId] = useState<TTSModelId>("standard");
  const [pausePreset, setPausePreset] = useState(0);
  const [state, setState] = useState<GenerationState>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [currentTask, setCurrentTask] = useState<MediaTask | null>(null);

  useEffect(() => {
    if (defaultVoiceId) setVoiceId(defaultVoiceId);
  }, [defaultVoiceId]);

  const pollTask = useCallback(async (taskId: number) => {
    setState("polling");
    setStatusMessage("Generating audio…");

    for (let i = 0; i < 60; i++) {
      const res = await fetch(`/api/tts?taskId=${taskId}&type=tts`);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error?.message ?? "Failed to check status");
      }

      const task: MediaTask = data.data;
      setCurrentTask(task);
      setStatusMessage(
        task.status === "queued"
          ? "Queued — waiting for a slot…"
          : task.status === "processing"
            ? "Processing your voiceover…"
            : task.status
      );

      if (task.status === "completed") {
        setResultUrl(task.result_url ?? "");
        setState("completed");
        onGenerated(task);
        return;
      }

      if (task.status === "failed") {
        throw new Error(task.error ?? "Generation failed");
      }

      await new Promise((r) => setTimeout(r, 5000));
    }

    throw new Error("Generation timed out. Check task history for the result.");
  }, [onGenerated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResultUrl("");
    setCurrentTask(null);

    const preset = AUTO_PAUSE_PRESETS[pausePreset];

    try {
      setState("creating");
      setStatusMessage("Creating task…");

      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          voice_id: voiceId,
          model_id: modelId,
          auto_pause_enabled: preset.enabled,
          auto_pause_duration: preset.duration,
          auto_pause_frequency: preset.frequency,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error?.message ?? "Failed to create task");
      }

      await pollTask(data.data.id);
    } catch (err) {
      setState("failed");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  const isLoading = state === "creating" || state === "polling";
  const charCount = prompt.length;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="prompt" className="mb-2 block text-sm font-medium text-zinc-300">
          Script
        </label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter the text you want converted to speech…

Tip: With the V3 model, use [excited] or [whisper] emotion tags."
          rows={8}
          required
          className="w-full resize-y rounded-xl border border-card-border bg-background px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted"
        />
        <p className="mt-1.5 text-right text-xs text-muted">{charCount.toLocaleString()} characters</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="voiceId" className="mb-2 block text-sm font-medium text-zinc-300">
            Voice ID
          </label>
          <input
            id="voiceId"
            type="text"
            value={voiceId}
            onChange={(e) => setVoiceId(e.target.value)}
            placeholder="Your ElevenLabs voice ID"
            required
            className="w-full rounded-xl border border-card-border bg-background px-4 py-2.5 font-mono text-sm text-foreground placeholder:text-muted"
          />
          <p className="mt-1.5 text-xs text-muted">
            Find voice IDs in your{" "}
            <a
              href="https://elevate.uno/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:text-accent-hover underline"
            >
              Elevate dashboard
            </a>
          </p>
        </div>

        <div>
          <label htmlFor="modelId" className="mb-2 block text-sm font-medium text-zinc-300">
            Model
          </label>
          <select
            id="modelId"
            value={modelId}
            onChange={(e) => setModelId(e.target.value as TTSModelId)}
            className="w-full rounded-xl border border-card-border bg-background px-4 py-2.5 text-sm text-foreground"
          >
            {TTS_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label} — {m.description}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="pausePreset" className="mb-2 block text-sm font-medium text-zinc-300">
          Auto-pause between chunks
        </label>
        <select
          id="pausePreset"
          value={pausePreset}
          onChange={(e) => setPausePreset(Number(e.target.value))}
          className="w-full rounded-xl border border-card-border bg-background px-4 py-2.5 text-sm text-foreground"
        >
          {AUTO_PAUSE_PRESETS.map((p, i) => (
            <option key={p.label} value={i}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="flex items-center gap-3 rounded-xl border border-accent/30 bg-accent-muted px-4 py-3 text-sm text-indigo-200">
          <span className="inline-block h-4 w-4 animate-spin-slow rounded-full border-2 border-accent border-t-transparent" />
          {statusMessage}
          {currentTask && (
            <span className="ml-auto font-mono text-xs text-muted">Task #{currentTask.id}</span>
          )}
        </div>
      )}

      {state === "completed" && resultUrl && (
        <div className="rounded-xl border border-success/30 bg-success/10 p-4">
          <p className="mb-3 text-sm font-medium text-green-300">Voiceover ready</p>
          <audio controls src={resultUrl} className="mb-3 w-full" />
          <a
            href={resultUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-success/20 px-4 py-2 text-sm font-medium text-green-300 transition hover:bg-success/30"
          >
            Download MP3
          </a>
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading || !prompt.trim() || !voiceId.trim()}
        className="w-full rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Generating…" : "Generate Voiceover"}
      </button>
    </form>
  );
}
