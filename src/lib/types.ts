export const ELEVATE_BASE_URL = "https://public-api.elevate.uno";

export type MediaType = "tts" | "image" | "video";

export type MediaStatus = "queued" | "processing" | "completed" | "failed";

export type TTSModelId = "standard" | "v3" | "turbo" | "flash" | "Batman";

export interface MediaTask {
  id: number;
  type: MediaType;
  status: MediaStatus;
  prompt_preview?: string;
  result_url?: string;
  error?: string;
  created_at?: string;
  completed_at?: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface CreateTTSRequest {
  type: "tts";
  prompt: string;
  voice_id: string;
  model_id?: TTSModelId;
  auto_pause_enabled?: boolean;
  auto_pause_duration?: number;
  auto_pause_frequency?: number;
}

export interface UsageData {
  tts?: { concurrent?: { used: number; limit: number }; hourly?: { used: number; limit: number } };
  image?: { concurrent?: { used: number; limit: number }; hourly?: { used: number; limit: number } };
  video?: { concurrent?: { used: number; limit: number }; hourly?: { used: number; limit: number } };
}

export interface HealthStatus {
  status: string;
  type?: string;
}

export const TTS_MODELS: { id: TTSModelId; label: string; description: string }[] = [
  { id: "standard", label: "Standard", description: "Default multilingual ElevenLabs model" },
  { id: "v3", label: "V3", description: "Supports [emotion] tags in your script" },
  { id: "turbo", label: "Turbo", description: "Lower latency, great for quick previews" },
  { id: "flash", label: "Flash", description: "Fastest generation, lower latency" },
  { id: "Batman", label: "Batman", description: "Elevate self-hosted English-only engine" },
];

export const AUTO_PAUSE_PRESETS = [
  { label: "Off", enabled: false, duration: 0.5, frequency: 1 },
  { label: "Audiobook (1.5s)", enabled: true, duration: 1.5, frequency: 1 },
  { label: "Learning (5s)", enabled: true, duration: 5, frequency: 1 },
  { label: "Meditation (15s)", enabled: true, duration: 15, frequency: 1 },
];
