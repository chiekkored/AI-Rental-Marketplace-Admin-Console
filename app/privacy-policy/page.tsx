import type { Metadata } from "next";

import { LegalMarkdownDocument } from "@/components/legal/legal-markdown-document";
import { getPublishedContentPage } from "@/lib/content-page-store";
import { formatLegalContentDate, privacyPolicyFallback } from "@/lib/content-pages";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Privacy Policy | Lend",
  description: "How Lend collects, uses, shares, stores, and protects personal data for its rental marketplace.",
};

export default async function PrivacyPolicyPage() {
  const dynamic = await getPublishedContentPage("privacy-policy");
  const markdown = dynamic?.publishedMarkdown?.trim() || privacyPolicyFallback.markdown;
  const lastUpdated =
    dynamic?.lastUpdated || formatLegalContentDate(dynamic?.publishedAt) || privacyPolicyFallback.lastUpdated || "";

  return (
    <LegalMarkdownDocument
      description={dynamic?.description || privacyPolicyFallback.description}
      effectiveDate={dynamic?.effectiveDate || privacyPolicyFallback.effectiveDate || ""}
      lastUpdated={lastUpdated}
      markdown={markdown}
      title={dynamic?.title || privacyPolicyFallback.title}
    />
  );
}
