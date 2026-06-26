"use client";

import * as React from "react";

import { useAdminCursorPagination } from "@/lib/helpers/use-admin-cursor-pagination";

import {
  fetchContactMessagePage,
  listenContactMessages,
} from "../data/contact-message-queries";

export function useLiveContactMessages({
  enabled = true,
}: {
  enabled?: boolean;
} = {}) {
  const fetchPage = React.useCallback(fetchContactMessagePage, []);
  const listenFirstPage = React.useCallback(listenContactMessages, []);
  const messages = useAdminCursorPagination({
    enabled,
    fetchPage,
    listenFirstPage,
  });

  return {
    data: messages.data,
    error: messages.error,
    loading: messages.loading,
    pagination: messages.pagination,
  };
}
