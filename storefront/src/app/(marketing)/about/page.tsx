import Image from "next/image";
import type { Metadata } from "next";
import { Button } from "@/components";

export const metadata: Metadata = {
  title: "About — SANSHUBH ALANKAR",
  description:
    "SanShubh Alankar, Pune — One Gram Gold & Premium Imitation Jewellery for bridal, antique, festive, and everyday wear. Beauty That Sparkles, Elegance That Lasts.",
};

const CRAFTS = [
  {
    title: "Real-gold finish",
    body: "Every one gram gold and antique-finish piece is micro-plated for a warm, heirloom lustre that mirrors traditional gold jewellery — without the weight or worry of solid gold.",
  },
  {
    title: "Curated for every occasion",
    body: "From Maharashtrian bridal sets, temple haar, and kundan chokers to lightweight American diamond studs and oxidised silver pieces, each design is hand-picked for finish, comfort, and drape.",
  },
  {
    title: "Accessible luxury",
    body: "We believe fine aesthetics should be worn often, not locked away. Priced thoughtfully between ₹399 and ₹2,499, our pieces bring festive grandeur and everyday grace within effortless reach.",
  },
];

const PILLARS = [
  {
    step: "01",
    title: "Rooted in Pune, Maharashtra",
    body: "Born in Pune with a love for classic Indian jewellery silhouettes — from traditional bridal alankar to contemporary rose-gold and American diamond styles.",
  },
  {
    step: "02",
    title: "Quality checked by hand",
    body: "Before any order leaves our Pune studio, every clasp, stone setting, and plating finish is inspected by hand so your piece arrives ready to wear.",
  },
  {
    step: "03",
    title: "Direct to you across India",
    body: "Whether you shop directly on our website, message us on WhatsApp, or DM @sanshubh_alankar on Instagram, we pack every piece securely and ship pan-India.",
  },
  {
    step: "04",
    title: "Made to be worn and loved",
    body: "Designed for weddings, sangeets, festivals, gifting, and everyday elegance — Beauty That Sparkles, Elegance That Lasts.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative w-full">
        <div className="relative h-[62vh] min-h-[480px] w-full overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1600&h=1100&q=80"
            alt="SanShubh Alankar one gram gold and premium imitation jewellery in warm light"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />
          <div className="relative z-10 mx-auto flex h-full max-w-[1400px] items-center px-8">
            <div className="max-w-xl text-cream">
              <div className="eyebrow text-cream/80">Our Story</div>
              <h1 className="mt-3 font-serif text-[48px] leading-[1.05] font-medium tracking-tight md:text-[72px]">
                Beauty that sparkles, <span className="font-serif-i">elegance that lasts.</span>
              </h1>
              <p className="mt-6 max-w-sm text-sm leading-relaxed text-cream/85 md:text-base">
                One Gram Gold &amp; Premium Imitation Jewellery — bridal, antique, festive &amp;
                daily wear curated in Pune, Maharashtra.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our craft */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1400px] px-8 text-center">
          <div className="eyebrow">What We Stand For</div>
          <h2 className="mt-3 font-serif text-5xl font-medium tracking-tight md:text-6xl">
            Timeless alankar, <span className="font-serif-i">made effortless.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted">
            Every SanShubh Alankar piece is selected for fine detailing, skin-friendly comfort,
            and lasting radiance.
          </p>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {CRAFTS.map((craft) => (
              <div
                key={craft.title}
                className="border border-forest/15 bg-creamLight p-8 text-left"
              >
                <h3 className="font-serif text-xl text-forest">{craft.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/85">{craft.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Promise */}
      <section className="bg-forest py-16 text-cream md:py-24">
        <div className="mx-auto max-w-[1400px] px-8">
          <div className="text-center">
            <div className="eyebrow text-cream/70">From Pune to All of India</div>
            <h2 className="mt-3 font-serif text-5xl font-medium tracking-tight md:text-6xl">
              Crafted for <span className="font-serif-i">every celebration.</span>
            </h2>
          </div>

          <ol className="mx-auto mt-14 max-w-3xl">
            {PILLARS.map((pillar, index) => (
              <li
                key={pillar.step}
                className="relative border-l border-cream/25 pb-12 pl-8 last:pb-0"
              >
                {index + 1 < PILLARS.length && (
                  <span className="absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-cream/70 bg-forest" />
                )}
                <div className="font-serif text-4xl font-medium text-cream">
                  {pillar.step}
                </div>
                <div className="mt-1 font-sans text-xs uppercase tracking-[0.22em] text-cream/70">
                  {pillar.title}
                </div>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream/85">
                  {pillar.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Connect */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1400px] px-8 text-center">
          <div className="eyebrow">Connect</div>
          <h2 className="mt-3 font-serif text-5xl font-medium tracking-tight md:text-6xl">
            Shop online or <span className="font-serif-i">say hello in Pune.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted">
            Looking for bridal styling advice, bulk festive gifting, or close-up videos of a
            piece? Reach out online, on WhatsApp, or via Instagram DM.
          </p>

          <div className="mx-auto mt-10 max-w-md">
            <dl className="space-y-4">
              <div>
                <dt className="font-sans text-xs uppercase tracking-[0.22em] text-forest">
                  Based In
                </dt>
                <dd className="mt-1 font-serif text-xl">
                  Pune, Maharashtra, India
                </dd>
              </div>
              <div>
                <dt className="font-sans text-xs uppercase tracking-[0.22em] text-forest">
                  Instagram
                </dt>
                <dd className="mt-1 font-serif text-xl">
                  <a
                    href="https://instagram.com/sanshubh_alankar"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-opacity hover:opacity-70"
                  >
                    @sanshubh_alankar
                  </a>
                </dd>
              </div>
            </dl>

            <div className="mt-12">
              <Button variant="primary" size="lg" href="/contact">
                Get in touch
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
