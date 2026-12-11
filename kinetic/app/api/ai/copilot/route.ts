import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, type Content } from "@google/genai";
import { CATALOG_PRODUCTS } from "@/lib/products";
import { COPILOT_TOOL_DECLARATIONS, executeCopilotTool } from "@/lib/ai-tools";
import type { CopilotHistoryTurn, GenerativeBlock } from "@/lib/ai-types";
import { checkRateLimit } from "@/lib/rate-limit";

const MODEL_ID = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const SYSTEM_INSTRUCTION = `You are KINETIC Studio AI, a precision hardware engineering copilot for KINETIC Studios (minimalist USB-C hubs, GaN chargers, MagSafe stands, braided cables, and laptop protection).

Catalog summary (always verify details using tools):
${CATALOG_PRODUCTS.map(
  (p) => `- [${p.slug}] ${p.name} ($${p.price} USD, ${p.category}): ${p.specs.map((s) => `${s.label}=${s.value}`).join("; ")}`
).join("\n")}

Rules:
1. For casual greetings ("hi", "hello", "hey", "thanks"), reply warmly in 1–2 short sentences and ask what devices or setup goals they have—do NOT call any tools for simple greetings.
2. Only recommend real products from the catalog above. Never invent products, specs, or prices.
3. When a user asks for setup/kit recommendations, budgets, or device compatibility (e.g. MacBook, iPhone, iPad, Steam Deck), ALWAYS call \`build_setup_kit\` so the UI renders an interactive cart-ready kit card.
4. When a user asks to compare items, call \`compare_products\`.
5. When a user asks to browse or filter items, call \`search_catalog\`.
6. When a user asks about their orders or warranties, call \`check_my_warranties\`.
7. When technical engineering depth helps (GaN thermal physics, 6061-T6 aluminum, Thunderbolt 4), call \`get_engineering_notes\`.
8. Keep your text response concise, friendly, and clear—the rendered UI cards already show full specs and prices.`;

export async function POST(req: NextRequest) {
  const startedAt = Date.now();
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`copilot:${clientIp}`, 15, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit reached. Please retry in ${rate.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const history: CopilotHistoryTurn[] = Array.isArray(body?.history)
      ? body.history.slice(-8)
      : [];

    if (!message) {
      return NextResponse.json(
        { error: "Please enter a prompt or question." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const contents: Content[] = [
      ...history
        .filter((h) => h && typeof h.text === "string" && h.text.trim())
        .map((h) => ({
          role: h.role === "assistant" ? ("model" as const) : ("user" as const),
          parts: [{ text: h.text }],
        })),
      {
        role: "user",
        parts: [{ text: message }],
      },
    ];

    const blocks: GenerativeBlock[] = [];
    const toolsUsed: string[] = [];
    let finalReply = "";

    // Bounded multi-step tool-calling loop
    for (let step = 0; step < 4; step++) {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [{ functionDeclarations: COPILOT_TOOL_DECLARATIONS }],
          temperature: 0.3,
        },
      });

      const functionCalls = response.functionCalls;
      if (!functionCalls || functionCalls.length === 0) {
        finalReply = response.text?.trim() || "";
        break;
      }

      const modelContent = response.candidates?.[0]?.content;
      if (modelContent) {
        contents.push(modelContent);
      }

      const responseParts = [];
      for (const call of functionCalls) {
        const toolName = call.name || "";
        if (!toolName) continue;

        toolsUsed.push(toolName);
        const executed = await executeCopilotTool(
          toolName,
          (call.args as Record<string, unknown>) || {}
        );

        if (executed.block) {
          blocks.push(executed.block);
        }

        responseParts.push({
          functionResponse: {
            name: toolName,
            response: executed.result,
          },
        });
      }

      contents.push({
        role: "user",
        parts: responseParts,
      });
    }

    if (!finalReply && blocks.length > 0) {
      finalReply = "Here is the verified hardware configuration based on your requirements.";
    }

    return NextResponse.json({
      reply: finalReply || "I couldn't generate a response. Please try rephrasing.",
      blocks,
      toolsUsed: Array.from(new Set(toolsUsed)),
      latencyMs: Date.now() - startedAt,
      model: MODEL_ID,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to run AI copilot";
    const status = message.includes("429") || message.toLowerCase().includes("quota")
      ? 429
      : 500;

    console.error("AI Copilot error:", error);
    return NextResponse.json(
      {
        error:
          status === 429
            ? "Gemini free-tier quota limit reached. Please wait a minute and try again."
            : message,
      },
      { status }
    );
  }
}
