"use client";

import { doc, getDoc, serverTimestamp, setDoc, Timestamp } from "firebase/firestore";

import { getFirebaseAuth, getFirebaseFirestore } from "@/lib/firebase";
import {
  formatLegalContentDate,
  getLegalFallback,
  helpCenterFallback,
  isContentPageSlug,
  type ContentPageActor,
  type ContentPageDocument,
  type ContentPageSlug,
  type HelpCenterQuestion,
  type HelpCenterTopic,
} from "@/lib/content-pages";

export const contentPageQueryKeys = {
  all: ["admin", "content-pages"] as const,
  detail: (slug: ContentPageSlug) => [...contentPageQueryKeys.all, slug] as const,
};

export async function getContentPage(slug: ContentPageSlug): Promise<ContentPageDocument | null> {
  const snapshot = await getDoc(doc(getFirebaseFirestore(), "contentPages", slug));
  if (!snapshot.exists()) return null;
  return mapContentPage(slug, snapshot.data());
}

export async function initializeContentPage(slug: ContentPageSlug) {
  const actor = currentContentPageActor();
  const base = initialContentPage(slug);
  const lastUpdated = formatLegalContentDate(new Date());

  await setDoc(doc(getFirebaseFirestore(), "contentPages", slug), {
    ...base,
    ...(slug === "terms-and-conditions" || slug === "privacy-policy" ? { lastUpdated } : {}),
    draftUpdatedAt: serverTimestamp(),
    draftUpdatedBy: actor,
    publishedAt: serverTimestamp(),
    publishedBy: actor,
  });
}

export async function saveLegalDraft(input: {
  description: string;
  effectiveDate: string;
  markdown: string;
  slug: Extract<ContentPageSlug, "terms-and-conditions" | "privacy-policy">;
  title: string;
}) {
  const actor = currentContentPageActor();

  await setDoc(
    doc(getFirebaseFirestore(), "contentPages", input.slug),
    {
      slug: input.slug,
      title: input.title,
      description: input.description,
      effectiveDate: input.effectiveDate,
      draftMarkdown: input.markdown,
      draftUpdatedAt: serverTimestamp(),
      draftUpdatedBy: actor,
    },
    { merge: true },
  );
}

export async function publishLegalDraft(input: {
  description: string;
  effectiveDate: string;
  markdown: string;
  slug: Extract<ContentPageSlug, "terms-and-conditions" | "privacy-policy">;
  title: string;
}) {
  const actor = currentContentPageActor();
  const lastUpdated = formatLegalContentDate(new Date());

  await setDoc(
    doc(getFirebaseFirestore(), "contentPages", input.slug),
    {
      slug: input.slug,
      title: input.title,
      description: input.description,
      effectiveDate: input.effectiveDate,
      lastUpdated,
      draftMarkdown: input.markdown,
      draftUpdatedAt: serverTimestamp(),
      draftUpdatedBy: actor,
      publishedMarkdown: input.markdown,
      publishedAt: serverTimestamp(),
      publishedBy: actor,
    },
    { merge: true },
  );
}

export async function saveHelpCenterDraft(input: {
  description: string;
  questions: HelpCenterQuestion[];
  title: string;
  topics: HelpCenterTopic[];
}) {
  const actor = currentContentPageActor();

  await setDoc(
    doc(getFirebaseFirestore(), "contentPages", "help-center"),
    {
      slug: "help-center",
      title: input.title,
      description: input.description,
      draftTopics: input.topics,
      draftQuestions: input.questions,
      draftUpdatedAt: serverTimestamp(),
      draftUpdatedBy: actor,
    },
    { merge: true },
  );
}

export async function publishHelpCenterDraft(input: {
  description: string;
  questions: HelpCenterQuestion[];
  title: string;
  topics: HelpCenterTopic[];
}) {
  const actor = currentContentPageActor();
  await setDoc(
    doc(getFirebaseFirestore(), "contentPages", "help-center"),
    {
      slug: "help-center",
      title: input.title,
      description: input.description,
      draftTopics: input.topics,
      draftQuestions: input.questions,
      draftUpdatedAt: serverTimestamp(),
      draftUpdatedBy: actor,
      publishedTopics: input.topics,
      publishedQuestions: input.questions,
      publishedAt: serverTimestamp(),
      publishedBy: actor,
    },
    { merge: true },
  );
}

