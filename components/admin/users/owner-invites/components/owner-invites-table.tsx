"use client";

import {
  AdminDataTable,
  type AdminDataTablePaginationProps,
} from "@/components/admin/admin-data-table";
import { Button } from "@/components/ui/button";
import type { OwnerInvite } from "@/lib/owner-invites";
import { Plus } from "lucide-react";

import { useOwnerInviteMutations } from "../hooks/use-owner-invite-mutations";
import { OwnerInviteFormSheet } from "./owner-invite-form-sheet";
import { useOwnerInviteColumns } from "./owner-invite-columns";

type OwnerInvitesTableProps = {
  data: OwnerInvite[];
  error: string | null;
  loading: boolean;
  pagination?: AdminDataTablePaginationProps;
};

export function OwnerInvitesTable({
  data,
  error,
  loading,
  pagination,
}: OwnerInvitesTableProps) {
  const columns = useOwnerInviteColumns();
  const mutations = useOwnerInviteMutations();

  return (
    <AdminDataTable
      actions={
        <OwnerInviteFormSheet
          loading={mutations.createLoading}
          onSubmit={mutations.createInvite}
        >
          <Button>
            <Plus />
            Create invite
          </Button>
        </OwnerInviteFormSheet>
      }
      columns={columns}
      data={data}
      emptyMessage="No founding owner invites have been created."
      error={error}
      loading={loading}
      pagination={pagination}
      primaryColumnId="displayName"
      searchPlaceholder="Search owner invites"
      storageKey="admin:users:owner-invites:column-visibility"
    />
  );
}
