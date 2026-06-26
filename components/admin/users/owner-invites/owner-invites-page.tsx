"use client";

import { UserDirectoryHeader } from "@/components/admin/users/components";

import { OwnerInvitesTable } from "./components/owner-invites-table";
import { useOwnerInvites } from "./hooks/use-owner-invites";

export function OwnerInvitesPage() {
  const invites = useOwnerInvites();

  return (
    <div className="space-y-6">
      <UserDirectoryHeader
        description="Personalized invite links for selected owners before public marketing."
        title="Founding Owner Invites"
      />
      <OwnerInvitesTable
        data={invites.data}
        error={invites.error}
        loading={invites.loading}
        pagination={invites.pagination}
      />
    </div>
  );
}
