"use client";

import type { ContentPageActor, ContentPageDocument } from "@/lib/content-pages";

type ContentPagePublishStatusProps = {
  page: ContentPageDocument | null;
};

export function ContentPagePublishStatus({ page }: ContentPagePublishStatusProps) {
  const draftUpdatedAt = page?.draftUpdatedAt ?? null;
  const publishedAt = page?.publishedAt ?? null;
  const hasPendingDraft = Boolean(draftUpdatedAt && (!publishedAt || draftUpdatedAt.getTime() > publishedAt.getTime()));

  return (
    <div className="space-y-2 text-xs text-muted-foreground">
      {hasPendingDraft ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900">
          <p className="font-medium">
            Saved draft from {formatDate(draftUpdatedAt)} by {formatActorName(page?.draftUpdatedBy)} has not yet been
            published.
          </p>
          {page?.draftUpdatedBy?.id ? <p className="mt-1 text-amber-800">ID: {page.draftUpdatedBy.id}</p> : null}
        </div>
      ) : null}

      <p>
        Published: {formatDate(publishedAt)}
        {page?.publishedBy ? (
          <>
            {" "}
            by {page.publishedBy.name}
            <span className="ml-1">ID: {page.publishedBy.id}</span>
          </>
        ) : null}
      </p>
    </div>
  );
}

function formatActorName(actor: ContentPageActor | null | undefined) {
  return actor?.name || "Unknown admin";
}

function formatDate(value: Date | null | undefined) {
  if (!value) return "Not published yet";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(value);
}
