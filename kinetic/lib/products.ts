export type CatalogProduct = {
  id: number;
  slug: string;
  name: string;
  price: number;
  priceFormatted: string;
  category: "Hubs & Docks" | "Power" | "Cables" | "Protection";
  image: string;
  isNew?: boolean;
  description: string;
  highlights: string[];
  specs: { label: string; value: string }[];
};

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 1,
    slug: "kinetic-core-hub",
    name: "KINETIC Core Hub",
    price: 199,
    priceFormatted: "$199",
    category: "Hubs & Docks",
    image: "/products/hub.png",
    isNew: true,
    description:
      "The ultimate 12-in-1 workstation docking station engineered in bead-blasted anodized aluminum. Delivers single-cable 100W host charging, dual 4K60 display output, and 40Gbps data throughput.",
    highlights: [
      "12-in-1 expansion with Dual HDMI 2.1, 2.5GbE Ethernet, and UHS-II SD 4.0",
      "100W USB-C Power Delivery pass-through with active thermal regulation",
      "CNC-machined 6061-T6 aluminum unibody acts as a passive heatsink",
      "Driverless plug-and-play support across macOS, Windows, and Linux",
    ],
    specs: [
      { label: "Host Interface", value: "Thunderbolt 4 / USB4 (40Gbps)" },
      { label: "Power Delivery", value: "Up to 100W Host Charging" },
      { label: "Display Support", value: "Dual 4K @ 60Hz or Single 8K @ 30Hz" },
      { label: "Chassis", value: "Anodized 6061-T6 Aluminum" },
      { label: "Warranty", value: "2-Year Limited Hardware" },
    ],
  },
  {
    id: 2,
    slug: "volt-charger",
    name: "Volt Charger",
    price: 79,
    priceFormatted: "$79",
    category: "Power",
    image: "/products/charger.png",
    description:
      "140W Gallium Nitride (GaN) fast charger compressed into a pocket-sized form factor. Intelligently distributes power across three ports to keep your laptop, tablet, and phone topped up simultaneously.",
    highlights: [
      "High-frequency GaN architecture reduces size by 40% over silicon bricks",
      "Dual USB-C PD 3.1 ports plus USB-A quick-charge port",
      "Real-time thermal telemetry prevents throttling under sustained load",
      "Foldable prongs built for compact daily carry and travel",
    ],
    specs: [
      { label: "Max Output", value: "140W USB-C PD 3.1" },
      { label: "Ports", value: "2x USB-C + 1x USB-A" },
      { label: "Semiconductor", value: "3rd-Gen Gallium Nitride (GaN)" },
      { label: "Input Voltage", value: "100-240V ~ 50/60Hz Global" },
      { label: "Warranty", value: "2-Year Limited Hardware" },
    ],
  },
  {
    id: 3,
    slug: "aura-cable",
    name: "Aura Cable",
    price: 45,
    priceFormatted: "$45",
    category: "Cables",
    image: "/products/cable.png",
    description:
      "Braided 100W USB-C to USB-C cable reinforced with titanium connector housings and ballistic aramid fiber cores. Built to withstand 30,000+ bends without signal drop.",
    highlights: [
      "E-Marker smart chip regulates up to 100W (20V/5A) safe fast charging",
      "Double-braided high-density nylon jacket resists fraying and tangling",
      "Precision-milled titanium strain-relief collars",
      "Includes magnetic silicone cable tie for clean routing",
    ],
    specs: [
      { label: "Power Rating", value: "100W PD (20V / 5A)" },
      { label: "Length", value: "2.0m (6.6 ft)" },
      { label: "Connector Shell", value: "Brushed Titanium Alloy" },
      { label: "Bend Lifespan", value: "30,000+ Cycles Tested" },
      { label: "Warranty", value: "2-Year Limited Hardware" },
    ],
  },
  {
    id: 4,
    slug: "kinetic-sleeve-14",
    name: 'Kinetic Sleeve 14"',
    price: 59,
    priceFormatted: "$59",
    category: "Protection",
    image: "/products/sleeve.png",
    description:
      "Ultra-slim weather-resistant sleeve tailored for 14-inch laptops from 1680D ballistic nylon with high-density memory foam impact cushioning and a magnetic zipperless entry.",
    highlights: [
      "1680D ballistic nylon exterior shrugs off abrasion and light rain",
      "Plush microfiber interior prevents micro-scratches on anodized aluminum",
      "Self-sealing magnetic closure eliminates zipper snag risks",
      "Hidden rear slip pocket for slim cables or field notes",
    ],
    specs: [
      { label: "Compatibility", value: '14" MacBook Pro & Ultrabooks' },
      { label: "Outer Shell", value: "1680D Ballistic Nylon" },
      { label: "Interior", value: "Memory Foam + Microfiber Lining" },
      { label: "Closure", value: "Concealed Neodymium Magnets" },
      { label: "Warranty", value: "2-Year Limited Hardware" },
    ],
  },
  {
    id: 5,
    slug: "eclipse-stand",
    name: "Eclipse Stand",
    price: 149,
    priceFormatted: "$149",
    category: "Power",
    image: "/products/stand.png",
    description:
      "Precision-weighted magnetic wireless charging stand with a floating architectural silhouette. Charges your smartphone and earbuds simultaneously at ergonomic eye level.",
    highlights: [
      "15W Qi2 / MagSafe-compatible magnetic charging puck",
      "Dedicated 5W secondary pad integrated into the weighted base",
      "Stepless stainless-steel hinge adjusts smoothly for StandBy mode",
      "Micro-suction base pad keeps the stand anchored for one-handed removal",
    ],
    specs: [
      { label: "Primary Output", value: "15W Magnetic Wireless (Qi2)" },
      { label: "Secondary Output", value: "5W Earbuds Base Pad" },
      { label: "Finish", value: "Bead-Blasted Space Black Aluminum" },
      { label: "Power Input", value: "USB-C (Cable Included)" },
      { label: "Warranty", value: "2-Year Limited Hardware" },
    ],
  },
  {
    id: 6,
    slug: "magnetic-power-bank",
    name: "Magnetic Power Bank",
    price: 89,
    priceFormatted: "$89",
    category: "Power",
    image: "/products/power_bank.png",
    isNew: true,
    description:
      "10,000mAh high-density magnetic power bank engineered to snap cleanly onto your phone with zero camera bump interference, plus a 30W bidirectional USB-C port.",
    highlights: [
      "10,000mAh Li-Polymer cell delivers nearly two full smartphone charges",
      "15W magnetic snap-on wireless charging + 30W wired USB-C PD",
      "CNC aluminum frame dissipates heat faster than plastic packs",
      "Pass-through charging powers your phone and battery pack overnight",
    ],
    specs: [
      { label: "Capacity", value: "10,000mAh / 38.5Wh (Airline Safe)" },
      { label: "Wireless Output", value: "Up to 15W Magnetic" },
      { label: "Wired Port", value: "30W USB-C In/Out" },
      { label: "Thickness", value: "13.2mm Ultra-Slim" },
      { label: "Warranty", value: "2-Year Limited Hardware" },
    ],
  },
  {
    id: 7,
    slug: "nano-travel-hub",
    name: "Nano Travel Hub",
    price: 89,
    priceFormatted: "$89",
    category: "Hubs & Docks",
    image: "/products/nano-hub.png",
    description:
      "Compact 6-in-1 travel hub crafted for creatives on the move. Packs 4K60 HDMI, 100W PD pass-through, and high-speed SD card access into a pocket-sized chassis.",
    highlights: [
      "6 essential ports: HDMI 4K60, 2x USB-A 10Gbps, USB-C PD, SD & microSD",
      "Tuck-away braided host tether prevents port strain inside sleeves",
      "Full 100W power pass-through charges your laptop while docked",
      "Weighs just 68g for effortless carry",
    ],
    specs: [
      { label: "Video Output", value: "HDMI 2.0 up to 4K @ 60Hz" },
      { label: "Data Speed", value: "10Gbps USB 3.2 Gen 2" },
      { label: "Pass-Through PD", value: "Up to 100W" },
      { label: "Weight", value: "68g" },
      { label: "Warranty", value: "2-Year Limited Hardware" },
    ],
  },
  {
    id: 8,
    slug: "magsafe-obsidian-stand",
    name: "MagSafe Obsidian Stand",
    price: 119,
    priceFormatted: "$119",
    category: "Power",
    image: "/products/obsidian-stand.png",
    isNew: true,
    description:
      "Stealth matte-black aluminum desk stand built around a precision CNC-milled MagSafe cradle. Ideal for desk-zero setups, video calls, and StandBy widgets.",
    highlights: [
      "Solid CNC-milled 420g base stays stationary during one-handed snap-off",
      "360-degree portrait/landscape magnetic rotation",
      "Concealed rear cable channel keeps the desk profile spotless",
      "15W certified magnetic wireless fast charging",
    ],
    specs: [
      { label: "Wireless Output", value: "15W Magnetic Fast Charge" },
      { label: "Base Weight", value: "420g Weighted Core" },
      { label: "Material", value: "Obsidian Anodized Aluminum" },
      { label: "Rotation", value: "360° Portrait / Landscape" },
      { label: "Warranty", value: "2-Year Limited Hardware" },
    ],
  },
  {
    id: 9,
    slug: "kinetic-desk-mat-xl",
    name: "Kinetic Desk Mat XL",
    price: 39,
    priceFormatted: "$39",
    category: "Protection",
    image: "/products/desk-mat.png",
    description:
      "Spacious, spill-resistant wool-felt and vegan-leather desk mat designed to anchor your keyboard, mouse, and dock while dampening acoustic desk resonance.",
    highlights: [
      "900 x 400mm footprint frames full-size keyboards and precision mice",
      "Hydrophobic weave repels coffee spills for effortless wipe-clean care",
      "Anti-fray stitched perimeter and non-slip natural rubber underside",
      "Soft surface protects anodized aluminum bottoms from desk scratches",
    ],
    specs: [
      { label: "Dimensions", value: "900mm × 400mm × 4mm" },
      { label: "Surface", value: "Spill-Resistant Technical Weave" },
      { label: "Base", value: "High-Grip Natural Rubber" },
      { label: "Edge Finish", value: "Low-Profile Micro-Stitch" },
      { label: "Warranty", value: "2-Year Limited Hardware" },
    ],
  },
];

export function toProductSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getProductBySlug(slug: string): CatalogProduct | undefined {
  const normalized = slug.toLowerCase();
  return CATALOG_PRODUCTS.find(
    (product) =>
      product.slug === normalized || toProductSlug(product.name) === normalized
  );
}
