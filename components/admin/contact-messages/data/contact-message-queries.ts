import {
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  startAfter,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

import {
  mapContactMessage,
  type ContactMessage,
} from "@/lib/contact-messages";
import {
  getFirebaseFirestore,
  hasFirebaseConfig,
  missingFirebaseConfig,
} from "@/lib/firebase";
import type {
  AdminCursor,
  AdminCursorPage,
} from "@/lib/helpers/use-admin-cursor-pagination";

export const contactMessageQueryKeys = {
  root: ["admin", "contactMessages"] as const,
  live: ["admin", "contactMessages", "live"] as const,
};

export const CONTACT_MESSAGE_LIVE_LIMIT = 50;

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  if (!hasFirebaseConfig) {
    throw new Error(
      `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`,
    );
  }

  const snapshot = await getDocs(
    query(
      collection(getFirebaseFirestore(), "contactMessages"),
      orderBy("createdAt", "desc"),
    ),
  );

  return snapshot.docs.map(mapContactMessage);
}

export async function fetchContactMessagePage({
  cursor,
  pageSize,
}: {
  cursor: AdminCursor;
  pageSize: number;
}): Promise<AdminCursorPage<ContactMessage>> {
  if (!hasFirebaseConfig) {
    throw new Error(
      `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`,
    );
  }

  const messageQuery = cursor
    ? query(
        collection(getFirebaseFirestore(), "contactMessages"),
        orderBy("createdAt", "desc"),
        startAfter(cursor),
        limit(pageSize),
      )
    : query(
        collection(getFirebaseFirestore(), "contactMessages"),
        orderBy("createdAt", "desc"),
        limit(pageSize),
      );
  const snapshot = await getDocs(messageQuery);

  return mapContactMessagePage(snapshot.docs, pageSize);
}

export function listenContactMessages({
  onError,
  onNext,
  pageSize = CONTACT_MESSAGE_LIVE_LIMIT,
}: {
  onError: (error: Error) => void;
  onNext: (page: AdminCursorPage<ContactMessage>) => void;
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
      collection(getFirebaseFirestore(), "contactMessages"),
      orderBy("createdAt", "desc"),
      limit(pageSize),
    ),
    (snapshot) => onNext(mapContactMessagePage(snapshot.docs, pageSize)),
    onError,
  );
}

function mapContactMessagePage(
  docs: QueryDocumentSnapshot<DocumentData>[],
  pageSize: number,
): AdminCursorPage<ContactMessage> {
  return {
    hasMore: docs.length === pageSize,
    items: docs.map(mapContactMessage),
    lastCursor: docs.at(-1) ?? null,
  };
}
