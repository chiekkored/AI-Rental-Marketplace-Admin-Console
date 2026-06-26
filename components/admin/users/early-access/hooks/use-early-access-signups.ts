"use client";

import * as React from "react";

import { useAdminCursorPagination } from "@/lib/helpers/use-admin-cursor-pagination";

import {
  fetchEarlyAccessSignupPage,
  listenEarlyAccessSignups,
} from "../data/early-access-queries";

export function useEarlyAccessSignups() {
  const fetchPage = React.useCallback(fetchEarlyAccessSignupPage, []);
  const listenFirstPage = React.useCallback(listenEarlyAccessSignups, []);
  const signups = useAdminCursorPagination({
    fetchPage,
    listenFirstPage,
  });

  return {
    data: signups.data,
    error: signups.error,
    loading: signups.loading,
    pagination: signups.pagination,
  };
}

export function usePendingEarlyAccessSignupIndicator() {
  const [ids, setIds] = React.useState<string[]>([]);

  React.useEffect(
    () =>
      listenEarlyAccessSignups({
        pageSize: 50,
        onError: (error) => {
          console.error("[early-access] sidebar pending listener failed", error);
          setIds([]);
        },
        onNext: (page) => {
          setIds(
            page.items
              .filter((signup) => signup.status === "Pending")
              .map((signup) => signup.id),
          );
        },
      }),
    [],
  );

  return { ids };
}
