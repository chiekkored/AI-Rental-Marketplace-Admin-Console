import { ShieldCheck } from "lucide-react";

import { safetyItems } from "./landing-data";
import { SectionHeading } from "./section-heading";

export function SafetySection() {
  return (
    <section className="bg-background px-5 py-20 sm:px-8 lg:px-10" id="safety">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          description={
            "Lend helps renters and owners compare details, talk before " +
            "pickup, and keep clearer records during handover and return."
          }
          eyebrow="Safety"
          title="Clearer rentals for both sides."
        />
        <div className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-2">
          {safetyItems.map((item) => (
            <article
              className="flex gap-4 rounded-md border border-border bg-card p-5 shadow-sm"
              key={item}
            >
              <ShieldCheck
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-primary"
              />
              <h3 className="text-base font-medium leading-6 text-foreground">
                {item}
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
