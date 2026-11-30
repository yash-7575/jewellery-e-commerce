import type { Metadata } from "next";
import { Breadcrumbs } from "@/components";

export const metadata: Metadata = {
  title: "FAQ — SANSHUBH ALANKAR",
  description:
    "Answers from SanShubh Alankar — one gram gold plating, imitation jewellery care, ordering, pan-India shipping, and returns.",
};

const FAQS = [
  {
    question: "What is One Gram Gold jewellery?",
    answer:
      "One Gram Gold jewellery is crafted on a fine brass or copper alloy base and finished with a rich micro-gold plating that closely matches the warmth and detailing of traditional gold jewellery. It gives you the look and feel of real gold for weddings, festivals, and daily wear at an accessible price (₹399–₹2,499).",
  },
  {
    question: "How long does the gold plating last?",
    answer:
      "With simple care, our one gram gold and antique-finish pieces retain their shine for years. Keep them away from perfume, water, sweat, and harsh chemicals, wipe them gently with a soft dry cloth after use, and store each piece in an airtight zip pouch.",
  },
  {
    question: "Are your pieces safe for sensitive skin?",
    answer:
      "Yes. We curate skin-friendly, lead-free and nickel-free finishes wherever possible so earrings, chokers, and bangles stay comfortable through long wedding celebrations and everyday wear.",
  },
  {
    question: "How do I place an order?",
    answer:
      "You can order directly on our website with secure Razorpay checkout (UPI, cards, and netbanking). Prefer a quick chat first? You can also reach out to us via Instagram DM at @sanshubh_alankar or WhatsApp for close-up photos, styling help, or assisted orders.",
  },
  {
    question: "Where are you based and where do you ship?",
    answer:
      "SanShubh Alankar is based in Pune, Maharashtra, and we ship across India. Orders are packed carefully in protective boxes and pouches and typically arrive within 5–7 working days.",
  },
  {
    question: "How do I choose the right bangle or ring size?",
    answer:
      "Most of our rings are adjustable, and bangles are available in standard Indian sizes (2.4, 2.6, 2.8) — check the product details for each piece. If you are unsure about sizing, message us with your inner diameter in centimetres and we will help you pick the right fit.",
  },
  {
    question: "Do you offer bridal sets and bulk festive gifting?",
    answer:
      "Yes! We curate complete bridal and bridesmaid sets, as well as bulk return gifts for weddings, haldi, mehendi, and festive occasions. Write to us at hello@sanshubhalankar.in or DM @sanshubh_alankar with your quantity and event date.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept UPI (Google Pay, PhonePe, Paytm), credit and debit cards, and netbanking in Indian Rupees via Razorpay. Every online transaction is encrypted and confirmed instantly.",
  },
  {
    question: "What is your return or exchange policy?",
    answer:
      "We accept returns or exchanges within 7 days of delivery for unworn pieces in their original packaging, or if an item arrives damaged in transit. Please share a brief unboxing video for transit damage claims so we can resolve it promptly.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-12 md:py-16">
      <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />

      <div className="mt-8 max-w-2xl">
        <h1 className="font-serif text-5xl font-medium tracking-tight md:text-6xl">
          Frequently asked <span className="font-serif-i">questions.</span>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">
          Everything you need to know about our one gram gold &amp; premium imitation jewellery,
          care, sizing, and pan-India delivery. Still have a question? Write to us anytime.
        </p>
      </div>

      <div className="mt-12 max-w-3xl">
        {FAQS.map((faq) => (
          <details
            key={faq.question}
            className="group border-b border-forest/15 py-5"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-xl text-ink transition-colors hover:text-forest [&::-webkit-details-marker]:hidden">
              <span>{faq.question}</span>
              <span className="shrink-0 font-sans text-2xl font-light text-forest transition-transform duration-200 group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/85">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
