"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  dashboardQueryKeys,
  fetchDashboardData,
  listenDashboardData,
  type DashboardData,
} from "../data/dashboard-queries";

export function useDashboardData() {
  const queryClient = useQueryClient();
  const [liveError, setLiveError] = React.useState<string | null>(null);
  const query = useQuery({
    queryFn: fetchDashboardData,
    queryKey: dashboardQueryKeys.root,
  });

  React.useEffect(
    () =>
      listenDashboardData({
        onError: (error) => {
          console.error("[admin-dashboard] live data failed", error);
          setLiveError("Live dashboard updates are temporarily unavailable.");
        },
        onNext: (data) => {
          setLiveError(null);
          queryClient.setQueryData<DashboardData>(
            dashboardQueryKeys.root,
            data,
          );
        },
      }),
    [queryClient],
  );

  return {
    data: query.data,
    error:
      liveError ??
      (query.error
        ? "Unable to load dashboard metrics."
        : null),
    loading: query.isLoading,
  };
}
