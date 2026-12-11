import { Type, type FunctionDeclaration } from "@google/genai";
import { CATALOG_PRODUCTS, type CatalogProduct, toProductSlug } from "@/lib/products";
import { JOURNAL_ARTICLES } from "@/lib/journal";
import { convertUsdToInr, getUsdToInrRate } from "@/lib/currency";
import type { GenerativeBlock, WarrantyDeviceBlockItem } from "@/lib/ai-types";
import { createClient } from "@/utils/supabase/server";

export const COPILOT_TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "search_catalog",
    description:
      "Search KINETIC hardware products by keyword, category, or max USD budget. Always use this before quoting prices or recommending items.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: "Search keywords like '140W', 'travel', 'hub', 'magsafe', 'sleeve', 'cable'",
        },
        category: {
          type: Type.STRING,
          description: "Optional category filter: 'Hubs & Docks', 'Power', 'Cables', or 'Protection'",
        },
        maxPriceUsd: {
          type: Type.NUMBER,
          description: "Optional maximum unit price in USD",
        },
      },
    },
  },
  {
    name: "compare_products",
    description:
      "Compare 2 to 4 KINETIC products side-by-side on price, specs, and key engineering highlights. Renders an interactive comparison table.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        productIdentifiers: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "List of 2 to 4 product slugs, names, or IDs to compare",
        },
      },
      required: ["productIdentifiers"],
    },
  },
  {
    name: "build_setup_kit",
    description:
      "Assemble a verified multi-product KINETIC hardware bundle with live USD and INR pricing and a one-click Add Kit to Cart card.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: {
          type: Type.STRING,
          description: "Short kit title, e.g. 'Nomad MacBook Travel Kit' or 'Desk Zero Studio Kit'",
        },
        rationale: {
          type: Type.STRING,
          description: "Concise technical explanation covering wattage, ports, and compatibility",
        },
        maxBudgetUsd: {
          type: Type.NUMBER,
          description: "Optional maximum total budget in USD requested by the user",
        },
        items: {
          type: Type.ARRAY,
          description: "Verified products to include in the kit",
          items: {
            type: Type.OBJECT,
            properties: {
              productIdentifier: {
                type: Type.STRING,
                description: "Product slug, exact name, or numeric ID from KINETIC catalog",
              },
              quantity: {
                type: Type.INTEGER,
                description: "Quantity (defaults to 1)",
              },
              role: {
                type: Type.STRING,
                description: "Short role in the setup, e.g. '140W GaN Brick' or 'Primary Dock'",
              },
            },
            required: ["productIdentifier", "role"],
          },
        },
      },
      required: ["title", "rationale", "items"],
    },
  },
  {
    name: "get_engineering_notes",
    description:
      "Fetch KINETIC engineering essays on GaN power physics, 6061-T6 aerospace aluminum, Thunderbolt 4 bandwidth, or workspace focus design.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          description: "Topic keyword such as 'gan', 'aluminum', 'thunderbolt', or 'focus'",
        },
      },
      required: ["topic"],
    },
  },
  {
    name: "check_my_warranties",
    description:
      "Check the signed-in user's real KINETIC orders and active 2-year Digital Vault hardware warranties from Supabase.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
];

export function resolveCatalogProduct(identifier: string | number): CatalogProduct | undefined {
  const raw = String(identifier).trim().toLowerCase();
  if (!raw) return undefined;

  return (
    CATALOG_PRODUCTS.find((p) => String(p.id) === raw) ??
    CATALOG_PRODUCTS.find((p) => p.slug === raw) ??
    CATALOG_PRODUCTS.find((p) => toProductSlug(p.name) === raw) ??
    CATALOG_PRODUCTS.find((p) => p.name.toLowerCase() === raw) ??
    CATALOG_PRODUCTS.find((p) => p.name.toLowerCase().includes(raw))
  );
}

