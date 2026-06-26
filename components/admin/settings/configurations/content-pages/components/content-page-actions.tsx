"use client";

import { Loader2, UploadCloud } from "lucide-react";

import { Button } from "@/components/ui/button";

type ContentPageActionsProps = {
  initialized: boolean;
  onInitialize: () => void;
  onPublish: () => void;
  onSaveDraft: () => void;
  pending: boolean;
};

export function ContentPageActions({
  initialized,
  onInitialize,
  onPublish,
  onSaveDraft,
  pending,
}: ContentPageActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {!initialized ? (
        <Button disabled={pending} onClick={onInitialize} type="button" variant="secondary">
          <UploadCloud />
          Initialize from current content
        </Button>
      ) : null}
      <Button disabled={pending} onClick={onSaveDraft} type="button" variant="outline">
        {pending ? <Loader2 className="animate-spin" /> : null}
        Save draft
      </Button>
      <Button disabled={pending} onClick={onPublish} type="button">
        {pending ? <Loader2 className="animate-spin" /> : null}
        Publish
      </Button>
    </div>
  );
}