export function initialContentPage(slug: ContentPageSlug): ContentPageDocument {
  if (slug === "help-center") {
    return {
      slug,
      title: helpCenterFallback.title,
      description: helpCenterFallback.description,
      draftTopics: helpCenterFallback.topics,
      publishedTopics: helpCenterFallback.topics,
      draftQuestions: helpCenterFallback.questions,
      publishedQuestions: helpCenterFallback.questions,
      draftUpdatedAt: null,
      draftUpdatedBy: null,
      publishedAt: null,
      publishedBy: null,
    };
  }

  const fallback = getLegalFallback(slug);
  return {
    slug,
    title: fallback.title,
    description: fallback.description,
    effectiveDate: fallback.effectiveDate,
    lastUpdated: fallback.lastUpdated,
    draftMarkdown: fallback.markdown,
    publishedMarkdown: fallback.markdown,
    draftUpdatedAt: null,
    draftUpdatedBy: null,
    publishedAt: null,
    publishedBy: null,
  };
}

function mapContentPage(slug: ContentPageSlug, data: Record<string, unknown>): ContentPageDocument {
  const fallback = initialContentPage(slug);
  return {
    slug: isContentPageSlug(String(data.slug)) ? (data.slug as ContentPageSlug) : slug,
    title: stringValue(data.title) || fallback.title,
    description: stringValue(data.description) || fallback.description,
    effectiveDate: optionalString(data.effectiveDate) ?? fallback.effectiveDate,
    lastUpdated: optionalString(data.lastUpdated) ?? fallback.lastUpdated,
    draftMarkdown: optionalString(data.draftMarkdown) ?? fallback.draftMarkdown,
    publishedMarkdown: optionalString(data.publishedMarkdown) ?? fallback.publishedMarkdown,
    draftTopics: mapTopics(data.draftTopics) ?? fallback.draftTopics,
    publishedTopics: mapTopics(data.publishedTopics) ?? fallback.publishedTopics,
    draftQuestions: mapQuestions(data.draftQuestions) ?? fallback.draftQuestions,
    publishedQuestions: mapQuestions(data.publishedQuestions) ?? fallback.publishedQuestions,
    draftUpdatedAt: timestampToDate(data.draftUpdatedAt),
    draftUpdatedBy: actorValue(data.draftUpdatedBy),
    publishedAt: timestampToDate(data.publishedAt),
    publishedBy: actorValue(data.publishedBy),
  };
}

function currentContentPageActor(): ContentPageActor {
  const user = getFirebaseAuth().currentUser;
  const id = user?.uid ?? "admin";
  return {
    id,
    name: user?.displayName || user?.email || id,
  };
}

function mapTopics(value: unknown): HelpCenterTopic[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value
    .map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      const map = item as Record<string, unknown>;
      const id = optionalString(map.id);
      const label = optionalString(map.label);
      if (!id || !label) return null;
      return { id, label, sortOrder: numberValue(map.sortOrder) } satisfies HelpCenterTopic;
    })
    .filter((item): item is HelpCenterTopic => Boolean(item));
}

function mapQuestions(value: unknown): HelpCenterQuestion[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value
    .map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      const map = item as Record<string, unknown>;
      const id = optionalString(map.id);
      const topicId = optionalString(map.topicId);
      const question = optionalString(map.question);
      if (!id || !topicId || !question) return null;
      return {
        id,
        topicId,
        question,
        answerMarkdown: stringValue(map.answerMarkdown),
        sortOrder: numberValue(map.sortOrder),
        isPublished: map.isPublished !== false,
      } satisfies HelpCenterQuestion;
    })
    .filter((item): item is HelpCenterQuestion => Boolean(item));
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function optionalString(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function actorValue(value: unknown): ContentPageActor | null {
  const legacy = optionalString(value);
  if (legacy) return { id: legacy, name: legacy };

  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const map = value as Record<string, unknown>;
  const id = optionalString(map.id);
  const name = optionalString(map.name);
  return id && name ? { id, name } : null;
}

function numberValue(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function timestampToDate(value: unknown) {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return null;
}