export async function executeCopilotTool(
  name: string,
  args: Record<string, unknown> = {}
): Promise<{ result: Record<string, unknown>; block?: GenerativeBlock }> {
  if (name === "search_catalog") {
    const query = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
    const category = typeof args.category === "string" ? args.category.trim().toLowerCase() : "";
    const maxPriceUsd =
      typeof args.maxPriceUsd === "number" && args.maxPriceUsd > 0
        ? args.maxPriceUsd
        : undefined;

    const terms = query.split(/\s+/).filter(Boolean);

    const scored = CATALOG_PRODUCTS.filter((p) => {
      if (category && p.category.toLowerCase() !== category) return false;
      if (maxPriceUsd !== undefined && p.price > maxPriceUsd) return false;
      return true;
    })
      .map((p) => {
        if (terms.length === 0) return { product: p, score: 1 };
        const haystack = [
          p.name,
          p.category,
          p.description,
          ...p.highlights,
          ...p.specs.map((s) => `${s.label} ${s.value}`),
        ]
          .join(" ")
          .toLowerCase();

        const hits = terms.reduce(
          (acc, term) => (haystack.includes(term) ? acc + 1 : acc),
          0
        );
        return { product: p, score: hits };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.product);

    const results = scored.length > 0 ? scored.slice(0, 4) : CATALOG_PRODUCTS.slice(0, 4);

    return {
      result: {
        count: results.length,
        products: results.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          priceUsd: p.price,
          category: p.category,
          specs: p.specs,
        })),
      },
      block: {
        type: "products",
        title: query ? `Matching Hardware (${results.length})` : "KINETIC Hardware Catalog",
        products: results,
      },
    };
  }

  if (name === "compare_products") {
    const identifiers = Array.isArray(args.productIdentifiers)
      ? args.productIdentifiers
      : [];
    const seen = new Set<number>();
    const resolved: CatalogProduct[] = [];

    for (const id of identifiers) {
      const found = resolveCatalogProduct(String(id));
      if (found && !seen.has(found.id)) {
        seen.add(found.id);
        resolved.push(found);
      }
    }

    if (resolved.length < 2) {
      return {
        result: {
          error: "Could not find at least 2 valid products to compare.",
          availableSlugs: CATALOG_PRODUCTS.map((p) => p.slug),
        },
      };
    }

    const productsToCompare = resolved.slice(0, 4);
    return {
      result: {
        compared: productsToCompare.map((p) => ({
          slug: p.slug,
          name: p.name,
          priceUsd: p.price,
          category: p.category,
          specs: p.specs,
        })),
      },
      block: {
        type: "comparison",
        products: productsToCompare,
      },
    };
  }

  if (name === "build_setup_kit") {
    const title = typeof args.title === "string" && args.title.trim()
      ? args.title.trim()
      : "Custom KINETIC Kit";
    const rationale = typeof args.rationale === "string" ? args.rationale.trim() : "";
    const maxBudgetUsd =
      typeof args.maxBudgetUsd === "number" && args.maxBudgetUsd > 0
        ? args.maxBudgetUsd
        : undefined;
    const rawItems = Array.isArray(args.items) ? args.items : [];

    const resolvedItems: { product: CatalogProduct; quantity: number; role: string }[] = [];
    const seen = new Set<number>();

    for (const entry of rawItems) {
      if (!entry || typeof entry !== "object") continue;
      const obj = entry as Record<string, unknown>;
      const product = resolveCatalogProduct(String(obj.productIdentifier ?? ""));
      if (!product || seen.has(product.id)) continue;
      seen.add(product.id);
      const qtyRaw = Number(obj.quantity ?? 1);
      const quantity = Number.isInteger(qtyRaw) && qtyRaw > 0 ? Math.min(qtyRaw, 5) : 1;
      const role = typeof obj.role === "string" && obj.role.trim()
        ? obj.role.trim()
        : product.category;
      resolvedItems.push({ product, quantity, role });
    }

    if (resolvedItems.length === 0) {
      return {
        result: {
          error: "No valid catalog products resolved for this kit.",
          availableSlugs: CATALOG_PRODUCTS.map((p) => p.slug),
        },
      };
    }

    const totalUsd = resolvedItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const exchangeRate = getUsdToInrRate();
    const totalInr = convertUsdToInr(totalUsd, exchangeRate);
    const withinBudget = maxBudgetUsd === undefined ? true : totalUsd <= maxBudgetUsd;

    return {
      result: {
        title,
        totalUsd,
        totalInr,
        exchangeRate,
        withinBudget,
        items: resolvedItems.map((i) => ({
          slug: i.product.slug,
          name: i.product.name,
          quantity: i.quantity,
          unitPriceUsd: i.product.price,
          role: i.role,
        })),
      },
      block: {
        type: "kit",
        title,
        rationale,
        items: resolvedItems,
        totalUsd,
        totalInr,
        exchangeRate,
      },
    };
  }

  if (name === "get_engineering_notes") {
    const topic = typeof args.topic === "string" ? args.topic.toLowerCase() : "";
    const matched = JOURNAL_ARTICLES.filter((article) => {
      const text = `${article.title} ${article.category} ${article.excerpt}`.toLowerCase();
      return topic ? text.includes(topic) : true;
    });
    const articles = (matched.length > 0 ? matched : JOURNAL_ARTICLES).slice(0, 2);

    return {
      result: {
        notes: articles.map((a) => ({
          slug: a.slug,
          title: a.title,
          summary: a.excerpt,
          keyPoints: a.sections.map((s) => `${s.heading}: ${s.paragraphs[0]}`),
        })),
      },
    };
  }

  if (name === "check_my_warranties") {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        result: {
          authenticated: false,
          message: "User is not signed in. Prompt them to sign in at /login to inspect Digital Vault warranties.",
        },
        block: {
          type: "warranties",
          authenticated: false,
          devices: [],
        },
      };
    }

    const { data: orders } = await supabase
      .from("orders")
      .select(
        `
        id,
        razorpay_order_id,
        created_at,
        order_items (
          quantity,
          products (
            name,
            image_url
          )
        )
      `
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    const devices: WarrantyDeviceBlockItem[] = [];
    for (const order of orders || []) {
      const purchaseDate = new Date(order.created_at);
      const expiryDate = new Date(purchaseDate);
      expiryDate.setFullYear(expiryDate.getFullYear() + 2);

      const items = (order.order_items ?? []) as Array<{
        quantity: number;
        products:
          | { name: string; image_url?: string | null }
          | Array<{ name: string; image_url?: string | null }>
          | null;
      }>;

      for (const item of items) {
        const productInfo = Array.isArray(item.products)
          ? item.products[0]
          : item.products;

        devices.push({
          productName: productInfo?.name || "KINETIC Hardware",
          orderCode: String(order.razorpay_order_id).replace("order_", "").toUpperCase(),
          purchaseDate: purchaseDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          expiryDate: expiryDate.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          }),
          imageUrl: productInfo?.image_url || null,
        });
      }
    }

    return {
      result: {
        authenticated: true,
        deviceCount: devices.length,
        devices,
      },
      block: {
        type: "warranties",
        authenticated: true,
        devices,
      },
    };
  }

  return { result: { error: `Unknown tool: ${name}` } };
}
