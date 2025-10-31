import { NextRequest } from "next/server";
import { questStages } from "@/lib/quest-stages";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "deepseek/deepseek-chat";

export async function POST(request: NextRequest) {
  try {
    const { stageId, clearedStageIds = [], learnerNotes } = (await request.json()) as {
      stageId?: string;
      clearedStageIds?: string[];
      learnerNotes?: string;
    };

    if (!stageId || typeof stageId !== "string") {
      return Response.json(
        { error: "Missing stageId. Provide the quest stage identifier you want guidance for." },
        { status: 400 }
      );
    }

    const stage = questStages.find((item) => item.id === stageId);

    if (!stage) {
      return Response.json(
        { error: `No quest stage found for id "${stageId}".` },
        { status: 404 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return Response.json(
        {
          error:
            "OPENROUTER_API_KEY is not configured. Add it to your environment before requesting stage guidance.",
        },
        { status: 500 }
      );
    }

    const referer = process.env.NEXT_PUBLIC_APP_BASE_URL ?? "http://localhost:3000";

    const clearedTitles = questStages
      .filter((item) => clearedStageIds.includes(item.id))
      .map((item) => item.title);

    const stageSummary = `Stage: ${stage.title}
Concept: ${stage.concept}
Question: ${stage.question}
Practice quest: ${stage.challenge}
Logic flow:
- ${stage.logicFlow.join("\n- ")}
Artifact: ${stage.artifact.name} — ${stage.artifact.description}
Mentor format instructions: ${stage.mentorPrompt}`;

    const learnerContext = clearedTitles.length
      ? `Learner already cleared: ${clearedTitles.join(", ")}.`
      : "Learner has not cleared any previous stages yet.";

    const optionalNotes = learnerNotes?.trim() ? `Learner notes: ${learnerNotes.trim()}` : "";

    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": referer,
        "X-Title": "PyDantic Quest Mentor",
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: [
          {
            role: "system",
            content:
              "You are the Lorekeeper Mentor guiding creators through the PyDantic Quest. Respond with energetic, expert coaching that is concise, practical, and creator-friendly. Always honour the requested response structure and stay under 150 words.",
          },
          {
            role: "user",
            content: `${stageSummary}\n\n${learnerContext}${optionalNotes ? `\n${optionalNotes}` : ""}`,
          },
        ],
      }),
    });

    const payload = await response.json();

    if (!response.ok) {
      const errorMessage =
        payload?.error?.message ?? payload?.message ?? "OpenRouter responded with an error.";
      return Response.json({ error: errorMessage }, { status: response.status });
    }

    const message =
      payload?.choices?.[0]?.message?.content ??
      payload?.data?.[0]?.content ??
      "The mentor did not return any content.";
    return Response.json({ stageId: stage.id, message });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected error calling the mentor service.";
    return Response.json({ error: message }, { status: 500 });
  }
}
