import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { CATALOG_PRODUCTS, type CatalogProduct } from "@/lib/products";
import { resolveCatalogProduct } from "@/lib/ai-tools";
import { convertUsdToInr, getUsdToInrRate } from "@/lib/currency";
import type { DeskAuditRecommendation, GenerativeBlock } from "@/lib/ai-types";
import { checkRateLimit } from "@/lib/rate-limit";

const MODEL_ID = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

type RawDeskAuditResponse = {
  workspaceStyle: "Desk Zero" | "Nomad Pack" | "Hybrid Studio";
  efficiencyScore: number;
  summary: string;
  detectedDevices: string[];
  findings: string[];
  recommendations: {
    productSlug: string;
    reason: string;
    priority: "essential" | "recommended";
  }[];
};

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
    const rate = checkRateLimit(`desk-audit:${clientIp}`, 8, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit reached. Please retry in ${rate.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const imageBase64 = typeof body?.imageBase64 === "string" ? body.imageBase64 : "";
    const mimeType = typeof body?.mimeType === "string" ? body.mimeType : "";
    const notes = typeof body?.notes === "string" ? body.notes.trim() : "";

    if (!imageBase64 || !mimeType.startsWith("image/")) {
      return NextResponse.json(
        { error: "Please upload a valid image file (PNG, JPG, or WEBP)." },
        { status: 400 }
      );
    }

    const estimatedBytes = Math.ceil((imageBase64.length * 3) / 4);
    if (estimatedBytes > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Image is too large. Please upload an image under 4 MB." },
        { status: 400 }
      );
    }

    const catalogPrompt = CATALOG_PRODUCTS.map(
      (p) => `- slug: "${p.slug}" | name: "${p.name}" | $${p.price} | ${p.category}: ${p.description}`
    ).join("\n");

    const prompt = `Analyze this workspace / desk / tech carry photo as a KINETIC Studios industrial hardware engineer.

Available KINETIC products (you MUST pick only from these exact slugs):
${catalogPrompt}

${notes ? `User notes: "${notes}"` : ""}

Instructions:
1. Identify visible devices or accessories in the photo (laptops, monitors, phones, cables, chargers, desk mats, sleeves, clutter). If the photo is not a desk/tech setup, still note what is visible and recommend a versatile starter kit.
2. Give a realistic workspace efficiencyScore from 35 to 98 based on ergonomics, cable clutter, and charging consolidation.
3. Recommend 2 to 4 KINETIC products using ONLY the exact \`slug\` values listed above, explaining specifically how each item upgrades the setup shown in the photo.`;

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { data: imageBase64, mimeType } },
            { text: prompt },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            workspaceStyle: {
              type: Type.STRING,
              enum: ["Desk Zero", "Nomad Pack", "Hybrid Studio"],
            },
            efficiencyScore: {
              type: Type.INTEGER,
            },
            summary: {
              type: Type.STRING,
            },
            detectedDevices: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            findings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  productSlug: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  priority: {
                    type: Type.STRING,
                    enum: ["essential", "recommended"],
                  },
                },
                required: ["productSlug", "reason", "priority"],
              },
            },
          },
          required: [
            "workspaceStyle",
            "efficiencyScore",
            "summary",
            "detectedDevices",
            "findings",
            "recommendations",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}") as RawDeskAuditResponse;

    // Ground every recommendation strictly against CATALOG_PRODUCTS
    const seenIds = new Set<number>();
    const recommendations: DeskAuditRecommendation[] = [];

    for (const rec of parsed.recommendations || []) {
      const product = resolveCatalogProduct(rec.productSlug);
      if (!product || seenIds.has(product.id)) continue;
      seenIds.add(product.id);
      recommendations.push({
        product,
        reason: rec.reason || product.description,
        priority: rec.priority === "essential" ? "essential" : "recommended",
      });
    }

    if (recommendations.length === 0) {
      const fallback: CatalogProduct[] = [
        CATALOG_PRODUCTS[0],
        CATALOG_PRODUCTS[1],
      ];
      for (const product of fallback) {
        recommendations.push({
          product,
          reason: product.description,
          priority: "essential",
        });
      }
    }

    const totalUsd = recommendations.reduce(
      (sum, rec) => sum + rec.product.price,
      0
    );
    const exchangeRate = getUsdToInrRate();
    const totalInr = convertUsdToInr(totalUsd, exchangeRate);

    const block: GenerativeBlock = {
      type: "desk_audit",
      workspaceStyle: parsed.workspaceStyle || "Hybrid Studio",
      efficiencyScore: Math.max(
        1,
        Math.min(100, Number(parsed.efficiencyScore) || 72)
      ),
      summary:
        parsed.summary ||
        "Hardware audit complete with tailored KINETIC recommendations.",
      detectedDevices: (parsed.detectedDevices || []).slice(0, 8),
      findings: (parsed.findings || []).slice(0, 6),
      recommendations: recommendations.slice(0, 4),
      totalUsd,
      totalInr,
      exchangeRate,
    };

    return NextResponse.json({
      block,
      latencyMs: Date.now() - startedAt,
      model: MODEL_ID,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to analyze desk photo";
    const status =
      message.includes("429") || message.toLowerCase().includes("quota")
        ? 429
        : 500;

    console.error("Desk Audit AI error:", error);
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
