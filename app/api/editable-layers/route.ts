import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const imageBetaAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: "v1beta",
      httpOptions: {
        timeout: 300_000,
        headers: { "User-Agent": "aistudio-build" },
      },
    });

    const interaction = await imageBetaAi.interactions.create({
      model: "gemini-nano-banana-3",
      input: prompt,
      generation_config: {
        image_config: { task: "svg_layering" },
        thinking_level: "medium",
      },
      store: false,
    });

    let svgData = "";
    let pngData = "";
    let mimeType = "image/svg+xml";

    for (const step of interaction.steps ?? []) {
      if (step.type === "model_output") {
        for (const block of step.content ?? []) {
          if (block.type === "image" && block.data) {
            if (block.mime_type === "image/svg+xml" || block.mime_type?.includes("svg")) {
              svgData = Buffer.from(block.data, "base64").toString("utf-8");
            } else {
              pngData = `data:${block.mime_type || "image/png"};base64,${block.data}`;
            }
          }
        }
      }
    }

    // Fallback if output_image or text contains svg
    if (!svgData && interaction.output_text) {
      const match = interaction.output_text.match(/<svg[\s\S]*<\/svg>/i);
      if (match) {
        svgData = match[0];
      }
    }

    if (!svgData && !pngData) {
      return NextResponse.json(
        { error: "No SVG or image layers were returned by the model." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, svg: svgData, preview: pngData });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to generate editable SVG layers";
    console.error("Editable Layers API error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
