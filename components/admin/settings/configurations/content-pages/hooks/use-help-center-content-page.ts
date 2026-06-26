"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { hasFirebaseConfig, missingFirebaseConfig } from "@/lib/firebase";
import type { HelpCenterQuestion, HelpCenterTopic } from "@/lib/content-pages";

import {
  contentPageQueryKeys,
  getContentPage,
  initialContentPage,
  initializeContentPage,
  publishHelpCenterDraft,
  saveHelpCenterDraft,
} from "../data/content-page-queries";
import type { ContentPageToast } from "./use-legal-content-page";

export function useHelpCenterContentPage() {
  const queryClient = useQueryClient();
  const fallback = React.useMemo(() => initialContentPage("help-center"), []);
  const [title, setTitle] = React.useState(fallback.title);
  const [description, setDescription] = React.useState(fallback.description);
  const [topics, setTopics] = React.useState<HelpCenterTopic[]>(fallback.draftTopics ?? []);
  const [questions, setQuestions] = React.useState<HelpCenterQuestion[]>(fallback.draftQuestions ?? []);
  const [selectedTopicId, setSelectedTopicId] = React.useState(fallback.draftTopics?.[0]?.id ?? "");
  const [toast, setToast] = React.useState<ContentPageToast | null>(null);

  const query = useQuery({
    enabled: hasFirebaseConfig,
    queryKey: contentPageQueryKeys.detail("help-center"),
    queryFn: () => getContentPage("help-center"),
  });

  const data = query.data ?? null;

  React.useEffect(() => {
    const next = data ?? fallback;
    const nextTopics = next.draftTopics ?? fallback.draftTopics ?? [];
    setTitle(next.title);
    setDescription(next.description);
    setTopics(nextTopics);
    setQuestions(next.draftQuestions ?? fallback.draftQuestions ?? []);
    setSelectedTopicId((current) => (nextTopics.some((topic) => topic.id === current) ? current : nextTopics[0]?.id ?? ""));
  }, [data, fallback]);

  const initializeMutation = useMutation({
    mutationFn: () => initializeContentPage("help-center"),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: contentPageQueryKeys.detail("help-center") });
      setToast({ title: "Content initialized", message: "Current Help Center content was loaded.", variant: "success" });
    },
    onError: (error) => {
      console.error("[content-pages] initialize help center failed", error);
      setToast({ title: "Unable to initialize content", message: "Try again after checking your admin access.", variant: "error" });
    },
  });

  const saveMutation = useMutation({
    mutationFn: () => saveHelpCenterDraft({ title, description, topics, questions }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: contentPageQueryKeys.detail("help-center") });
      setToast({ title: "Draft saved", message: "The public Help Center was not changed.", variant: "success" });
    },
    onError: (error) => {
      console.error("[content-pages] save help center draft failed", error);
      setToast({ title: "Unable to save draft", message: "Try again after checking topics and questions.", variant: "error" });
    },
  });

  const publishMutation = useMutation({
    mutationFn: () => publishHelpCenterDraft({ title, description, topics, questions }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: contentPageQueryKeys.detail("help-center") });
      setToast({ title: "Help Center published", message: "The public Help Center will update shortly.", variant: "success" });
    },
    onError: (error) => {
      console.error("[content-pages] publish help center failed", error);
      setToast({ title: "Unable to publish content", message: "Try again after checking topics and questions.", variant: "error" });
    },
  });

  function addTopic() {
    const id = uniqueId("topic", topics.map((topic) => topic.id));
    setTopics((current) => [...current, { id, label: "New topic", sortOrder: nextSortOrder(current) }]);
    setSelectedTopicId(id);
  }

  function updateTopic(id: string, patch: Partial<HelpCenterTopic>) {
    setTopics((current) => current.map((topic) => (topic.id === id ? { ...topic, ...patch } : topic)));
  }

  function removeTopic(id: string) {
    setTopics((current) => current.filter((topic) => topic.id !== id));
    setQuestions((current) => current.filter((question) => question.topicId !== id));
    setSelectedTopicId((current) => (current === id ? topics.find((topic) => topic.id !== id)?.id ?? "" : current));
  }

  function addQuestion(topicId = selectedTopicId) {
    if (!topicId) return;
    const id = uniqueId("question", questions.map((question) => question.id));
    setQuestions((current) => [
      ...current,
      {
        id,
        topicId,
        question: "New question",
        answerMarkdown: "Add the answer here.",
        sortOrder: nextSortOrder(current.filter((question) => question.topicId === topicId)),
        isPublished: true,
      },
    ]);
  }

  function updateQuestion(id: string, patch: Partial<HelpCenterQuestion>) {
    setQuestions((current) => current.map((question) => (question.id === id ? { ...question, ...patch } : question)));
  }

  function removeQuestion(id: string) {
    setQuestions((current) => current.filter((question) => question.id !== id));
  }

  const loading = hasFirebaseConfig ? query.isLoading : false;
  const error = !hasFirebaseConfig
    ? `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`
    : query.error
      ? "Unable to load Help Center content."
      : null;
  const pending = initializeMutation.isPending || saveMutation.isPending || publishMutation.isPending;

  return {
    addQuestion,
    addTopic,
    data,
    description,
    error,
    initialize: initializeMutation.mutate,
    initialized: Boolean(data),
    loading,
    pending,
    publish: publishMutation.mutate,
    questions,
    removeQuestion,
    removeTopic,
    saveDraft: saveMutation.mutate,
    selectedTopicId,
    setDescription,
    setQuestions,
    setSelectedTopicId,
    setTitle,
    setToast,
    setTopics,
    title,
    toast,
    topics,
    updateQuestion,
    updateTopic,
  };
}

function nextSortOrder(items: Array<{ sortOrder: number }>) {
  return items.reduce((max, item) => Math.max(max, item.sortOrder), 0) + 10;
}

function uniqueId(prefix: string, existing: string[]) {
  let index = existing.length + 1;
  let id = `${prefix}-${index}`;
  while (existing.includes(id)) {
    index += 1;
    id = `${prefix}-${index}`;
  }
  return id;
}
