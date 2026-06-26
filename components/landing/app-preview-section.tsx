import { AppPreview } from "./app-preview";
import { SectionHeading } from "./section-heading";

export function AppPreviewSection() {
  return (
    <section className="bg-background px-5 py-20 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          description={
            "See how Lend helps people browse rentals, check details, choose " +
            "dates, coordinate in chat, and keep track of rentals."
          }
          eyebrow="App preview"
          title="A simple way to rent what you need nearby."
        />
        <div className="mt-12">
          <AppPreview />
        </div>
      </div>
    </section>
  );
}
