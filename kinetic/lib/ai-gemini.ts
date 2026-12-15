import {
  GoogleGenAI,
  type GenerateContentParameters,
  type GenerateContentResponse,
} from "@google/genai";

const FALLBACK_FLASH_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.6-flash",
];

const PER_ATTEMPT_TIMEOUT_MS = 14_000;

function getCandidateModels(preferredModel?: string): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const list = [
    ...(preferredModel ? [preferredModel] : []),
    ...(configured ? [configured] : []),
    ...FALLBACK_FLASH_MODELS,
  ];
  return Array.from(new Set(list));
}

function isRetryableGeminiError(error: unknown): boolean {
  const msg =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    msg.includes("503") ||
    msg.includes("429") ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("resource_exhausted") ||
    msg.includes("quota") ||
    msg.includes("not_found") ||
    msg.includes("timeout") ||
    msg.includes("timed out") ||
    msg.includes("deadline_exceeded") ||
    msg.includes("aborted")
  );
}

export async function generateWithFallback(
  ai: GoogleGenAI,
  params: Omit<GenerateContentParameters, "model">,
  preferredModel?: string
): Promise<{ response: GenerateContentResponse; modelUsed: string }> {
  const models = getCandidateModels(preferredModel);
  let lastError: unknown;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const response = await Promise.race([
        ai.models.generateContent({
          ...params,
          model,
        }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () => reject(new Error(`Gemini request timeout on ${model}`)),
            PER_ATTEMPT_TIMEOUT_MS
          );
        }),
      ]);
      return { response, modelUsed: model };
    } catch (err) {
      lastError = err;
      const shouldRetry = isRetryableGeminiError(err) && i < models.length - 1;
      console.warn(
        `Gemini call failed on ${model}${shouldRetry ? ", falling back..." : ""}:`,
        err instanceof Error ? err.message : err
      );
      if (!shouldRetry) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  throw lastError;
}

export function formatGeminiError(error: unknown): {
  status: number;
  message: string;
} {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (
    lower.includes("429") ||
    lower.includes("quota") ||
    lower.includes("resource_exhausted")
  ) {
    return {
      status: 429,
      message:
        "KINETIC AI reached its temporary request limit. Please wait a minute and try again.",
    };
  }

  if (
    lower.includes("503") ||
    lower.includes("unavailable") ||
    lower.includes("high demand") ||
    lower.includes("overloaded")
  ) {
    return {
      status: 503,
      message:
        "KINETIC AI is experiencing high demand right now. Please try again in a few seconds.",
    };
  }

  if (
    lower.includes("timeout") ||
    lower.includes("timed out") ||
    lower.includes("deadline_exceeded")
  ) {
    return {
      status: 504,
      message:
        "The AI model took too long to respond. Please try again.",
    };
  }

  return {
    status: 500,
    message: "Unable to complete your AI request right now. Please try again.",
  };
}
