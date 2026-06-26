"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";

import { StatusBadge } from "@/components/admin/status-badge";
import {
  buildOwnerInviteSearchText,
  formatOwnerInviteDate,
  type OwnerInvite,
} from "@/lib/owner-invites";

import { OwnerInviteRowActions } from "./owner-invite-row-actions";

export function useOwnerInviteColumns() {
  return React.useMemo<ColumnDef<OwnerInvite>[]>(
    () => [
      {
        id: "displayName",
        accessorFn: buildOwnerInviteSearchText,
        header: "Invite",
        cell: ({ row }) => (
          <div className="min-w-64">
            <p className="truncate font-medium">{row.original.displayName}</p>
            <p className="truncate text-xs text-muted-foreground">/invite/{row.original.slug}</p>
          </div>
        ),
      },
      {
        id: "status",
        accessorFn: (invite) => invite.status,
        header: "Status",
        cell: ({ row }) => <StatusBadge value={row.original.status} />,
      },
      {
        id: "code",
        accessorFn: (invite) => invite.code,
        header: "Code",
        cell: ({ row }) => <span className="font-mono">{row.original.code}</span>,
      },
      {
        id: "opens",
        accessorFn: (invite) => invite.openCount,
        header: "Opens",
      },
      {
        id: "claims",
        accessorFn: (invite) => invite.claimCount,
        header: "Claims",
        cell: ({ row }) => `${row.original.claimCount}/${row.original.maxClaims}`,
      },
      {
        id: "claimedBy",
        accessorFn: (invite) => invite.claimedByUid ?? "",
        header: "Claimed by",
        cell: ({ row }) => row.original.claimedByUid ?? "Not claimed",
      },
      {
        id: "expiresAt",
        accessorFn: (invite) => invite.expiresAt?.getTime() ?? 0,
        header: "Expires",
        cell: ({ row }) => formatOwnerInviteDate(row.original.expiresAt),
      },
      {
        id: "actions",
        enableGlobalFilter: false,
        enableHiding: false,
        enableSorting: false,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => <OwnerInviteRowActions invite={row.original} />,
      },
    ],
    [],
  );
}
