import {
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";

import {
  getFirebaseFunctions,
  hasFirebaseConfig,
  missingFirebaseConfig,
} from "@/lib/firebase";

export const EARLY_ACCESS_LIMITS = {
  email: 254,
} as const;

export const EARLY_ACCESS_STATUSES = ["Pending", "Emailed"] as const;

export type EarlyAccessStatus = (typeof EARLY_ACCESS_STATUSES)[number];

export type EarlyAccessSignup = {
  id: string;
  createdAt: Date | null;
  emailedAt: Date | null;
  emailedBy: string | null;
  email: string;
  source: string;
  status: EarlyAccessStatus;
};

export type EarlyAccessSignupInput = {
  email: string;
};

export async function createEarlyAccessSignup(
  input: EarlyAccessSignupInput,
) {
  if (!hasFirebaseConfig) {
    throw new Error(
      `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`,
    );
  }

  const callable = httpsCallable(
    getFirebaseFunctions(),
    "submitEarlyAccessSignup",
  );

  await callable({ email: input.email });
}

export function mapEarlyAccessSignup(
  snapshot: QueryDocumentSnapshot<DocumentData>,
): EarlyAccessSignup {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    createdAt: toDate(data.createdAt),
    emailedAt: toDate(data.emailedAt),
    emailedBy: asString(data.emailedBy),
    email: asString(data.email) ?? "",
    source: asString(data.source) ?? "unknown",
    status: asEarlyAccessStatus(data.status),
  };
}

export function buildEarlyAccessSearchText(signup: EarlyAccessSignup) {
  return [
    signup.id,
    signup.email,
    signup.source,
    signup.status,
    formatEarlyAccessDate(signup.createdAt),
    formatEarlyAccessDate(signup.emailedAt),
  ]
    .filter(Boolean)
    .join(" ");
}

export function formatEarlyAccessDate(value: Date | null) {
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

function asString(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

function asEarlyAccessStatus(value: unknown): EarlyAccessStatus {
  return EARLY_ACCESS_STATUSES.includes(value as EarlyAccessStatus)
    ? (value as EarlyAccessStatus)
    : "Pending";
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
