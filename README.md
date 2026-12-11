<div align="center">
  <img src="./kinetic/app/icon.svg" alt="KINETIC Logo" width="76" height="76" />
  <h1>KINETIC</h1>
  <p><strong>AI-Powered Minimalist Tech Hardware &amp; Desk Ecosystem Platform</strong></p>
  <p>Built with Next.js App Router, Google Gemini AI (Tool Calling &amp; Vision), Supabase, Razorpay, Framer Motion, and Lenis.</p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.1-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16.1" />
    <img src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Gemini_AI-Tool_Calling_%26_Vision-007AFF?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini AI" />
    <img src="https://img.shields.io/badge/Supabase-Auth_%26_DB-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Razorpay-INR_Gateway-007AFF?style=for-the-badge&logo=razorpay&logoColor=white" alt="Razorpay" />
  </p>

  <p>
    <a href="#-ai-capabilities-kinetic-ai">KINETIC AI</a> •
    <a href="#-highlights">Highlights</a> •
    <a href="#-architecture--flows">Architecture</a> •
    <a href="#-routes-overview">Routes</a> •
    <a href="#-getting-started">Getting Started</a>
  </p>
</div>

---

<div align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="./kinetic/public/products/hub.png" alt="KINETIC Core Hub" width="220" />
        <br />
        <sub><b>KINETIC Core Hub</b> — $199</sub>
      </td>
      <td align="center" width="33%">
        <img src="./kinetic/public/images/desk_zero.png" alt="The Desk Zero Collection" width="220" />
        <br />
        <sub><b>Desk Zero Collection</b></sub>
      </td>
      <td align="center" width="33%">
        <img src="./kinetic/public/images/nomad_pack.png" alt="The Nomad Pack" width="220" />
        <br />
        <sub><b>The Nomad Pack</b></sub>
      </td>
    </tr>
  </table>
</div>

> [!NOTE]
> The Next.js application lives inside [`./kinetic`](./kinetic). Root files handle repository ignores, GitHub Actions keepalive automation, and documentation.

---

## 🧠 AI Capabilities (`KINETIC AI`)

Accessible from the prioritized **KINETIC AI** navbar pill, the Homepage AI Showcase, `/shop`, individual product pages, `Ctrl+K`, and a persistent floating **Ask AI** drawer across every route.

### 1. Agentic Shopping Copilot with Generative UI (`/api/ai/copilot`)
- **Multi-Step Tool Calling (`@google/genai`):** Uses Gemini (`gemini-3.5-flash-lite`) with 5 server-side function declarations:
  - `search_catalog` — filters real hardware by specs, category, and USD budget
  - `compare_products` — renders an interactive side-by-side spec comparison matrix
  - `build_setup_kit` — assembles verified hardware bundles with live USD + INR totals and one-click **Add Entire Kit to Cart**
  - `get_engineering_notes` — grounds technical answers in KINETIC Journal essays (GaN physics, 6061-T6 aluminum, Thunderbolt 4)
  - `check_my_warranties` — securely queries the signed-in user's Supabase orders & 2-year Digital Vault warranties
- **Zero Hallucinations & Persistence:** All tool outputs resolve strictly against `CATALOG_PRODUCTS`, and conversation state persists across route transitions via `StudioAIContext` + `sessionStorage`.

### 2. Multimodal Vision Desk Audit (`/api/ai/desk-audit`)
- **Photo-to-Upgrade Pipeline:** Compresses uploaded desk/bag photos client-side (or runs one-click sample demos) and sends them to Gemini Vision with a strict `responseSchema`.
- **Structured Output:** Identifies detected hardware, scores setup efficiency (`0–100`), highlights ergonomics/cable findings, and recommends catalog-grounded upgrades with one-click cart bundling and Copilot handoff.

### 3. Production AI Safeguards
- Server-only `GEMINI_API_KEY` (never exposed to clients) and sliding-window per-IP rate limiting (`lib/rate-limit.ts`) to protect free-tier quotas.

---

## ✨ Highlights

| Capability | Implementation |
| --- | --- |
| **Storefront & PDPs** | Category filtering (`Hubs & Docks`, `Power`, `Cables`, `Protection`), collection filtering (`Desk Zero`, `Nomad Pack`), and SSG product detail pages (`/shop/[slug]`) with technical specs and compatibility AI prompts. |
| **Command Palette** | Press `Ctrl+K` / `Cmd+K` anywhere to search devices (`MacBook Pro`, `iPhone 15 Pro`, `Steam Deck`, `iPad Pro`, `ThinkPad`) or jump straight into KINETIC AI. |
| **Auth-Protected Commerce** | Supabase Auth (Email/Password + Google OAuth) enforced across cart additions, middleware-protected routes (`/checkout`, `/account`), and payment APIs. |
| **USD → INR Checkout** | Catalog, cart, and order history stay in **USD (`$`)** while checkout converts server-verified totals to **INR (`₹`)** (`1 USD = ₹92.00 INR` by default) for Razorpay UPI/Card/NetBanking payments. |
| **Command Center (`/account`)** | Interactive dashboard featuring **Order History**, **Digital Vault** (automatic 2-year hardware warranties), and **Settings** (display name & shipping address). |
| **Motion & Reliability** | Global **Lenis** smooth scrolling (`lerp: 0.08`), Framer Motion animations, custom SVG branding, mobile drawer, and scheduled Supabase keepalive (`/api/keepalive` + GitHub Actions). |

---

## 🔄 Architecture & Flows

### AI Copilot & Vision Desk Audit Pipeline

