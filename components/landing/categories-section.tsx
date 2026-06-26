import { categories } from "./landing-data";
import { SectionHeading } from "./section-heading";

export function CategoriesSection() {
  return (
    <section className="border-y border-border bg-[#fffdf8] px-5 py-20 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          description={
            "From weekend plans to one-off projects, Lend is made for " +
            "rentals people may not need to own."
          }
          title="Browse practical rental categories."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <article
              className={[
                "rounded-md border border-border bg-card p-5 shadow-sm",
                "transition duration-300 hover:-translate-y-1 hover:shadow-md",
                "motion-reduce:transition-none",
                "motion-reduce:hover:translate-y-0",
              ].join(" ")}
              key={category.name}
            >
              <category.icon
                aria-hidden="true"
                className="size-5 text-primary"
              />
              <h3 className="mt-4 text-base font-semibold text-foreground">
                {category.name}
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
