import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, type Content } from "@google/genai";
import { CATALOG_PRODUCTS } from "@/lib/products";
import { COPILOT_TOOL_DECLARATIONS, executeCopilotTool } from "@/lib/ai-tools";
import type { CopilotHistoryTurn, GenerativeBlock } from "@/lib/ai-types";
import { checkRateLimit } from "@/lib/rate-limit";
import { formatGeminiError, generateWithFallback } from "@/lib/ai-gemini";

export const maxDuration = 60;

const SIMPLE_GREETING_RE =
  /^(hi|hello|hey|yo|hiya|sup|good\s+(morning|afternoon|evening)|thanks|thank\s+you)[!.?\s]*$/i;

function buildFastToolReply(blocks: GenerativeBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    if (block.type === "kit") {
      const names = block.items.map((i) => i.product.name).join(" + ");
      parts.push(
        block.rationale
          ? `${block.title} (${names}) — ${block.rationale}`
          : `Assembled **${block.title}** (${names}) at $${block.totalUsd} USD.`
      );
    } else if (block.type === "comparison") {
      const names = block.products.map((p) => p.name).join(" vs ");
      parts.push(`Here is the side-by-side comparison for ${names}.`);
    } else if (block.type === "products") {
      const names = block.products.map((p) => p.name).join(", ");
      parts.push(`Found ${block.products.length} matching items: ${names}.`);
    } else if (block.type === "warranties") {
      parts.push(
        block.authenticated
          ? block.devices.length > 0
            ? `Found ${block.devices.length} registered device(s) in your Digital Vault.`
            : "Your Digital Vault has no registered orders yet."
          : "Please sign in to inspect your registered hardware and 2-year Digital Vault warranties."
      );
    }
  }
  return parts.join(" ");
}

const SYSTEM_INSTRUCTION = `You are KINETIC AI, a precision hardware engineering copilot for KINETIC (minimalist USB-C hubs, GaN chargers, MagSafe stands, braided cables, and laptop protection).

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
    let activeModel = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
    const isGreetingOnly = SIMPLE_GREETING_RE.test(message);

    // Bounded multi-step tool-calling loop
    for (let step = 0; step < 4; step++) {
      const { response, modelUsed } = await generateWithFallback(
        ai,
        {
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            ...(isGreetingOnly
              ? { maxOutputTokens: 160 }
              : {
                  tools: [{ functionDeclarations: COPILOT_TOOL_DECLARATIONS }],
                  maxOutputTokens: 500,
                }),
            temperature: 0.3,
          },
        },
        step > 0 ? activeModel : undefined
      );
      activeModel = modelUsed;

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
      let needsFollowUp = false;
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

        if (
          toolName === "get_engineering_notes" ||
          Boolean(executed.result?.error) ||
          !executed.block
        ) {
          needsFollowUp = true;
        }

        responseParts.push({
          functionResponse: {
            name: toolName,
            response: executed.result,
          },
        });
      }

      if (!needsFollowUp && blocks.length > 0) {
        finalReply = response.text?.trim() || buildFastToolReply(blocks);
        break;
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
      model: activeModel,
    });
  } catch (error: unknown) {
    console.error("AI Copilot error:", error);
    const formatted = formatGeminiError(error);
    return NextResponse.json(
      { error: formatted.message },
      { status: formatted.status }
    );
  }
}
