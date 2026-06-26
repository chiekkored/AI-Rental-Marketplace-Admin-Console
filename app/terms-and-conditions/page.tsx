import type { Metadata } from "next";

import { LegalMarkdownDocument } from "@/components/legal/legal-markdown-document";
import { getPublishedContentPage } from "@/lib/content-page-store";
import { formatLegalContentDate, termsAndConditionsFallback } from "@/lib/content-pages";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Terms and Conditions | Lend",
  description:
    "Terms governing use of the Lend rental marketplace, including accounts, listings, bookings, payments, deposits, disputes, and moderation.",
};

export default async function TermsAndConditionsPage() {
  const dynamic = await getPublishedContentPage("terms-and-conditions");
  const markdown = dynamic?.publishedMarkdown?.trim() || termsAndConditionsFallback.markdown;
  const lastUpdated =
    dynamic?.lastUpdated || formatLegalContentDate(dynamic?.publishedAt) || termsAndConditionsFallback.lastUpdated || "";

  return (
    <LegalMarkdownDocument
      description={dynamic?.description || termsAndConditionsFallback.description}
      effectiveDate={dynamic?.effectiveDate || termsAndConditionsFallback.effectiveDate || ""}
      lastUpdated={lastUpdated}
      markdown={markdown}
      title={dynamic?.title || termsAndConditionsFallback.title}
    />
  );
}
