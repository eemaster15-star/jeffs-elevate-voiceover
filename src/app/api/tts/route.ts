import { NextResponse } from "next/server";
import { createTTS, getHealth, getMediaTask, getUsage, listMediaTasks } from "@/lib/elevate-api";
import { CreateTTSRequest, MediaType } from "@/lib/types";

function handleError(error: unknown) {
  const message = error instanceof Error ? error.message : "An unexpected error occurred";
  const status = message.includes("ELEVATE_API_KEY") ? 503 : 500;
  return NextResponse.json({ success: false, error: { code: "SERVER_ERROR", message } }, { status });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateTTSRequest;

    if (!body.prompt?.trim()) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_REQUEST", message: "Prompt is required" } },
        { status: 400 }
      );
    }

    if (!body.voice_id?.trim()) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_REQUEST", message: "Voice ID is required" } },
        { status: 400 }
      );
    }

    const result = await createTTS({
      type: "tts",
      prompt: body.prompt.trim(),
      voice_id: body.voice_id.trim(),
      model_id: body.model_id ?? "standard",
      auto_pause_enabled: body.auto_pause_enabled ?? false,
      auto_pause_duration: body.auto_pause_duration,
      auto_pause_frequency: body.auto_pause_frequency,
    });

    if (!result.success) {
      const status =
        result.error.code === "UNAUTHORIZED"
          ? 401
          : result.error.code === "RATE_LIMIT_EXCEEDED"
            ? 429
            : result.error.code === "INVALID_REQUEST"
              ? 400
              : 502;
      return NextResponse.json(result, { status });
    }

    return NextResponse.json(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");

    if (action === "health") {
      const result = await getHealth();
      return NextResponse.json(result);
    }

    if (action === "usage") {
      const result = await getUsage();
      if (!result.success) {
        return NextResponse.json(result, { status: 502 });
      }
      return NextResponse.json(result);
    }

    if (action === "tasks") {
      const type = (searchParams.get("type") ?? "tts") as MediaType;
      const limit = Number(searchParams.get("limit") ?? 10);
      const offset = Number(searchParams.get("offset") ?? 0);
      const result = await listMediaTasks(type, limit, offset);
      if (!result.success) {
        return NextResponse.json(result, { status: 502 });
      }
      return NextResponse.json(result);
    }

    const taskId = searchParams.get("taskId");
    const type = (searchParams.get("type") ?? "tts") as MediaType;

    if (!taskId) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_REQUEST", message: "taskId is required" } },
        { status: 400 }
      );
    }

    const result = await getMediaTask(Number(taskId), type);
    if (!result.success) {
      const status = result.error.code === "TASK_NOT_FOUND" ? 404 : 502;
      return NextResponse.json(result, { status });
    }

    return NextResponse.json(result);
  } catch (error) {
    return handleError(error);
  }
}
