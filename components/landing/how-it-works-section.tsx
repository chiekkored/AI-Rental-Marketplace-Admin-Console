import { howItWorksSteps } from "./landing-data";
import { SectionHeading } from "./section-heading";

export function HowItWorksSection() {
  return (
    <section
      className="border-y border-border bg-[#fffdf8] px-5 py-20 sm:px-8 lg:px-10"
      id="how-it-works"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          description={
            "The rental flow is built around clear listing details, date " +
            "requests, chat, and simple pickup and return records."
          }
          eyebrow="How it works"
          title="Four steps from browsing to return."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {howItWorksSteps.map((step, index) => (
            <article
              className={[
                "motion-safe:animate-in motion-safe:fade-in",
                "motion-safe:slide-in-from-bottom-3 rounded-md",
                "border border-border bg-card p-6 shadow-sm",
                "transition duration-300 hover:-translate-y-1 hover:shadow-md",
                "motion-reduce:transition-none",
                "motion-reduce:hover:translate-y-0",
              ].join(" ")}
              key={step.title}
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex size-11 items-center justify-center rounded-md bg-primary/10 text-primary">
                <step.icon aria-hidden="true" className="size-5" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-normal text-foreground">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
