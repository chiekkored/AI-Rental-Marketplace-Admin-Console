import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

import {
  mapEarlyAccessSignup,
  type EarlyAccessSignup,
} from "@/lib/early-access";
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

export const earlyAccessQueryKeys = {
  all: ["admin", "earlyAccessSignups"] as const,
  live: ["admin", "earlyAccessSignups", "live"] as const,
};

export const EARLY_ACCESS_LIVE_LIMIT = 50;

export async function fetchEarlyAccessSignupPage({
  cursor,
  pageSize,
}: {
  cursor: AdminCursor;
  pageSize: number;
}): Promise<AdminCursorPage<EarlyAccessSignup>> {
  if (!hasFirebaseConfig) {
    throw new Error(
      `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`,
    );
  }

  const signupsQuery = cursor
    ? query(
        collection(getFirebaseFirestore(), "earlyAccessSignups"),
        orderBy("createdAt", "desc"),
        startAfter(cursor),
        limit(pageSize),
      )
    : query(
        collection(getFirebaseFirestore(), "earlyAccessSignups"),
        orderBy("createdAt", "desc"),
        limit(pageSize),
      );
  const snapshot = await getDocs(signupsQuery);

  return mapEarlyAccessSignupPage(snapshot.docs, pageSize);
}

export function listenEarlyAccessSignups({
  onError,
  onNext,
  pageSize = EARLY_ACCESS_LIVE_LIMIT,
}: {
  onError: (error: Error) => void;
  onNext: (page: AdminCursorPage<EarlyAccessSignup>) => void;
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
      collection(getFirebaseFirestore(), "earlyAccessSignups"),
      orderBy("createdAt", "desc"),
      limit(pageSize),
    ),
    (snapshot) => onNext(mapEarlyAccessSignupPage(snapshot.docs, pageSize)),
    onError,
  );
}

export async function removeEarlyAccessSignup(signupId: string) {
  await deleteDoc(doc(getFirebaseFirestore(), "earlyAccessSignups", signupId));
}

export async function markEarlyAccessSignupEmailed(signupId: string) {
  const uid = getFirebaseAuth().currentUser?.uid;

  if (!uid) {
    throw new Error("Admin user is not signed in.");
  }

  await updateDoc(doc(getFirebaseFirestore(), "earlyAccessSignups", signupId), {
    emailedAt: serverTimestamp(),
    emailedBy: uid,
    status: "Emailed",
  });
}

function mapEarlyAccessSignupPage(
  docs: QueryDocumentSnapshot<DocumentData>[],
  pageSize: number,
): AdminCursorPage<EarlyAccessSignup> {
  return {
    hasMore: docs.length === pageSize,
    items: docs.map(mapEarlyAccessSignup),
    lastCursor: docs.at(-1) ?? null,
  };
}
