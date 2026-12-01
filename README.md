<div align="center">
  <img src="./kinetic/app/icon.svg" alt="KINETIC Studios Logo" width="76" height="76" />
  <h1>KINETIC STUDIOS</h1>
  <p><strong>Minimalist Tech Hardware &amp; Desk Ecosystem Storefront</strong></p>
  <p>Engineered for precision mobility — built with Next.js App Router, Supabase, Razorpay, Framer Motion, and Lenis.</p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.1-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16.1" />
    <img src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Supabase-Auth_&_DB-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Razorpay-INR_Gateway-007AFF?style=for-the-badge&logo=razorpay&logoColor=white" alt="Razorpay" />
  </p>

  <p>
    <a href="#-highlights">Highlights</a> •
    <a href="#-architecture--checkout-flow">Flow</a> •
    <a href="#-routes-overview">Routes</a> •
    <a href="#-getting-started">Getting Started</a> •
    <a href="#-environment-variables">Environment</a>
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
> The Next.js application lives inside [`./kinetic`](./kinetic). Root configuration files handle repository-level ignores and documentation.

---

## ✨ Highlights

| Capability | Implementation |
| --- | --- |
| **Storefront & PDPs** | Category filtering (`Hubs & Docks`, `Power`, `Cables`, `Protection`), collection filtering (`Desk Zero`, `Nomad Pack`), and SSG product detail pages (`/shop/[slug]`) with technical specs and quantity selection. |
| **Command Palette** | Press `Ctrl+K` / `Cmd+K` anywhere to search devices (`MacBook Pro`, `iPhone 15 Pro`, `Steam Deck`, `iPad Pro`, `ThinkPad`) and jump to compatible hardware. |
| **Auth-Protected Commerce** | Supabase Auth (Email/Password + Google OAuth) enforced across cart additions, middleware-protected routes (`/checkout`, `/account`), and payment APIs. |
| **USD → INR Checkout** | Catalog, cart, and order history stay in **USD (`$`)** while checkout converts server-verified totals to **INR (`₹`)** (`1 USD = ₹92.00 INR` by default) for Razorpay UPI/Card/NetBanking payments. |
| **Command Center (`/account`)** | Interactive dashboard featuring **Order History**, **Digital Vault** (automatic 2-year hardware warranties), and **Settings** (display name & shipping address). |
| **Motion & Scroll** | Global **Lenis** smooth scrolling (`lerp: 0.08`), scroll-linked Framer Motion hero & showcase sections, custom SVG branding, and responsive mobile navigation drawer. |

---

## 🔄 Architecture & Checkout Flow

```mermaid
flowchart LR
    A["Browse /shop or /collections"] --> B{"Signed In?"}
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
| `/` | Scroll-driven Hero, Featured Bento Grid, Video Showcase & Precision Internals | Public |
| `/shop` & `/shop/[slug]` | Filterable catalog and individual product pages | Public |
| `/collections` | Curated **Desk Zero** and **Nomad Pack** ecosystems | Public |
| `/journal` & `/journal/[slug]` | Engineering essays (GaN physics, aluminum chassis, Thunderbolt 4) | Public |
| `/login` & `/auth/callback` | Email/password & Google OAuth sign-in with `next` redirect support | Public |
| `/checkout` & `/checkout/success` | USD-to-INR conversion summary & Razorpay payment confirmation | Auth Required |
| `/account` | Command Center: Order History, Digital Vault warranties & Settings | Auth Required |
| `/contact`, `/shipping`, `/faq`, `/warranty`, `/privacy`, `/terms` | Support, shipping tiers, interactive FAQ & legal policies | Public |

---

## 📁 Project Structure

<details>
<summary>Expand repository tree</summary>

```text
.
├── .gitignore
├── README.md
└── kinetic/
    ├── app/
    │   ├── api/razorpay/       # Authenticated INR order creation & HMAC verification
    │   ├── auth/callback/      # OAuth / email callback session exchange
    │   ├── account/            # Server-protected Command Center
    │   ├── checkout/           # Protected checkout & success routes
    │   ├── collections/        # Curated Desk Zero & Nomad Pack views
    │   ├── journal/            # Editorial listing & /journal/[slug] reader
    │   ├── shop/               # Storefront & /shop/[slug] product pages
    │   ├── globals.css         # Tailwind CSS v4 + Lenis styles
    │   ├── icon.svg            # Custom Concept 3 brand favicon
    │   └── layout.tsx          # Root layout with SmoothScroll & CartProvider
    ├── components/             # Navbar, Footer, Logo, CartDrawer, CommandPalette, SmoothScroll
    ├── context/                # Auth-gated CartContext
    ├── lib/                    # Product catalog, journal articles, USD/INR currency & server pricing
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

# Optional: override the default 92 INR per USD checkout rate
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
  <sub>Built for <b>KINETIC Studios</b> — Redefining Mobility.</sub>
</div>
