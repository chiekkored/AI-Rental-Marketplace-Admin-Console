import { Check } from "lucide-react";

import { ownerBenefits, renterBenefits } from "./landing-data";
import { SectionHeading } from "./section-heading";

export function BenefitsSection() {
  return (
    <section className="bg-background px-5 py-20 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          description={
            "Lend is designed for both sides of the rental: people who need " +
            "something for a few days and people with items sitting unused."
          }
          title="Useful for renters and owners."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <BenefitPanel
            id="renters"
            items={renterBenefits}
            label="For renters"
            title="Rent only when you need it."
          />
          <BenefitPanel
            id="owners"
            items={ownerBenefits}
            label="For owners"
            title="Earn from things you already own."
          />
        </div>
      </div>
    </section>
  );
}

type BenefitPanelProps = {
  id: string;
  items: readonly string[];
  label: string;
  title: string;
};

function BenefitPanel({ id, items, label, title }: BenefitPanelProps) {
  return (
    <article
      className="rounded-md border border-border bg-card p-6 shadow-sm sm:p-8"
      id={id}
    >
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
        {label}
      </p>
      <h3 className="mt-3 text-2xl font-semibold tracking-normal text-foreground">
        {title}
      </h3>
      <ul className="mt-7 grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <li
            className="flex gap-3 text-sm leading-6 text-muted-foreground"
            key={item}
          >
            <Check
              aria-hidden="true"
              className="mt-1 size-4 shrink-0 text-primary"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
