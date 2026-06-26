import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import { AppPreview } from "./app-preview";

export function LandingHero() {
  return (
    <section className="overflow-hidden border-b border-border bg-[#fffdf8]">
      <div
        className={[
          "mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-7xl",
          "items-center gap-12 px-5 py-16 sm:px-8",
          "lg:grid-cols-[minmax(0,0.74fr)_minmax(560px,1.26fr)]",
          "lg:px-10 lg:py-20",
          "xl:grid-cols-[minmax(0,0.72fr)_minmax(660px,1.28fr)]",
        ].join(" ")}
      >
        <div
          className={[
            "motion-safe:animate-in motion-safe:fade-in",
            "motion-safe:slide-in-from-bottom-4 motion-safe:duration-700",
          ].join(" ")}
        >
          <p
            className={[
              "inline-flex rounded-full border border-primary/20",
              "bg-primary/10 px-4 py-2 text-sm font-medium text-primary",
            ].join(" ")}
          >
            Coming soon
          </p>
          <h1 className="mt-7 max-w-4xl text-5xl font-semibold tracking-normal text-foreground sm:text-6xl lg:text-7xl">
            Rent what you need. Lend what you own.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
            Lend is a peer-to-peer rental marketplace for items, vehicles,
            stays, and spaces nearby.
          </p>
          <p className="mt-4 text-sm font-medium text-foreground">
            Built for rentals, not loans or financing.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="h-12 rounded-full px-6">
              <Link href="/early-access">
                Get early access
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              className="h-12 rounded-full px-6"
              variant="outline"
            >
              <Link href="#how-it-works">
                See how it works
                <ArrowDown aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>

        <AppPreview compact />
      </div>
    </section>
  );
}
