import type { Metadata } from "next";
import { Breadcrumbs } from "@/components";

export const metadata: Metadata = {
  title: "Care Guide — SANSHUBH ALANKAR",
  description:
    "How to care for one gram gold, antique gold, American diamond, and oxidised silver imitation jewellery so its sparkle lasts.",
};

const SECTIONS = [
  {
    title: "One Gram Gold & Antique Gold",
    body: "Micro-plated one gram gold and antique finishes keep their warm lustre longest when kept dry. Make jewellery the last thing you put on after perfume, hairspray, and lotions have dried, and the first thing you take off when you return home. Wipe gently with a dry, soft cotton cloth before storing.",
  },
  {
    title: "American Diamond, Kundan & Polki",
    body: "Stone-studded pieces — including American diamond, ruby, emerald, polki, and pearl designs — should never be soaked in water or cleaned with liquid jewellery dips. Dust them lightly with a dry, soft-bristled brush or microfibre cloth to keep every facet bright without loosening the setting.",
  },
  {
    title: "Rose Gold & Oxidised Silver",
    body: "Store rose gold and oxidised silver pieces separately from gold-plated jewellery to prevent scratching or colour transfer. Airtight zip-lock pouches keep humidity out and slow down natural tarnishing, especially during Pune's monsoon months.",
  },
];

const DO_AND_DONT = [
  {
    doIt: [
      "Store each piece individually in an airtight zip pouch or dry box",
      "Wipe gently with a soft dry cloth after every wear to remove sweat and oils",
      "Put on jewellery last — after makeup, perfume, and hair products",
      "Remove bangles, rings, and chains before bathing, swimming, or exercising",
    ],
    avoid: [
      "Direct contact with perfume, deodorant, hairspray, or sanitisers",
      "Water, moisture, soaps, and liquid chemical cleaners",
      "Storing in velvet-lined boxes in humid rooms without a zip pouch",
      "Tossing multiple pieces together where stones and clasps can scratch plating",
    ],
  },
];

export default function CareGuidePage() {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-12 md:py-16">
      <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Care Guide" }]} />

      <div className="mt-8 max-w-2xl">
        <h1 className="font-serif text-5xl font-medium tracking-tight md:text-6xl">
          Keep the sparkle <span className="font-serif-i">lasting longer.</span>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">
          A few simple habits protect one gram gold plating and delicate imitation stones for
          years of festive and everyday wear.
        </p>
      </div>

      <div className="mt-14 space-y-8">
        {SECTIONS.map((section) => (
          <section
            key={section.title}
            className="border border-forest/15 bg-creamLight p-8 md:p-10"
          >
            <h2 className="font-serif text-3xl font-medium tracking-tight text-forest">
              {section.title}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/85">
              {section.body}
            </p>
          </section>
        ))}
      </div>

      <section className="mt-12">
        {DO_AND_DONT.map((list) => (
          <div
            key="do-dont"
            className="grid grid-cols-1 gap-8 md:grid-cols-2"
          >
            <div className="border border-forest/15 p-8">
              <h2 className="font-serif text-2xl font-medium text-forest">
                Do
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink/85">
                {list.doIt.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="font-serif text-forest">—</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-forest/15 bg-creamLight p-8">
              <h2 className="font-serif text-2xl font-medium text-forest">
                Avoid
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink/85">
                {list.avoid.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="font-serif text-forest">—</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>

      <section className="mt-12 max-w-2xl">
        <h2 className="font-serif text-3xl font-medium tracking-tight text-forest">
          Need care advice?
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-ink/85">
          Unsure how to store a bridal set or clean an heirloom-style choker? Message us on
          Instagram at @sanshubh_alankar or email hello@sanshubhalankar.in and we will be happy
          to help.
        </p>
      </section>
    </div>
  );
}
