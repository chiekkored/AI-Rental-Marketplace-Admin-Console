"use client";

import { MarkdownContent } from "@/components/content/markdown-content";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type MarkdownEditorPreviewProps = {
  label?: string;
  markdown: string;
  onChange: (value: string) => void;
};

export function MarkdownEditorPreview({ label = "Markdown", markdown, onChange }: MarkdownEditorPreviewProps) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="grid gap-2">
        <Label htmlFor="content-markdown">{label}</Label>
        <Textarea
          className="min-h-[560px] font-mono text-sm"
          id="content-markdown"
          onChange={(event) => onChange(event.target.value)}
          value={markdown}
        />
      </div>
      <div className="grid gap-2">
        <Label>Preview</Label>
        <div className="min-h-[560px] overflow-auto rounded-md border bg-background p-5">
          <MarkdownContent markdown={markdown} />
        </div>
      </div>
    </div>
  );
}
