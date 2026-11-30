import type { Metadata } from "next";
import { Breadcrumbs } from "@/components";

export const metadata: Metadata = {
  title: "Shipping & Returns — SANSHUBH ALANKAR",
  description:
    "Pan-India shipping from Pune, Maharashtra with protective packaging and 7-day returns for unworn or transit-damaged pieces.",
};

export default function ShippingReturnsPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-12 md:py-16">
      <Breadcrumbs
        trail={[{ label: "Home", href: "/" }, { label: "Shipping & Returns" }]}
      />

      <div className="mt-8 max-w-2xl">
        <h1 className="font-serif text-5xl font-medium tracking-tight md:text-6xl">
          Shipping <span className="font-serif-i">&amp; returns.</span>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">
          Every order is hand-checked, cushioned in protective packaging, and dispatched from
          Pune to doorsteps across India.
        </p>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-12 md:grid-cols-2">
        <section>
          <h2 className="font-serif text-3xl font-medium tracking-tight text-forest">
            Shipping
          </h2>
          <ul className="mt-6 space-y-4 text-sm leading-relaxed text-ink/85">
            <li>
              <span className="font-medium text-ink">Pan-India delivery.</span>{" "}
              Dispatched from Pune, Maharashtra with delivery across India in 5–7 working days
              (2–3 days within Pune and Mumbai).
            </li>
            <li>
              <span className="font-medium text-ink">Careful packaging.</span> Each piece is
              packed in a protective box and zip pouch so delicate stones and plating travel
              safely.
            </li>
            <li>
              <span className="font-medium text-ink">Tracking updates.</span> Once your order
              is dispatched, your courier tracking details are shared via email or WhatsApp
              within 24 hours.
            </li>
            <li>
              <span className="font-medium text-ink">Urgent wedding orders.</span> Need a
              bridal or festive piece quickly? Message us on @sanshubh_alankar before ordering
              and we will check express dispatch options.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-3xl font-medium tracking-tight text-forest">
            Returns &amp; Exchanges
          </h2>
          <ul className="mt-6 space-y-4 text-sm leading-relaxed text-ink/85">
            <li>
              <span className="font-medium text-ink">7-day return window.</span> Unworn pieces
              may be returned or exchanged within 7 days of delivery in their original
              packaging and pouches.
            </li>
            <li>
              <span className="font-medium text-ink">Transit damage protection.</span> Please
              record a short unboxing video when opening your parcel. In the rare event of
              transit damage, share the video within 48 hours for a prompt replacement or
              refund.
            </li>
            <li>
              <span className="font-medium text-ink">Quick refunds.</span> Once the returned
              piece is received and inspected, refunds are processed to your original payment
              method within 5–7 business days.
            </li>
          </ul>
        </section>
      </div>

      <section className="mt-16 border-t border-forest/15 pt-10">
        <h2 className="font-serif text-3xl font-medium tracking-tight text-forest">
          A word on care
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/85">
          To keep your one gram gold and imitation jewellery shining like new, avoid direct
          contact with water, perfume, and sprays, wipe gently with a dry cloth after wearing,
          and store each piece in an airtight zip pouch. See our Care Guide for detailed tips.
        </p>
      </section>
    </div>
  );
}
