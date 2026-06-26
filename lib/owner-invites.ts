import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";

import {
  getFirebaseFunctions,
  hasFirebaseConfig,
  missingFirebaseConfig,
} from "@/lib/firebase";

export const OWNER_INVITE_STATUSES = [
  "Draft",
  "Active",
  "Claimed",
  "Expired",
  "Disabled",
] as const;

export type OwnerInviteStatus = (typeof OWNER_INVITE_STATUSES)[number];

export const OWNER_INVITE_DEFAULT_PERKS = [
  "Founding Owner badge",
  "Priority listing review",
  "Assisted listing setup",
  "Featured placement for first approved listing",
] as const;

export const OWNER_INVITE_PERK_CHOICES = [
  "Founding Owner badge",
  "Priority listing review",
  "Assisted listing setup",
  "Featured placement for first approved listing",
  "Listing photo and content guidance",
  "Early access to owner tools",
  "Direct onboarding support",
  "First payout transfer fee covered by Lend",
] as const;

export type OwnerInvite = {
  id: string;
  claimCount: number;
  claimedAt: Date | null;
  claimedByUid: string | null;
  code: string;
  codeHash: string;
  createdAt: Date | null;
  createdBy: string | null;
  displayName: string;
  expiresAt: Date | null;
  lastOpenedAt: Date | null;
  maxClaims: number;
  openCount: number;
  perks: string[];
  slug: string;
  status: OwnerInviteStatus;
  targetCategory: string | null;
  targetLocation: string | null;
  updatedAt: Date | null;
};

export type PublicOwnerInvite = {
  id: string;
  code: string;
  displayName: string;
  expiresAt: number | null;
  perks: string[];
  slug: string;
  status: OwnerInviteStatus;
  targetCategory: string | null;
  targetLocation: string | null;
};

export type ResolveOwnerInviteResult = {
  invite: PublicOwnerInvite | null;
};

export async function resolveOwnerInvite(slug: string) {
  if (!hasFirebaseConfig) {
    throw new Error(
      `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`,
    );
  }

  const callable = httpsCallable<{ slug: string }, ResolveOwnerInviteResult>(
    getFirebaseFunctions(),
    "resolveOwnerInvite",
  );
  const result = await callable({ slug });
  return result.data.invite;
}

export async function recordOwnerInviteOpen(slug: string) {
  if (!hasFirebaseConfig) {
    return;
  }

  const callable = httpsCallable<{ slug: string }, { ok: boolean }>(
    getFirebaseFunctions(),
    "recordOwnerInviteOpen",
  );
  await callable({ slug });
}

export function mapOwnerInvite(
  snapshot: QueryDocumentSnapshot<DocumentData>,
): OwnerInvite {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    claimCount: asNumber(data.claimCount) ?? 0,
    claimedAt: toDate(data.claimedAt),
    claimedByUid: asString(data.claimedByUid),
    code: asString(data.code) ?? "",
    codeHash: asString(data.codeHash) ?? "",
    createdAt: toDate(data.createdAt),
    createdBy: asString(data.createdBy),
    displayName: asString(data.displayName) ?? "",
    expiresAt: toDate(data.expiresAt),
    lastOpenedAt: toDate(data.lastOpenedAt),
    maxClaims: asNumber(data.maxClaims) ?? 1,
    openCount: asNumber(data.openCount) ?? 0,
    perks: asStringArray(data.perks),
    slug: asString(data.slug) ?? snapshot.id,
    status: asOwnerInviteStatus(data.status),
    targetCategory: asString(data.targetCategory),
    targetLocation: asString(data.targetLocation),
    updatedAt: toDate(data.updatedAt),
  };
}

export function buildOwnerInviteSearchText(invite: OwnerInvite) {
  return [
    invite.id,
    invite.displayName,
    invite.slug,
    invite.code,
    invite.status,
    invite.targetCategory,
    invite.targetLocation,
    invite.claimedByUid,
  ]
    .filter(Boolean)
    .join(" ");
}

export function formatOwnerInviteDate(value: Date | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    year: "numeric",
  }).format(value);
}

export function slugifyOwnerInvite(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function normalizeOwnerInviteCode(value: string) {
  return value.trim().toUpperCase();
}

export async function hashOwnerInviteCode(value: string) {
  const normalized = normalizeOwnerInviteCode(value);
  const bytes = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function createOwnerInviteCode(displayName: string) {
  const prefix =
    slugifyOwnerInvite(displayName)
      .split("-")
      .find(Boolean)
      ?.replace(/[^a-z0-9]/g, "")
      .slice(0, 6)
      .toUpperCase() || "LEND";
  const suffix = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `${prefix}-${suffix}`;
}

function asString(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string" && !!item.trim());
}

function asOwnerInviteStatus(value: unknown): OwnerInviteStatus {
  return OWNER_INVITE_STATUSES.includes(value as OwnerInviteStatus)
    ? (value as OwnerInviteStatus)
    : "Draft";
}

function toDate(value: unknown): Date | null {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return value;
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate();
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "_seconds" in value &&
    typeof value._seconds === "number"
  ) {
    return new Date(value._seconds * 1000);
  }

  return null;
}
