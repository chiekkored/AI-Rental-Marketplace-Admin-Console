"use client";

import * as React from "react";

import { useAdminCursorPagination } from "@/lib/helpers/use-admin-cursor-pagination";

import {
  fetchOwnerInvitePage,
  listenOwnerInvites,
} from "../data/owner-invite-queries";

export function useOwnerInvites() {
  const fetchPage = React.useCallback(fetchOwnerInvitePage, []);
  const listenFirstPage = React.useCallback(listenOwnerInvites, []);

  const invites = useAdminCursorPagination({
    fetchPage,
    listenFirstPage,
  });

  return {
    data: invites.data,
    error: invites.error,
    loading: invites.loading,
    pagination: invites.pagination,
  };
}
