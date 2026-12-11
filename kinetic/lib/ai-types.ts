import type { CatalogProduct } from "@/lib/products";

export type WarrantyDeviceBlockItem = {
  productName: string;
  orderCode: string;
  purchaseDate: string;
  expiryDate: string;
  imageUrl?: string | null;
};

export type KitItemBlock = {
  product: CatalogProduct;
  quantity: number;
  role: string;
};

export type DeskAuditRecommendation = {
  product: CatalogProduct;
  reason: string;
  priority: "essential" | "recommended";
};

export type GenerativeBlock =
  | {
      type: "products";
      title: string;
      products: CatalogProduct[];
    }
  | {
      type: "comparison";
      products: CatalogProduct[];
    }
  | {
      type: "kit";
      title: string;
      rationale: string;
      items: KitItemBlock[];
      totalUsd: number;
      totalInr: number;
      exchangeRate: number;
    }
  | {
      type: "warranties";
      authenticated: boolean;
      devices: WarrantyDeviceBlockItem[];
    }
  | {
      type: "desk_audit";
      workspaceStyle: "Desk Zero" | "Nomad Pack" | "Hybrid Studio";
      efficiencyScore: number;
      summary: string;
      detectedDevices: string[];
      findings: string[];
      recommendations: DeskAuditRecommendation[];
      totalUsd: number;
      totalInr: number;
      exchangeRate: number;
    };

export type CopilotHistoryTurn = {
  role: "user" | "assistant";
  text: string;
};

export type CopilotApiResponse = {
  reply: string;
  blocks: GenerativeBlock[];
  toolsUsed: string[];
  latencyMs: number;
  model: string;
};
