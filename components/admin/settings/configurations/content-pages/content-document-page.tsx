"use client";

import type { ContentPageSlug } from "@/lib/content-pages";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Toast } from "@/components/ui/toast";

import { ContentPageActions } from "./components/content-page-actions";
import { ContentPageMetadata } from "./components/content-page-metadata";
import { ContentPagePublishStatus } from "./components/content-page-publish-status";
import { MarkdownEditorPreview } from "./components/markdown-editor-preview";
import { useLegalContentPage } from "./hooks/use-legal-content-page";

type LegalSlug = Extract<ContentPageSlug, "terms-and-conditions" | "privacy-policy">;

type ContentDocumentPageProps = {
  slug: LegalSlug;
};

export function ContentDocumentPage({ slug }: ContentDocumentPageProps) {
  const page = useLegalContentPage(slug);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-normal">{page.title}</h2>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Edit the draft Markdown, preview it, then publish when ready.
          </p>
        </div>
        <ContentPageActions
          initialized={page.initialized}
          onInitialize={page.initialize}
          onPublish={page.publish}
          onSaveDraft={page.saveDraft}
          pending={page.pending}
        />
      </div>

      {page.error ? (
        <p className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          {page.error}
        </p>
      ) : null}

      <Card className="rounded-md">
        <CardHeader>
          <CardTitle>Document settings</CardTitle>
          <CardDescription>These fields control the public page header and legal metadata.</CardDescription>
        </CardHeader>
        <CardContent>
          <ContentPageMetadata
            description={page.description}
            effectiveDate={page.effectiveDate}
            onDescriptionChange={page.setDescription}
            onEffectiveDateChange={page.setEffectiveDate}
            onTitleChange={page.setTitle}
            showDates
            title={page.title}
          />
        </CardContent>
      </Card>

      <MarkdownEditorPreview markdown={page.markdown} onChange={page.setMarkdown} />

      <ContentPagePublishStatus page={page.data} />

      {page.toast ? (
        <Toast message={page.toast.message} onDismiss={() => page.setToast(null)} title={page.toast.title} variant={page.toast.variant} />
      ) : null}
    </div>
  );
}
