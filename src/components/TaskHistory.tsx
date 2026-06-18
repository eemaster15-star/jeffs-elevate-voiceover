"use client";

import { MediaTask } from "@/lib/types";
import { useCallback, useEffect, useState } from "react";

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    completed: "bg-success/20 text-green-300",
    processing: "bg-warning/20 text-amber-300",
    queued: "bg-accent-muted text-indigo-300",
    failed: "bg-error/20 text-red-300",
  };

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${colors[status] ?? "bg-zinc-800 text-zinc-400"}`}>
      {status}
    </span>
  );
}

export default function TaskHistory() {
  const [tasks, setTasks] = useState<MediaTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/tts?action=tasks&type=tts&limit=10");
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error?.message ?? "Failed to load tasks");
      }

      setTasks(data.data.tasks ?? data.data ?? []);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Recent Tasks</h2>
        <button
          onClick={fetchTasks}
          disabled={loading}
          className="text-xs text-muted transition hover:text-foreground disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="mb-3 text-sm text-red-400">{error}</p>
      )}

      {loading && tasks.length === 0 ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : tasks.length === 0 ? (
        <p className="text-sm text-muted">No tasks yet. Generate your first voiceover above.</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-start gap-3 rounded-xl border border-card-border bg-background/50 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <span className="font-mono text-xs text-muted">#{task.id}</span>
                  <StatusBadge status={task.status} />
                </div>
                <p className="truncate text-sm text-zinc-300">
                  {task.prompt_preview ?? "—"}
                </p>
                {task.created_at && (
                  <p className="mt-1 text-xs text-muted">
                    {new Date(task.created_at).toLocaleString()}
                  </p>
                )}
              </div>
              {task.status === "completed" && task.result_url && (
                <a
                  href={task.result_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-lg bg-accent-muted px-3 py-1.5 text-xs font-medium text-indigo-300 transition hover:bg-accent/25"
                >
                  Play
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
