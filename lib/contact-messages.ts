import {
  addDoc,
  collection,
  serverTimestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

import {
  getFirebaseFirestore,
  hasFirebaseConfig,
  missingFirebaseConfig,
} from "@/lib/firebase";

export const CONTACT_MESSAGE_LIMITS = {
  email: 254,
  message: 2000,
  name: 100,
  subject: 120,
} as const;

export type ContactMessageStatus = "Open" | string;

export type ContactMessage = {
  id: string;
  createdAt: Date | null;
  email: string;
  message: string;
  name: string;
  source: string;
  status: ContactMessageStatus;
  subject: string;
};

export type ContactMessageInput = {
  email: string;
  message: string;
  name: string;
  subject: string;
};

export async function createContactMessage(input: ContactMessageInput) {
  if (!hasFirebaseConfig) {
    throw new Error(
      `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`,
    );
  }

  await addDoc(collection(getFirebaseFirestore(), "contactMessages"), {
    email: input.email.trim(),
    message: input.message.trim(),
    name: input.name.trim(),
    source: "contact_us_web",
    status: "Open",
    subject: input.subject.trim(),
    createdAt: serverTimestamp(),
  });
}

export function mapContactMessage(
  snapshot: QueryDocumentSnapshot<DocumentData>,
): ContactMessage {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    createdAt: toDate(data.createdAt),
    email: asString(data.email) ?? "",
    message: asString(data.message) ?? "",
    name: asString(data.name) ?? "",
    source: asString(data.source) ?? "unknown",
    status: asString(data.status) ?? "unknown",
    subject: asString(data.subject) ?? "",
  };
}

export function buildContactMessageSearchText(message: ContactMessage) {
  return [
    message.id,
    message.name,
    message.email,
    message.subject,
    message.message,
    message.status,
    formatContactMessageDate(message.createdAt),
  ]
    .filter(Boolean)
    .join(" ");
}

export function formatContactMessageDate(value: Date | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

function asString(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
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
