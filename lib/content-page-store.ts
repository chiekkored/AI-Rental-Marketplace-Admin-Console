import {
  contentPageSlugs,
  type ContentPageActor,
  type ContentPageDocument,
  type ContentPageSlug,
  type HelpCenterQuestion,
  type HelpCenterTopic,
} from "./content-pages";

type FirestoreRestDocument = {
  fields?: Record<string, FirestoreRestValue>;
};

type FirestoreRestValue = {
  arrayValue?: { values?: FirestoreRestValue[] };
  booleanValue?: boolean;
  doubleValue?: number;
  integerValue?: string;
  mapValue?: { fields?: Record<string, FirestoreRestValue> };
  stringValue?: string;
  timestampValue?: string;
};

export async function getPublishedContentPage(slug: ContentPageSlug): Promise<ContentPageDocument | null> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return null;

  try {
    const url = contentPageDocumentUrl(projectId, slug);
    const response = await fetch(url, { next: { revalidate: 60 } });
    if (!response.ok) return null;

    const payload = (await response.json()) as FirestoreRestDocument;
    return mapContentPage(slug, restMap(payload.fields));
  } catch {
    return null;
  }
}

function contentPageDocumentUrl(projectId: string, slug: ContentPageSlug) {
  const path = `/v1/projects/${projectId}/databases/(default)/documents/contentPages/${slug}`;

  if (shouldUseFirestoreEmulator()) {
    return new URL(path, "http://127.0.0.1:8080").toString();
  }

  const url = new URL(path, "https://firestore.googleapis.com");
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (key) url.searchParams.set("key", key);
  return url.toString();
}

function shouldUseFirestoreEmulator() {
  return process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_FIREBASE_USE_EMULATORS === "true";
}

function mapContentPage(slug: ContentPageSlug, data: Record<string, unknown>): ContentPageDocument {
  return {
    slug,
    title: stringValue(data.title),
    description: stringValue(data.description),
    effectiveDate: optionalString(data.effectiveDate),
    lastUpdated: optionalString(data.lastUpdated),
    draftMarkdown: optionalString(data.draftMarkdown),
    publishedMarkdown: optionalString(data.publishedMarkdown),
    draftTopics: mapTopics(data.draftTopics),
    publishedTopics: mapTopics(data.publishedTopics),
    draftQuestions: mapQuestions(data.draftQuestions),
    publishedQuestions: mapQuestions(data.publishedQuestions),
    draftUpdatedAt: dateValue(data.draftUpdatedAt),
    draftUpdatedBy: actorValue(data.draftUpdatedBy),
    publishedAt: dateValue(data.publishedAt),
    publishedBy: actorValue(data.publishedBy),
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
      return {
        id,
        label,
        sortOrder: numberValue(map.sortOrder),
      } satisfies HelpCenterTopic;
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

function restValue(value: FirestoreRestValue | undefined): unknown {
  if (!value) return undefined;
  if ("stringValue" in value) return value.stringValue ?? "";
  if ("booleanValue" in value) return value.booleanValue === true;
  if ("integerValue" in value) return Number(value.integerValue ?? 0);
  if ("doubleValue" in value) return value.doubleValue ?? 0;
  if ("timestampValue" in value) return value.timestampValue;
  if ("arrayValue" in value) return (value.arrayValue?.values ?? []).map(restValue);
  if ("mapValue" in value) return restMap(value.mapValue?.fields);
  return undefined;
}

function restMap(fields: Record<string, FirestoreRestValue> | undefined) {
  return Object.fromEntries(Object.entries(fields ?? {}).map(([key, value]) => [key, restValue(value)]));
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function optionalString(value: unknown) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? value : undefined;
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

function dateValue(value: unknown) {
  if (typeof value !== "string") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function contentPageSlugFromValue(value: string): ContentPageSlug | null {
  return (contentPageSlugs as readonly string[]).includes(value) ? (value as ContentPageSlug) : null;
}
