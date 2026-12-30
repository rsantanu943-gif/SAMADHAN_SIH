import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { text, questions } = await req.json();

    if (!text || !questions) {
      return NextResponse.json({ error: "Missing text or questions" }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const decisionsAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const result = await decisionsAi.decisions.create({
      model: "gemini-decision-2",
      input: text,
      questions: questions,
    });

    if (!result.answers || Object.keys(result.answers).length === 0) {
      const feedback = (result as { prompt_feedback?: { block_reason?: string } }).prompt_feedback;
      const reason = feedback?.block_reason
        ? `Request blocked by policy: ${feedback.block_reason}`
        : "No decision answers were returned by the model.";
      return NextResponse.json({ error: reason }, { status: 422 });
    }

    return NextResponse.json({ success: true, answers: result.answers });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to evaluate decisions";
    console.error("Decisions API error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
