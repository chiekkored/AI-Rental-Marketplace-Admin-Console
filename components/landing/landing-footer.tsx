import Link from "next/link";

const footerLinks = [
  { href: "/help-center", label: "Help Center" },
  { href: "/contact-us", label: "Contact Us" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms and Conditions" },
] as const;

export function LandingFooter() {
  return (
    <footer className="bg-foreground px-5 py-12 text-background sm:px-8 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-sm">
          <Link className="text-2xl font-semibold" href="/">
            Lend
          </Link>
          <p className="mt-4 text-sm leading-6 text-background/70">
            A peer-to-peer rental marketplace for items, vehicles, stays, and spaces nearby.
          </p>
          <p className="mt-4 text-sm leading-6 text-background/70">© 2026 Lend. All rights reserved.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-background/70">
          {footerLinks.map((link) => (
            <Link className="transition hover:text-background" href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
