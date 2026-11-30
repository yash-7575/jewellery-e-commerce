import Link from "next/link";
import { default as NewsletterForm } from "./NewsletterForm";

const SHOP_LINKS = [
  { label: "Rings", href: "/shop/rings" },
  { label: "Necklaces", href: "/shop/necklaces" },
  { label: "Earrings", href: "/shop/earrings" },
  { label: "Bangles", href: "/shop/bangles" },
  { label: "Bridal", href: "/shop/bridal" },
];

const HELP_LINKS = [
  { label: "Contact", href: "/contact" },
  { label: "Shipping & Returns", href: "/shipping-returns" },
  { label: "FAQ", href: "/faq" },
  { label: "Care Guide", href: "/care-guide" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-forest/20 bg-cream text-forest pt-16 pb-10">
      <div className="mx-auto max-w-[1400px] px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <div className="font-serif text-xl tracking-[0.2em] font-medium">SANSHUBH ALANKAR</div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-muted">
              Beauty That Sparkles, Elegance That Lasts.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              One Gram Gold &amp; Premium Imitation Jewellery — bridal, antique &amp; daily wear from Pune, India.
            </p>
          </div>

          <div>
            <p className="mb-3 text-xs text-muted">Shop</p>
            <ul className="space-y-1.5 text-sm">
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:opacity-70 transition-opacity">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-xs text-muted">Help</p>
            <ul className="space-y-1.5 text-sm">
              {HELP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:opacity-70 transition-opacity">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-xs text-muted">Newsletter</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-forest/20 pt-6">
          <p className="text-xs text-muted">© SANSHUBH ALANKAR 2026 · Pune, India</p>
          <div className="flex items-center gap-4 text-muted">
            <a
              href="https://instagram.com/sanshubh_alankar"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram @sanshubh_alankar"
              className="hover:opacity-70 transition-opacity"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}