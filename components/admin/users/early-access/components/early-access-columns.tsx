"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";

import { StatusBadge } from "@/components/admin/status-badge";
import {
  buildEarlyAccessSearchText,
  formatEarlyAccessDate,
  type EarlyAccessSignup,
} from "@/lib/early-access";

import { EarlyAccessRowActions } from "./early-access-row-actions";

export function useEarlyAccessColumns() {
  return React.useMemo<ColumnDef<EarlyAccessSignup>[]>(
    () => [
      {
        id: "email",
        accessorFn: buildEarlyAccessSearchText,
        header: "Email",
        cell: ({ row }) => (
          <div className="min-w-64">
            <p className="truncate font-medium">{row.original.email}</p>
            <p className="truncate text-xs text-muted-foreground">
              {row.original.id}
            </p>
          </div>
        ),
      },
      {
        id: "status",
        accessorFn: (signup) => signup.status,
        header: "Status",
        cell: ({ row }) => <StatusBadge value={row.original.status} />,
      },
      {
        id: "source",
        accessorFn: (signup) => signup.source,
        header: "Source",
        cell: ({ row }) => formatSource(row.original.source),
      },
      {
        id: "createdAt",
        accessorFn: (signup) => signup.createdAt?.getTime() ?? 0,
        header: "Created",
        cell: ({ row }) => formatEarlyAccessDate(row.original.createdAt),
      },
      {
        id: "emailedAt",
        accessorFn: (signup) => signup.emailedAt?.getTime() ?? 0,
        header: "Emailed",
        cell: ({ row }) => formatEarlyAccessDate(row.original.emailedAt),
      },
      {
        id: "actions",
        enableGlobalFilter: false,
        enableHiding: false,
        enableSorting: false,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => <EarlyAccessRowActions signup={row.original} />,
      },
    ],
    [],
  );
}

function formatSource(source: string) {
  if (source === "early_access_web") {
    return "Early Access page";
  }

  return source;
}
