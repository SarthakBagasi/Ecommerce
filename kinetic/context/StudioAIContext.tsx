"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  CopilotApiResponse,
  CopilotHistoryTurn,
  GenerativeBlock,
} from "@/lib/ai-types";
import { compressImageToJpegBase64 } from "@/lib/ai-client";

export type StudioChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  blocks?: GenerativeBlock[];
};

export const SAMPLE_AUDIT_PHOTOS = [
  {
    label: "Desk Setup Example",
    url: "/images/desk_zero.png",
    notes: "Stationary desk setup for monitor and keyboard",
  },
  {
    label: "Travel Carry Example",
    url: "/images/nomad_pack.png",
    notes: "Minimal everyday carry and mobile charging",
  },
];

const STORAGE_KEY = "kinetic_studio_ai_state_v1";

function extractPayloadFromDataUrl(
  dataUrl: string
): { base64: string; mimeType: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

async function parseApiJson(res: Response, fallbackError: string) {
  const raw = await res.text();
  if (!raw) {
    if (res.status === 504) {
      throw new Error("The AI request timed out. Please try again.");
    }
    throw new Error(`${fallbackError} (HTTP ${res.status})`);
  }
  try {
    return JSON.parse(raw);
  } catch {
    if (res.status === 413) {
      throw new Error("Image is too large for upload. Please try a smaller photo.");
    }
    if (res.status === 504 || res.status === 502) {
      throw new Error("The AI service timed out. Please try again.");
    }
    throw new Error(`${fallbackError} (HTTP ${res.status})`);
  }
}

interface StudioAIContextType {
  messages: StudioChatMessage[];
  copilotLoading: boolean;
  copilotError: string | null;
  activeTab: "copilot" | "desk-audit";
  setActiveTab: (tab: "copilot" | "desk-audit") => void;
  sendMessage: (promptText: string) => Promise<void>;
  resetChat: () => void;

  auditPreview: string | null;
  auditNotes: string;
  setAuditNotes: (notes: string) => void;
  auditLoading: boolean;
  auditError: string | null;
  auditResult: GenerativeBlock | null;
  hasAuditImage: boolean;
  loadAuditImage: (
    source: File | string,
    autoNotes?: string,
    autoRun?: boolean
  ) => Promise<void>;
  runDeskAudit: () => Promise<void>;
  discussAuditInCopilot: () => void;
}

const StudioAIContext = createContext<StudioAIContextType | undefined>(undefined);

export function StudioAIProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<"copilot" | "desk-audit">(
    "copilot"
  );
  const [messages, setMessages] = useState<StudioChatMessage[]>([]);
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotError, setCopilotError] = useState<string | null>(null);

  const [auditPreview, setAuditPreview] = useState<string | null>(null);
  const [auditPayload, setAuditPayload] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);
  const [auditNotes, setAuditNotes] = useState("");
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<GenerativeBlock | null>(null);

  const hydratedRef = useRef(false);
  const messagesRef = useRef<StudioChatMessage[]>(messages);
  messagesRef.current = messages;

  // Hydrate conversation across page navigations and refreshes in this tab
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.messages)) setMessages(parsed.messages);
        if (parsed.activeTab === "copilot" || parsed.activeTab === "desk-audit") {
          setActiveTab(parsed.activeTab);
        }
        if (typeof parsed.auditNotes === "string") setAuditNotes(parsed.auditNotes);
        if (parsed.auditResult) setAuditResult(parsed.auditResult);
        if (typeof parsed.auditPreview === "string") {
          const payload = extractPayloadFromDataUrl(parsed.auditPreview);
          if (payload) {
            setAuditPreview(parsed.auditPreview);
            setAuditPayload(payload);
          }
        }
      }
    } catch {
      // Ignore malformed sessionStorage
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          messages: messages.slice(-20),
          activeTab,
          auditNotes,
          auditResult,
          // Only store small preview URLs or omit huge data URLs if needed
          auditPreview:
            auditPreview && auditPreview.length < 400_000 ? auditPreview : null,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [messages, activeTab, auditNotes, auditResult, auditPreview]);

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || copilotLoading) return;

    setCopilotError(null);
    const userMsg: StudioChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextMessages = [...messagesRef.current, userMsg];
    setMessages(nextMessages);
    setCopilotLoading(true);

    try {
      const history: CopilotHistoryTurn[] = nextMessages
        .slice(-8, -1)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      });

      const data = await parseApiJson(
        res,
        "Could not get a response right now."
      );
      if (!res.ok) {
        throw new Error(data.error || "Could not get a response right now.");
      }

      const typed = data as CopilotApiResponse;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: typed.reply,
          blocks: typed.blocks,
        },
      ]);
    } catch (err: unknown) {
      setCopilotError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setCopilotLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setCopilotError(null);
  };

  const executeDeskAudit = async (
    payload: { base64: string; mimeType: string },
    notesText: string
  ) => {
    setAuditLoading(true);
    setAuditError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45_000);

    try {
      const res = await fetch("/api/ai/desk-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: payload.base64,
          mimeType: payload.mimeType,
          notes: notesText,
        }),
        signal: controller.signal,
      });

      const data = await parseApiJson(res, "Could not analyze this photo.");
      if (!res.ok) {
        throw new Error(data.error || "Could not analyze this photo.");
      }
      if (!data.block) {
        throw new Error("No audit report was returned. Please try again.");
      }

      setAuditResult(data.block);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setAuditError(
          "Desk audit timed out before completing. Please try again."
        );
      } else {
        setAuditError(
          err instanceof Error ? err.message : "Failed to analyze photo."
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setAuditLoading(false);
    }
  };

  const loadAuditImage = async (
    source: File | string,
    autoNotes?: string,
    autoRun = false
  ) => {
    setAuditError(null);
    setAuditResult(null);

    if (typeof source !== "string" && !source.type.startsWith("image/")) {
      setAuditError("Please choose a valid image file (JPG, PNG, or WEBP).");
      return;
    }

    try {
      const processed = await compressImageToJpegBase64(source);
      setAuditPreview(processed.previewUrl);
      const nextPayload = {
        base64: processed.base64,
        mimeType: processed.mimeType,
      };
      setAuditPayload(nextPayload);
      if (autoNotes !== undefined) {
        setAuditNotes(autoNotes);
      }
      if (autoRun) {
        await executeDeskAudit(nextPayload, autoNotes ?? auditNotes);
      }
    } catch (err: unknown) {
      setAuditError(
        err instanceof Error ? err.message : "Could not load image."
      );
    }
  };

  const runDeskAudit = async () => {
    if (auditLoading) return;
    let payload = auditPayload;
    if (!payload && auditPreview) {
      payload = extractPayloadFromDataUrl(auditPreview);
      if (payload) setAuditPayload(payload);
    }
    if (!payload) {
      setAuditError("Please upload or pick a setup photo first.");
      return;
    }
    await executeDeskAudit(payload, auditNotes);
  };

  const discussAuditInCopilot = () => {
    if (!auditResult || auditResult.type !== "desk_audit") return;
    const summaryPrompt = `Based on my ${auditResult.workspaceStyle} desk audit (detected: ${auditResult.detectedDevices.join(", ")}; suggested: ${auditResult.recommendations.map((r) => r.product.name).join(", ")}), can you customize this kit or compare alternatives?`;
    setActiveTab("copilot");
    sendMessage(summaryPrompt);
  };

  return (
    <StudioAIContext.Provider
      value={{
        messages,
        copilotLoading,
        copilotError,
        activeTab,
        setActiveTab,
        sendMessage,
        resetChat,
        auditPreview,
        auditNotes,
        setAuditNotes,
        auditLoading,
        auditError,
        auditResult,
        hasAuditImage: Boolean(auditPayload || auditPreview),
        loadAuditImage,
        runDeskAudit,
        discussAuditInCopilot,
      }}
    >
      {children}
    </StudioAIContext.Provider>
  );
}

export function useStudioAI() {
  const ctx = useContext(StudioAIContext);
  if (!ctx) {
    throw new Error("useStudioAI must be used within a StudioAIProvider");
  }
  return ctx;
}
