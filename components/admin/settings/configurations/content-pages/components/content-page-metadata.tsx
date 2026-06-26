"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ContentPageMetadataProps = {
  description: string;
  effectiveDate?: string;
  onDescriptionChange: (value: string) => void;
  onEffectiveDateChange?: (value: string) => void;
  onTitleChange: (value: string) => void;
  showDates?: boolean;
  title: string;
};

export function ContentPageMetadata({
  description,
  effectiveDate,
  onDescriptionChange,
  onEffectiveDateChange,
  onTitleChange,
  showDates = false,
  title,
}: ContentPageMetadataProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="grid gap-2">
        <Label htmlFor="content-title">Title</Label>
        <Input id="content-title" onChange={(event) => onTitleChange(event.target.value)} value={title} />
      </div>
      {showDates ? (
        <div className="grid gap-2">
          <Label htmlFor="content-effective-date">Effective date</Label>
          <Input
            id="content-effective-date"
            onChange={(event) => onEffectiveDateChange?.(event.target.value)}
            value={effectiveDate ?? ""}
          />
        </div>
      ) : null}
      <div className={showDates ? "grid gap-2 md:col-span-2" : "grid gap-2"}>
        <Label htmlFor="content-description">Description</Label>
        <Input
          id="content-description"
          onChange={(event) => onDescriptionChange(event.target.value)}
          value={description}
        />
      </div>
    </div>
  );
}
