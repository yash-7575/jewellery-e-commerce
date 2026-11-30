import type { Metadata } from "next";
import { Breadcrumbs } from "@/components";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact — SANSHUBH ALANKAR",
  description:
    "Write to SanShubh Alankar in Pune — online orders, bridal styling, WhatsApp & Instagram DM inquiries.",
};

const DETAILS = [
  {
    eyebrow: "Email",
    value: "hello@sanshubhalankar.in",
    href: "mailto:hello@sanshubhalankar.in",
  },
  {
    eyebrow: "Instagram DM",
    value: "@sanshubh_alankar",
    href: "https://instagram.com/sanshubh_alankar",
  },
  {
    eyebrow: "Location",
    value: "Pune, Maharashtra, India",
  },
  {
    eyebrow: "Support Hours",
    value: "Monday to Sunday — 10:00 AM to 8:00 PM IST",
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-12 md:py-16">
      <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Contact" }]} />

      <div className="mt-8 max-w-2xl">
        <h1 className="font-serif text-5xl font-medium tracking-tight md:text-6xl">
          Get in <span className="font-serif-i">touch.</span>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">
          Questions about a bridal set, bangle sizing, bulk gifting, or an order? Write to us
          here, email us, or send a DM to @sanshubh_alankar — we reply personally from Pune.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-14 md:grid-cols-2">
        <div>
          <ContactForm />
        </div>

        <div className="space-y-8">
          <div className="eyebrow">SanShubh Alankar</div>
          <dl className="space-y-6">
            {DETAILS.map((detail) => (
              <div key={detail.eyebrow}>
                <dt className="font-sans text-xs uppercase tracking-[0.22em] text-forest">
                  {detail.eyebrow}
                </dt>
                <dd className="mt-1">
                  {detail.href ? (
                    <a
                      href={detail.href}
                      target={detail.href.startsWith("http") ? "_blank" : undefined}
                      rel={detail.href.startsWith("http") ? "noreferrer" : undefined}
                      className="font-serif text-xl text-ink transition-opacity hover:opacity-70"
                    >
                      {detail.value}
                    </a>
                  ) : (
                    <span className="font-serif text-xl text-ink">{detail.value}</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <div className="border-t border-forest/15 pt-8">
            <p className="text-sm leading-relaxed text-ink/85">
              We accept orders directly through our website as well as via Instagram DM and
              WhatsApp. Planning wedding or festive gifting? Let us know your dates and we will
              help curate matching sets.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
