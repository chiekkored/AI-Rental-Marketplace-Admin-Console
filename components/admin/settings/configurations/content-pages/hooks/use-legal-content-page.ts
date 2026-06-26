"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { hasFirebaseConfig, missingFirebaseConfig } from "@/lib/firebase";
import type { ContentPageSlug } from "@/lib/content-pages";

import {
  contentPageQueryKeys,
  getContentPage,
  initialContentPage,
  initializeContentPage,
  publishLegalDraft,
  saveLegalDraft,
} from "../data/content-page-queries";

type LegalSlug = Extract<ContentPageSlug, "terms-and-conditions" | "privacy-policy">;

export type ContentPageToast = {
  message: string;
  title: string;
  variant: "success" | "error";
};

export function useLegalContentPage(slug: LegalSlug) {
  const queryClient = useQueryClient();
  const fallback = React.useMemo(() => initialContentPage(slug), [slug]);
  const [title, setTitle] = React.useState(fallback.title);
  const [description, setDescription] = React.useState(fallback.description);
  const [effectiveDate, setEffectiveDate] = React.useState(fallback.effectiveDate ?? "");
  const [markdown, setMarkdown] = React.useState(fallback.draftMarkdown ?? "");
  const [toast, setToast] = React.useState<ContentPageToast | null>(null);

  const query = useQuery({
    enabled: hasFirebaseConfig,
    queryKey: contentPageQueryKeys.detail(slug),
    queryFn: () => getContentPage(slug),
  });

  const data = query.data ?? null;

  React.useEffect(() => {
    const next = data ?? fallback;
    setTitle(next.title);
    setDescription(next.description);
    setEffectiveDate(next.effectiveDate ?? "");
    setMarkdown(next.draftMarkdown || next.publishedMarkdown || fallback.draftMarkdown || "");
  }, [data, fallback]);

  const initializeMutation = useMutation({
    mutationFn: () => initializeContentPage(slug),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: contentPageQueryKeys.detail(slug) });
      setToast({ title: "Content initialized", message: "Current published content was loaded.", variant: "success" });
    },
    onError: (error) => {
      console.error("[content-pages] initialize failed", error);
      setToast({ title: "Unable to initialize content", message: "Try again after checking your admin access.", variant: "error" });
    },
  });

  const saveMutation = useMutation({
    mutationFn: () => saveLegalDraft({ slug, title, description, effectiveDate, markdown }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: contentPageQueryKeys.detail(slug) });
      setToast({ title: "Draft saved", message: "The public page was not changed.", variant: "success" });
    },
    onError: (error) => {
      console.error("[content-pages] save draft failed", error);
      setToast({ title: "Unable to save draft", message: "Try again after checking the content fields.", variant: "error" });
    },
  });

  const publishMutation = useMutation({
    mutationFn: () => publishLegalDraft({ slug, title, description, effectiveDate, markdown }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: contentPageQueryKeys.detail(slug) });
      setToast({ title: "Content published", message: "The public page will update shortly.", variant: "success" });
    },
    onError: (error) => {
      console.error("[content-pages] publish failed", error);
      setToast({ title: "Unable to publish content", message: "Try again after checking the content fields.", variant: "error" });
    },
  });

  const loading = hasFirebaseConfig ? query.isLoading : false;
  const error = !hasFirebaseConfig
    ? `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`
    : query.error
      ? "Unable to load content page."
      : null;
  const pending = initializeMutation.isPending || saveMutation.isPending || publishMutation.isPending;

  return {
    data,
    description,
    effectiveDate,
    error,
    initialize: initializeMutation.mutate,
    initialized: Boolean(data),
    loading,
    markdown,
    pending,
    publish: publishMutation.mutate,
    saveDraft: saveMutation.mutate,
    setDescription,
    setEffectiveDate,
    setMarkdown,
    setTitle,
    setToast,
    title,
    toast,
  };
}
