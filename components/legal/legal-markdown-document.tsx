import Link from "next/link";

import { MarkdownContent } from "@/components/content/markdown-content";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type LegalMarkdownDocumentProps = {
  description: string;
  effectiveDate: string;
  lastUpdated: string;
  markdown: string;
  title: string;
};

export function LegalMarkdownDocument({
  description,
  effectiveDate,
  lastUpdated,
  markdown,
  title,
}: LegalMarkdownDocumentProps) {
  const content = markdown.replace(/^# .+(\r?\n)+/, "");
  const sections = getMarkdownSections(content);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-5xl flex-col px-6 py-8 sm:px-8 lg:px-10">
        <nav className="flex flex-wrap items-center justify-between gap-4 text-sm">
          <Link className="font-semibold text-foreground" href="/">
            Lend
          </Link>
          <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
            <Link className="transition hover:text-foreground" href="/help-center">
              Help Center
            </Link>
            <Link className="transition hover:text-foreground" href="/privacy-policy">
              Privacy Policy
            </Link>
            <Link className="transition hover:text-foreground" href="/terms-and-conditions">
              Terms and Conditions
            </Link>
          </div>
        </nav>

        <header className="pt-16">
          <Badge className="mb-5" variant="secondary">
            Legal
          </Badge>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-normal text-foreground sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg">{description}</p>
          <div className="mt-6 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
            <p>
              <span className="font-medium text-foreground">Effective date:</span> {effectiveDate}
            </p>
            <p>
              <span className="font-medium text-foreground">Last updated:</span> {lastUpdated}
            </p>
          </div>
        </header>

        <Separator className="my-10" />

        <div className={sections.length ? "grid gap-10 lg:grid-cols-[240px_1fr]" : ""}>
          {sections.length ? (
            <aside className="hidden lg:block">
              <div className="sticky top-8 space-y-3 text-sm">
                <p className="font-medium text-foreground">Sections</p>
                <ol className="space-y-2 text-muted-foreground">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a className="transition hover:text-foreground" href={`#${section.id}`}>
                        {section.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          ) : null}

          <article className="max-w-3xl">
            <MarkdownContent headingIds={sections.map((section) => section.id)} markdown={content} />
          </article>
        </div>
      </div>
    </main>
  );
}

type MarkdownSection = {
  id: string;
  title: string;
};

function getMarkdownSections(markdown: string): MarkdownSection[] {
  const sections: MarkdownSection[] = [];
  const usedIds = new Map<string, number>();

  for (const match of markdown.matchAll(/^##\s+(.+)$/gm)) {
    const title = plainHeadingText(match[1]);
    if (!title) continue;

    const baseId = slugifyHeading(title) || `section-${sections.length + 1}`;
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);

    sections.push({
      id: count ? `${baseId}-${count + 1}` : baseId,
      title,
    });
  }

  return sections;
}

function plainHeadingText(value: string) {
  return value
    .replace(/\s+#+\s*$/, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .trim();
}

function slugifyHeading(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
