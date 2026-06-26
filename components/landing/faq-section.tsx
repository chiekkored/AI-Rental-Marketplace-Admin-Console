import { faqs } from "./landing-data";
import { SectionHeading } from "./section-heading";

export function FaqSection() {
  return (
    <section
      className="border-y border-border bg-[#fffdf8] px-5 py-20 sm:px-8 lg:px-10"
      id="faq"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          description={
            "Straight answers for first-time visitors deciding whether Lend " +
            "is the right place to rent or list."
          }
          title="Common questions."
        />
        <div className="mt-12 divide-y divide-border rounded-md border border-border bg-card shadow-sm">
          {faqs.map((faq) => (
            <details className="group p-6" key={faq.question}>
              <summary className="cursor-pointer list-none text-lg font-semibold text-foreground">
                <span className="flex items-center justify-between gap-6">
                  {faq.question}
                  <span className="text-primary transition group-open:rotate-45">
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