```mermaid
flowchart LR
    U["User Prompt or Desk Photo"] --> C{"Copilot or Vision?"}
    C -- "Text Prompt" --> API1["POST /api/ai/copilot"]
    API1 --> RL1["Rate Limiter"]
    RL1 --> GEM1["Gemini Function Calling Loop"]
    GEM1 --> T1["Catalog, Journal & Supabase Tools"]
    T1 --> UI1["Generative UI Cards + Add Kit to Cart"]
    C -- "Desk Photo" --> COMP["Client Image Compression"]
    COMP --> API2["POST /api/ai/desk-audit"]
    API2 --> GEM2["Gemini Vision + JSON Schema"]
    GEM2 --> GR["Catalog Grounding & INR Pricing"]
    GR --> UI2["Efficiency Score & Upgrade Report"]
```

### Authenticated Checkout Flow

```mermaid
flowchart LR
    A["Browse /shop or KINETIC AI"] --> B{"Signed In?"}
    B -- "No" --> C["Redirect to /login"]
    C --> D["Supabase Auth / Google OAuth"]
    D --> A
    B -- "Yes" --> E["Add to Cart"]
    E --> F["/checkout (USD Subtotal & INR Total)"]
    F --> G["POST /api/razorpay (Server-Priced INR Order)"]
    G --> H["Razorpay Checkout Modal"]
    H --> I["POST /api/razorpay/verify (HMAC SHA-256)"]
    I --> J[("Supabase orders & order_items")]
    J --> K["/account (Order History & Digital Vault)"]
```

---

## 🗺️ Routes Overview

| Route | Purpose | Access |
| --- | --- | --- |
| `/` | Hero, Featured Bento Grid, **AI Intelligence Showcase**, Video Showcase & Precision Internals | Public |
| `/studio-ai` | Full-page **KINETIC AI** Setup Copilot & Vision Desk Audit workspace | Public |
| `/shop` & `/shop/[slug]` | Filterable catalog, AI setup helper bar, and SSG product detail pages | Public |
| `/collections` | Curated **Desk Zero** and **Nomad Pack** ecosystems | Public |
| `/journal` & `/journal/[slug]` | Engineering essays (GaN physics, aluminum chassis, Thunderbolt 4) | Public |
| `/login` & `/auth/callback` | Email/password & Google OAuth sign-in with `next` redirect support | Public |
| `/checkout` & `/checkout/success` | USD-to-INR conversion summary & Razorpay payment confirmation | Auth Required |
| `/account` | Command Center: Order History, Digital Vault warranties & Settings | Auth Required |
| `/api/ai/copilot` & `/api/ai/desk-audit` | Rate-limited Gemini tool-calling & vision endpoints | Public (Rate-Limited) |
| `/api/keepalive` | Lightweight Supabase query pinged every 3 days by GitHub Actions | Public |
| `/contact`, `/shipping`, `/faq`, `/warranty`, `/privacy`, `/terms` | Support, shipping tiers, interactive FAQ & legal policies | Public |

---

## 📁 Project Structure

<details>
<summary>Expand repository tree</summary>

```text
.
├── .github/workflows/
│   └── supabase-keepalive.yml  # Scheduled 3-day ping to prevent Supabase free-tier pause
├── .gitignore
├── README.md
└── kinetic/
    ├── app/
    │   ├── api/
    │   │   ├── ai/             # copilot (tool calling) & desk-audit (vision) routes
    │   │   ├── keepalive/      # Supabase keepalive health endpoint
    │   │   └── razorpay/       # Authenticated INR order creation & HMAC verification
    │   ├── auth/callback/      # OAuth / email callback session exchange
    │   ├── account/            # Server-protected Command Center
    │   ├── checkout/           # Protected checkout & success routes
    │   ├── collections/        # Curated Desk Zero & Nomad Pack views
    │   ├── journal/            # Editorial listing & /journal/[slug] reader
    │   ├── shop/               # Storefront & /shop/[slug] product pages
    │   ├── studio-ai/          # KINETIC AI page (Copilot + Desk Audit)
    │   ├── globals.css         # Tailwind CSS v4 + Lenis styles
    │   ├── icon.svg            # Custom Concept 3 brand favicon
    │   └── layout.tsx          # Root layout with SmoothScroll, CartProvider & StudioAIProvider
    ├── components/             # Navbar, Footer, Logo, GenerativeBlocks, StudioAIWorkspace, StudioAIDrawer, AIShowcaseSection, etc.
    ├── context/                # CartContext & persistent StudioAIContext
    ├── lib/                    # Product catalog, journal articles, AI tools/types, rate limiter, USD/INR currency & pricing
    ├── public/                 # Product renders, editorial visuals & showcase video
    ├── utils/supabase/         # Browser, server & middleware Supabase clients
    └── middleware.ts           # Session refresh & protected route enforcement
```

</details>

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
cd kinetic
npm install
```

### 2. Configure environment variables

Create `kinetic/.env.local` *(already ignored by `.gitignore`)*:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

GEMINI_API_KEY=your_google_ai_studio_api_key

# Optional overrides
GEMINI_MODEL=gemini-3.5-flash-lite
NEXT_PUBLIC_USD_TO_INR_RATE=92
```

### 3. Sync & verify Supabase catalog *(optional)*

```bash
node sync_supabase.mjs
node verify_supabase.mjs
```

### 4. Start the development server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

---

## 🛠️ Scripts (`kinetic/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start local development server |
| `npm run build` | Build production bundle |
| `npm run start` | Serve production build |
| `npm run lint` | Run ESLint |

---

<div align="center">
  <sub>Built for <b>KINETIC</b> — Redefining Mobility.</sub>
</div>
