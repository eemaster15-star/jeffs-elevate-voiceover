import {
  ApiResponse,
  CreateTTSRequest,
  ELEVATE_BASE_URL,
  HealthStatus,
  MediaTask,
  MediaType,
  UsageData,
} from "./types";

function getApiKey(): string {
  const key = process.env.ELEVATE_API_KEY;
  if (!key) {
    throw new Error("ELEVATE_API_KEY is not configured. Add it to your .env.local file.");
  }
  return key;
}

async function elevateFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers: HeadersInit = {
    Authorization: `Bearer ${getApiKey()}`,
    "Content-Type": "application/json",
    ...options.headers,
  };

  const response = await fetch(`${ELEVATE_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const body = (await response.json()) as ApiResponse<T>;

  if (!response.ok && body.success === false) {
    return body;
  }

  if (!response.ok) {
    return {
      success: false,
      error: {
        code: "HTTP_ERROR",
        message: `Request failed with status ${response.status}`,
      },
    };
  }

  return body;
}

export async function createTTS(payload: CreateTTSRequest) {
  return elevateFetch<MediaTask>("/v2/media", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getMediaTask(taskId: number, type: MediaType) {
  return elevateFetch<MediaTask>(`/v2/media/${taskId}?type=${type}`);
}

export async function listMediaTasks(type: MediaType, limit = 10, offset = 0) {
  return elevateFetch<{ tasks: MediaTask[]; total: number }>(
    `/v2/media/tasks?type=${type}&limit=${limit}&offset=${offset}`
  );
}

export async function getUsage() {
  return elevateFetch<UsageData>("/v2/media/usage");
}

export async function getHealth(type = "all") {
  const response = await fetch(`${ELEVATE_BASE_URL}/v2/media/health?type=${type}`);
  return (await response.json()) as ApiResponse<HealthStatus | HealthStatus[]>;
}

export async function pollUntilComplete(
  taskId: number,
  type: MediaType,
  onProgress?: (task: MediaTask) => void,
  maxAttempts = 60,
  intervalMs = 5000
): Promise<MediaTask> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const result = await getMediaTask(taskId, type);

    if (!result.success) {
      throw new Error(result.error.message);
    }

    const task = result.data;
    onProgress?.(task);

    if (task.status === "completed" || task.status === "failed") {
      return task;
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error("Generation timed out. Try checking task history.");
}
