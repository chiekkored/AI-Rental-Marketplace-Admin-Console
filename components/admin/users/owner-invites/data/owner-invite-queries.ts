import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
  type Timestamp,
} from "firebase/firestore";

import {
  createOwnerInviteCode,
  hashOwnerInviteCode,
  mapOwnerInvite,
  normalizeOwnerInviteCode,
  OWNER_INVITE_DEFAULT_PERKS,
  slugifyOwnerInvite,
  type OwnerInvite,
  type OwnerInviteStatus,
} from "@/lib/owner-invites";
import {
  getFirebaseAuth,
  getFirebaseFirestore,
  hasFirebaseConfig,
  missingFirebaseConfig,
} from "@/lib/firebase";
import type {
  AdminCursor,
  AdminCursorPage,
} from "@/lib/helpers/use-admin-cursor-pagination";

export const ownerInviteQueryKeys = {
  all: ["admin", "ownerInvites"] as const,
  live: ["admin", "ownerInvites", "live"] as const,
};

export const OWNER_INVITE_LIVE_LIMIT = 50;

export type OwnerInviteInput = {
  displayName: string;
  slug: string;
  code: string;
  expiresAt: Date | null;
  maxClaims: number;
  perks: string[];
  status: OwnerInviteStatus;
  targetCategory: string;
  targetLocation: string;
  adminNotes: string;
};

export async function fetchOwnerInvitePage({
  cursor,
  pageSize,
}: {
  cursor: AdminCursor;
  pageSize: number;
}): Promise<AdminCursorPage<OwnerInvite>> {
  assertFirebaseConfig();

  const inviteQuery = cursor
    ? query(
        collection(getFirebaseFirestore(), "ownerInvites"),
        orderBy("createdAt", "desc"),
        startAfter(cursor),
        limit(pageSize),
      )
    : query(
        collection(getFirebaseFirestore(), "ownerInvites"),
        orderBy("createdAt", "desc"),
        limit(pageSize),
      );
  const snapshot = await getDocs(inviteQuery);

  return mapOwnerInvitePage(snapshot.docs, pageSize);
}

export function listenOwnerInvites({
  onError,
  onNext,
  pageSize = OWNER_INVITE_LIVE_LIMIT,
}: {
  onError: (error: Error) => void;
  onNext: (page: AdminCursorPage<OwnerInvite>) => void;
  pageSize?: number;
}) {
  if (!hasFirebaseConfig) {
    onError(
      new Error(
        `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`,
      ),
    );
    return () => {};
  }

  return onSnapshot(
    query(
      collection(getFirebaseFirestore(), "ownerInvites"),
      orderBy("createdAt", "desc"),
      limit(pageSize),
    ),
    (snapshot) => onNext(mapOwnerInvitePage(snapshot.docs, pageSize)),
    onError,
  );
}

export function defaultOwnerInviteInput(): OwnerInviteInput {
  return {
    adminNotes: "",
    code: "",
    displayName: "",
    expiresAt: defaultExpiryDate(),
    maxClaims: 1,
    perks: [...OWNER_INVITE_DEFAULT_PERKS],
    slug: "",
    status: "Active",
    targetCategory: "",
    targetLocation: "",
  };
}

export function ownerInviteToInput(invite: OwnerInvite): OwnerInviteInput {
  return {
    adminNotes: "",
    code: invite.code,
    displayName: invite.displayName,
    expiresAt: invite.expiresAt,
    maxClaims: invite.maxClaims,
    perks: invite.perks,
    slug: invite.slug,
    status: invite.status === "Claimed" ? "Claimed" : invite.status,
    targetCategory: invite.targetCategory ?? "",
    targetLocation: invite.targetLocation ?? "",
  };
}

