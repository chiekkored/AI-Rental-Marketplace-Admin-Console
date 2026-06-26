import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

import { navItems } from "./landing-data";

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-5 px-5 sm:px-8 lg:px-10">
        <Link
          aria-label="Lend home"
          className="flex items-center gap-2"
          href="/"
        >
          <Image
            alt="Lend"
            className="h-8 w-auto"
            height={40}
            priority
            src="/logo.svg"
            width={90}
          />
        </Link>

        <nav
          aria-label="Landing page navigation"
          className="hidden items-center gap-6 text-sm font-medium text-muted-foreground lg:flex"
        >
          {navItems.map((item) => (
            <Link
              className="transition hover:text-foreground"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Button asChild className="h-9 rounded-full px-4">
          <Link href="/early-access">Get early access</Link>
        </Button>
      </div>
    </header>
  );
}
