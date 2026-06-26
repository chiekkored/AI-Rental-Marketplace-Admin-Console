"use client";

import { useLiveContactMessages } from "./use-live-contact-messages";

export function useContactMessages() {
  const liveMessages = useLiveContactMessages();

  return {
    data: liveMessages.data,
    error: liveMessages.error,
    loading: liveMessages.loading,
    pagination: liveMessages.pagination,
  };
}
