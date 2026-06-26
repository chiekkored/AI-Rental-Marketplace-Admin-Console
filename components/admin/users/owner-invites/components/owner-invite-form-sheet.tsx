"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  createOwnerInviteCode,
  OWNER_INVITE_PERK_CHOICES,
  OWNER_INVITE_STATUSES,
  slugifyOwnerInvite,
  type OwnerInvite,
  type OwnerInviteStatus,
} from "@/lib/owner-invites";

import {
  categoryQueryKeys,
  listAdminCategories,
} from "@/components/admin/settings/categories/data/category-queries";
import type { AdminCategory } from "@/lib/admin-categories";
import {
  defaultOwnerInviteInput,
  ownerInviteToInput,
  prepareOwnerInviteInput,
  type OwnerInviteInput,
} from "../data/owner-invite-queries";

const NO_CATEGORY_VALUE = "__none__";

type OwnerInviteFormSheetProps = {
  children: React.ReactNode;
  invite?: OwnerInvite;
  loading?: boolean;
  onSubmit: (input: OwnerInviteInput) => Promise<void>;
};

export function OwnerInviteFormSheet({
  children,
  invite,
  loading = false,
  onSubmit,
}: OwnerInviteFormSheetProps) {
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState<OwnerInviteInput>(() =>
    invite ? ownerInviteToInput(invite) : defaultOwnerInviteInput(),
  );
  const [error, setError] = React.useState<string | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = React.useState(false);
  const [codeManuallyEdited, setCodeManuallyEdited] = React.useState(false);
  const editing = !!invite;

  const categoriesQuery = useQuery({
    queryKey: categoryQueryKeys.list(),
    queryFn: listAdminCategories,
    enabled: open,
  });

  const categoryOptions = React.useMemo(
    () => buildCategoryOptions(categoriesQuery.data ?? [], input.targetCategory),
    [categoriesQuery.data, input.targetCategory],
  );

  React.useEffect(() => {
    if (!open) return;
    setInput(invite ? ownerInviteToInput(invite) : defaultOwnerInviteInput());
    setError(null);
    setSlugManuallyEdited(false);
    setCodeManuallyEdited(false);
  }, [invite, open]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await onSubmit(prepareOwnerInviteInput(input));
      setOpen(false);
    } catch (nextError) {
      console.error("[owner-invites] submit failed", nextError);
      setError(nextError instanceof Error ? nextError.message : "Unable to save invite.");
    }
  }

  function handleDisplayNameChange(value: string) {
    setInput((current) => ({
      ...current,
      code:
        editing || codeManuallyEdited || !value.trim()
          ? current.code
          : createStableInviteCode(value, current.code),
      displayName: value,
      slug:
        editing || slugManuallyEdited
          ? current.slug
          : slugifyOwnerInvite(value),
    }));
  }

  function regenerateSlug() {
    setInput((current) => ({
      ...current,
      slug: slugifyOwnerInvite(current.displayName),
    }));
    setSlugManuallyEdited(false);
  }

  function regenerateCode() {
    setInput((current) => ({
      ...current,
      code: createOwnerInviteCode(current.displayName),
    }));
    setCodeManuallyEdited(false);
  }

  function togglePerk(perk: string) {
    setInput((current) => ({
      ...current,
      perks: current.perks.includes(perk)
        ? current.perks.filter((item) => item !== perk)
        : [...current.perks, perk],
    }));
  }

  return (
    <Sheet onOpenChange={setOpen} open={open}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-full overflow-hidden sm:max-w-2xl">
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={submit}>
          <SheetHeader className="pr-10">
            <SheetTitle>{editing ? "Edit owner invite" : "Create owner invite"}</SheetTitle>
            <SheetDescription>
              Create a personalized invite link using /invite/[slug]. Do not use this as business verification.
            </SheetDescription>
          </SheetHeader>

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 pb-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Owner or business display name">
                <Input
                  onChange={(event) => handleDisplayNameChange(event.target.value)}
                  placeholder="Juan Camera Rentals"
                  value={input.displayName}
                />
              </Field>

              <Field label="Invite slug">
                <div className="flex gap-2">
                  <Input
                    className="min-w-0"
                    disabled={editing}
                    onChange={(event) => {
                      setSlugManuallyEdited(true);
                      setInput((current) => ({
                        ...current,
                        slug: slugifyOwnerInvite(event.target.value),
                      }));
                    }}
                    placeholder="juan-camera-rentals"
                    value={input.slug}
                  />
                  {!editing ? (
                    <Button
                      disabled={!input.displayName.trim()}
                      onClick={regenerateSlug}
                      size="icon"
                      type="button"
                      variant="outline"
                    >
                      <RefreshCw />
                      <span className="sr-only">Regenerate slug from name</span>
                    </Button>
                  ) : null}
                </div>
              </Field>

              <Field label="Invite code">
                <div className="flex gap-2">
                  <Input
                    className="min-w-0"
                    onChange={(event) => {
                      setCodeManuallyEdited(true);
                      setInput((current) => ({ ...current, code: event.target.value }));
                    }}
                    placeholder="JUAN-8K2"
                    value={input.code}
                  />
                  <Button
                    disabled={!input.displayName.trim()}
                    onClick={regenerateCode}
                    size="icon"
                    type="button"
                    variant="outline"
                  >
                    <RefreshCw />
                    <span className="sr-only">Regenerate invite code</span>
                  </Button>
                </div>
              </Field>

              <Field label="Status">
                <Select
                  disabled={input.status === "Claimed"}
                  onValueChange={(value) =>
                    setInput((current) => ({ ...current, status: value as OwnerInviteStatus }))
                  }
                  value={input.status}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {OWNER_INVITE_STATUSES.filter((status) => status !== "Claimed").map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                    {input.status === "Claimed" ? <SelectItem value="Claimed">Claimed</SelectItem> : null}
                  </SelectContent>
                </Select>
              </Field>

              <Field label="Target location">
                <Input
                  onChange={(event) => setInput((current) => ({ ...current, targetLocation: event.target.value }))}
                  placeholder="Cebu City"
                  value={input.targetLocation}
                />
              </Field>

              <Field label="Target category">
                <Select
                  disabled={categoriesQuery.isLoading}
                  onValueChange={(value) =>
                    setInput((current) => ({
                      ...current,
                      targetCategory: value === NO_CATEGORY_VALUE ? "" : value,
                    }))
                  }
                  value={input.targetCategory || NO_CATEGORY_VALUE}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={categoriesQuery.isLoading ? "Loading categories..." : "Select category"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_CATEGORY_VALUE}>No target category</SelectItem>
                    {categoryOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label="Expires at">
                <Input
                  onChange={(event) =>
                    setInput((current) => ({
                      ...current,
                      expiresAt: event.target.value ? new Date(`${event.target.value}T23:59:59`) : null,
                    }))
                  }
                  type="date"
                  value={input.expiresAt ? input.expiresAt.toISOString().slice(0, 10) : ""}
                />
              </Field>

              <Field label="Max claims">
                <Input
                  min={1}
                  max={20}
                  onChange={(event) =>
                    setInput((current) => ({ ...current, maxClaims: Number(event.target.value) || 1 }))
                  }
                  type="number"
                  value={input.maxClaims}
                />
              </Field>
            </div>

            <Field label="Perks">
              <div className="grid gap-2 sm:grid-cols-2">
                {OWNER_INVITE_PERK_CHOICES.map((perk) => {
                  const selected = input.perks.includes(perk);
                  return (
                    <Button
                      aria-pressed={selected}
                      className="h-auto min-h-10 items-start justify-start whitespace-normal py-3 text-left leading-5"
                      key={perk}
                      onClick={() => togglePerk(perk)}
                      type="button"
                      variant={selected ? "default" : "outline"}
                    >
                      {perk}
                    </Button>
                  );
                })}
              </div>
            </Field>

            <Field label="Internal notes">
              <Textarea
                onChange={(event) => setInput((current) => ({ ...current, adminNotes: event.target.value }))}
                placeholder="Private admin notes"
                rows={3}
                value={input.adminNotes}
              />
            </Field>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <SheetFooter className="border-t bg-background pt-4">
            <Button disabled={loading} type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button disabled={loading} type="submit">
              {loading ? "Saving..." : editing ? "Save changes" : "Create invite"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function Field({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function createStableInviteCode(displayName: string, currentCode: string) {
  const suffix = currentCode.match(/-([A-Z0-9]{3})$/i)?.[1]?.toUpperCase();
  if (!suffix) {
    return createOwnerInviteCode(displayName);
  }

  return `${createOwnerInviteCode(displayName).split("-")[0]}-${suffix}`;
}

function buildCategoryOptions(categories: AdminCategory[], currentValue: string) {
  const activeCategories = categories.filter((category) => category.isActive);
  const options = activeCategories.map((category) => ({
    label: getCategoryLabel(category, categories),
    value: category.name,
  }));

  if (
    currentValue &&
    !options.some((option) => option.value === currentValue)
  ) {
    return [{ label: currentValue, value: currentValue }, ...options];
  }

  return options;
}

function getCategoryLabel(category: AdminCategory, categories: AdminCategory[]) {
  if (!category.parentId) {
    return category.name;
  }

  const parent = categories.find((item) => item.id === category.parentId);
  return parent ? `${parent.name} / ${category.name}` : category.name;
}
