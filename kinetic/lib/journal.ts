export type JournalArticle = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  readTime: string;
  image?: string;
  featured?: boolean;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
};

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: "the-physics-of-gan-technology",
    title: "The Physics of GaN Technology",
    excerpt:
      "Silicon has reached its physical limits. By exploiting the wider bandgap of Gallium Nitride, we are able to sustain higher voltages, reduce thermal output, and shrink the footprint of power adapters by an astonishing 40%.",
    date: "NOVEMBER 2, 2026",
    category: "Technology",
    readTime: "6 MIN READ",
    image: "/images/gan_tech.png",
    featured: true,
    sections: [
      {
        heading: "Beyond the Silicon Ceiling",
        paragraphs: [
          "For decades, power electronics relied almost exclusively on silicon semiconductors. As mobile workstations demanded 100W, 140W, and even 240W over USB-C Power Delivery, silicon chargers hit a fundamental thermodynamic wall: switching losses rose sharply, forcing engineers to rely on bulky transformers and oversized aluminum heatsinks.",
          "Gallium Nitride (GaN) changes the equation at the atomic level. With a bandgap of 3.4 electron-volts compared to silicon's 1.1 eV, GaN transistors withstand dramatically higher electric fields before breaking down, allowing active components to sit closer together with lower electrical resistance."
        ]
      },
      {
        heading: "High-Frequency Switching & Thermal Efficiency",
        paragraphs: [
          "Because GaN switches cleanly at frequencies several times higher than legacy silicon MOSFETs, passive magnetic components—inductors and capacitors—shrink proportionally. Less energy is wasted as heat during each switching cycle, keeping surface temperatures controlled under sustained workstation loads.",
          "Inside every KINETIC power brick, we pair high-frequency GaN stages with precision-milled thermal potting and active temperature telemetry. The result is pocketable power density without throttling."
        ]
      },
      {
        heading: "Designed for Perpetual Mobility",
        paragraphs: [
          "Shrinking an adapter by 40% is not merely an aesthetic exercise—it removes the friction of carrying full desktop-class wattage everywhere you work. One compact unit powers a laptop, tablet, and phone simultaneously without monopolizing bag space or wall outlets."
        ]
      }
    ]
  },
  {
    slug: "designing-for-focus",
    title: "Designing for Focus",
    excerpt:
      "How reducing visual clutter in our workspace peripherals can tangibly decrease cognitive load.",
    date: "OCTOBER 12, 2026",
    category: "Design",
    readTime: "4 MIN READ",
    sections: [
      {
        heading: "Every Visible Object Demands Attention",
        paragraphs: [
          "Visual noise competes silently for working memory. Tangled charging leads, blinking status LEDs, mismatched plastic housings, and redundant dongles create low-grade friction every time you sit down to create.",
          "At KINETIC, we treat hardware as calm architecture. Surfaces are matte anodized to absorb stray glare, indicator lights are diffused to soft micro-pinpoints, and cable routing is engineered to disappear behind a single clean line."
        ]
      },
      {
        heading: "Tactile Clarity Over Decoration",
        paragraphs: [
          "When you reach for a hub or dock without looking, weight distribution and chamfer geometry matter. Heavy machined bases stay planted during one-handed plug-ins, eliminating the micro-interruptions that pull you out of deep concentration."
        ]
      }
    ]
  },
  {
    slug: "why-we-choose-aerospace-aluminum",
    title: "Why We Choose Aerospace Aluminum",
    excerpt:
      "Exploring the thermal dissipation benefits and sheer durability of our casing materials.",
    date: "SEPTEMBER 28, 2026",
    category: "Materials",
    readTime: "5 MIN READ",
    sections: [
      {
        heading: "The Chassis as a Functional Heatsink",
        paragraphs: [
          "High-speed Thunderbolt controllers and multi-port power delivery boards generate concentrated heat in compact spaces. Plastic enclosures trap that warmth, forcing internal chips to throttle transfer speeds or power output.",
          "CNC-machined 6061-T6 aluminum turns the entire exterior shell into a continuous passive heatsink. Thermal interface pads couple hot silicon directly to the metal body, spreading heat evenly and keeping sustained throughput stable."
        ]
      },
      {
        heading: "Built to Outlast Device Cycles",
        paragraphs: [
          "Type-2 bead-blasted anodizing forms a ceramic-hard oxide layer integrated into the metal itself. Unlike painted coatings that chip in a travel sleeve, anodized aluminum ages gracefully through years of airport security trays and daily commutes."
        ]
      }
    ]
  },
  {
    slug: "the-death-of-the-setup-photo",
    title: "The Death of the Setup Photo",
    excerpt:
      "A manifesto on building workspaces for deep work rather than social media aesthetics.",
    date: "SEPTEMBER 10, 2026",
    category: "Philosophy",
    readTime: "4 MIN READ",
    sections: [
      {
        heading: "Performance Over Stagecraft",
        paragraphs: [
          "Modern desk culture often confuses symmetry with utility. Desks staged purely for photographs hide real cables off-frame, sacrifice ergonomics for minimalism, and prioritize novelty props over reliable tools.",
          "A genuine workstation is unapologetically functional. It adapts cleanly when you undock your laptop in two seconds for a flight, and restores dual displays, gigabit Ethernet, and full power with a single magnetic click when you return."
        ]
      },
      {
        heading: "Minimalism as Subtraction of Friction",
        paragraphs: [
          "True minimalism is measured in hours saved and distractions removed—not empty surface area. Every KINETIC peripheral earns its footprint by consolidating three inferior accessories into one dependable instrument."
        ]
      }
    ]
  },
  {
    slug: "understanding-thunderbolt-4",
    title: "Understanding Thunderbolt 4",
    excerpt:
      "A deep dive into bandwidth allocation and why we refuse to compromise on I/O standards.",
    date: "AUGUST 15, 2026",
    category: "Tech",
    readTime: "5 MIN READ",
    sections: [
      {
        heading: "40 Gbps With Guaranteed Minimums",
        paragraphs: [
          "Not all USB-C cables and hubs are created equal. While standard USB-C allows wide variance in video support and data throughput, Thunderbolt 4 enforces strict baselines: 40 Gbps bidirectional bandwidth, dual 4K display support, and 32 Gbps dedicated PCIe data throughput.",
          "That guaranteed PCIe lane allocation is why external NVMe scratch disks maintain multi-gigabyte-per-second speeds even while driving high-refresh-rate monitors over the same single host cable."
        ]
      },
      {
        heading: "Dynamic Bandwidth Allocation",
        paragraphs: [
          "Instead of starving peripherals when displays wake up, Thunderbolt dynamically prioritizes DisplayPort packets alongside USB and PCIe traffic. Combined with 100W host charging and active signal retiming, a single port replaces an entire tangle of legacy workstation cabling."
        ]
      }
    ]
  }
];

export function getArticleBySlug(slug: string): JournalArticle | undefined {
  return JOURNAL_ARTICLES.find((article) => article.slug === slug);
}