export async function createOwnerInvite(input: OwnerInviteInput) {
  assertFirebaseConfig();
  const uid = getFirebaseAuth().currentUser?.uid;
  if (!uid) {
    throw new Error("Admin user is not signed in.");
  }

  const normalized = await normalizeInput(input);
  const inviteRef = doc(getFirebaseFirestore(), "ownerInvites", normalized.slug);
  const existing = await getDoc(inviteRef);
  if (existing.exists()) {
    throw new Error("Invite link already exists.");
  }

  await setDoc(inviteRef, {
    ...normalized,
    claimCount: 0,
    claimedAt: null,
    claimedByUid: null,
    createdAt: serverTimestamp(),
    createdBy: uid,
    lastOpenedAt: null,
    openCount: 0,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });
}

export async function updateOwnerInvite(inviteId: string, input: OwnerInviteInput) {
  assertFirebaseConfig();
  const uid = getFirebaseAuth().currentUser?.uid;
  if (!uid) {
    throw new Error("Admin user is not signed in.");
  }

  const normalized = await normalizeInput(input);
  if (normalized.slug !== inviteId) {
    throw new Error("Invite link cannot be changed after creation.");
  }

  await updateDoc(doc(getFirebaseFirestore(), "ownerInvites", inviteId), {
    ...normalized,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });
}

export async function disableOwnerInvite(inviteId: string) {
  assertFirebaseConfig();
  const uid = getFirebaseAuth().currentUser?.uid;
  if (!uid) {
    throw new Error("Admin user is not signed in.");
  }

  await updateDoc(doc(getFirebaseFirestore(), "ownerInvites", inviteId), {
    disabledAt: serverTimestamp(),
    disabledBy: uid,
    status: "Disabled",
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });
}

export function prepareOwnerInviteInput(input: OwnerInviteInput): OwnerInviteInput {
  const displayName = input.displayName.trim();
  const slug = slugifyOwnerInvite(input.slug || displayName);
  const code = normalizeOwnerInviteCode(input.code || createOwnerInviteCode(displayName));

  return {
    ...input,
    code,
    displayName,
    slug,
  };
}

async function normalizeInput(input: OwnerInviteInput) {
  const prepared = prepareOwnerInviteInput(input);
  if (!prepared.displayName) {
    throw new Error("Owner or business name is required.");
  }
  if (!prepared.slug) {
    throw new Error("Invite link is required.");
  }
  if (!/^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/.test(prepared.slug)) {
    throw new Error("Invite link must be a valid URL slug.");
  }
  if (!/^[A-Z0-9][A-Z0-9-]{2,31}$/.test(prepared.code)) {
    throw new Error("Invite code must be 3-32 letters, numbers, or dashes.");
  }
  if (prepared.maxClaims < 1 || prepared.maxClaims > 20) {
    throw new Error("Max claims must be between 1 and 20.");
  }

  return {
    adminNotes: prepared.adminNotes.trim() || null,
    code: prepared.code,
    codeHash: await hashOwnerInviteCode(prepared.code),
    displayName: prepared.displayName,
    expiresAt: prepared.expiresAt as Date | Timestamp | null,
    maxClaims: prepared.maxClaims,
    perks: prepared.perks.map((perk) => perk.trim()).filter(Boolean).slice(0, 8),
    slug: prepared.slug,
    status: prepared.status,
    targetCategory: prepared.targetCategory.trim() || null,
    targetLocation: prepared.targetLocation.trim() || null,
  };
}

function defaultExpiryDate() {
  const date = new Date();
  date.setDate(date.getDate() + 90);
  return date;
}

function assertFirebaseConfig() {
  if (!hasFirebaseConfig) {
    throw new Error(
      `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`,
    );
  }
}

function mapOwnerInvitePage(
  docs: QueryDocumentSnapshot<DocumentData>[],
  pageSize: number,
): AdminCursorPage<OwnerInvite> {
  return {
    hasMore: docs.length === pageSize,
    items: docs.map(mapOwnerInvite),
    lastCursor: docs.at(-1) ?? null,
  };
}
