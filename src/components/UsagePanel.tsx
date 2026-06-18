"use client";

import { UsageData } from "@/lib/types";
import { useEffect, useState } from "react";

function UsageBar({ label, used, limit }: { label: string; used?: number; limit?: number }) {
  if (used === undefined || limit === undefined) return null;
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;

  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-zinc-400">{label}</span>
        <span className="font-mono text-muted">
          {used}/{limit}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function UsagePanel() {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [health, setHealth] = useState<string>("checking");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [usageRes, healthRes] = await Promise.all([
          fetch("/api/tts?action=usage"),
          fetch("/api/tts?action=health"),
        ]);

        const usageData = await usageRes.json();
        const healthData = await healthRes.json();

        if (usageData.success) {
          setUsage(usageData.data);
        }

        if (healthData.success) {
          const h = healthData.data;
          const status = Array.isArray(h)
            ? h.every((x) => x.status === "ok" || x.status === "healthy")
              ? "online"
              : "degraded"
            : h?.status === "ok" || h?.status === "healthy"
              ? "online"
              : "degraded";
          setHealth(status);
        } else {
          setHealth("unknown");
        }
      } catch {
        setError("Could not load usage data");
        setHealth("offline");
      }
    }

    load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">API Status</h2>
        <span
          className={`flex items-center gap-1.5 text-xs font-medium ${
            health === "online"
              ? "text-green-400"
              : health === "degraded"
                ? "text-amber-400"
                : "text-red-400"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              health === "online"
                ? "bg-success animate-pulse-ring"
                : health === "degraded"
                  ? "bg-warning"
                  : "bg-error"
            }`}
          />
          {health === "online" ? "All systems online" : health === "degraded" ? "Degraded" : "Offline"}
        </span>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {usage && (
        <div className="space-y-3">
          {usage.tts?.concurrent && (
            <UsageBar label="TTS concurrent slots" used={usage.tts.concurrent.used} limit={usage.tts.concurrent.limit} />
          )}
          {usage.image?.hourly && (
            <UsageBar label="Image hourly" used={usage.image.hourly.used} limit={usage.image.hourly.limit} />
          )}
          {usage.video?.hourly && (
            <UsageBar label="Video hourly" used={usage.video.hourly.used} limit={usage.video.hourly.limit} />
          )}
        </div>
      )}

      <p className="text-xs text-muted leading-relaxed">
        Powered by{" "}
        <a href="https://elevate.uno" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
          Elevate Labs
        </a>{" "}
        · ElevenLabs TTS via{" "}
        <a
          href="https://public-api.elevate.uno/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:underline"
        >
          v2 API
        </a>
      </p>
    </div>
  );
}
