"use client";

import * as React from "react";

import { UserDirectoryHeader } from "@/components/admin/users/components";

import { EarlyAccessTable, type EarlyAccessStatusFilter } from "./components/early-access-table";
import { useEarlyAccessSignups } from "./hooks/use-early-access-signups";

export function EarlyAccessPage() {
  const signups = useEarlyAccessSignups();
  const [statusFilter, setStatusFilter] = React.useState<EarlyAccessStatusFilter>("Pending");
  const filteredSignups = React.useMemo(
    () => (statusFilter === "all" ? signups.data : signups.data.filter((signup) => signup.status === statusFilter)),
    [signups.data, statusFilter],
  );

  return (
    <div className="space-y-6">
      <UserDirectoryHeader description="Emails submitted from the public early-access page." title="Early Access" />
      <EarlyAccessTable
        data={filteredSignups}
        error={signups.error}
        loading={signups.loading}
        onStatusFilterChange={setStatusFilter}
        pagination={signups.pagination}
        statusFilter={statusFilter}
      />
    </div>
  );
}
