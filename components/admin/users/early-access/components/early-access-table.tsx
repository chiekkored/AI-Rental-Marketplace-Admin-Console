"use client";

import {
  AdminDataTable,
  type AdminDataTablePaginationProps,
} from "@/components/admin/admin-data-table";
import {
  EARLY_ACCESS_STATUSES,
  type EarlyAccessSignup,
  type EarlyAccessStatus,
} from "@/lib/early-access";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useEarlyAccessColumns } from "./early-access-columns";

export type EarlyAccessStatusFilter = "all" | EarlyAccessStatus;

type EarlyAccessTableProps = {
  data: EarlyAccessSignup[];
  error: string | null;
  loading: boolean;
  onStatusFilterChange: (status: EarlyAccessStatusFilter) => void;
  pagination?: AdminDataTablePaginationProps;
  statusFilter: EarlyAccessStatusFilter;
};

export function EarlyAccessTable({
  data,
  error,
  loading,
  onStatusFilterChange,
  pagination,
  statusFilter,
}: EarlyAccessTableProps) {
  const columns = useEarlyAccessColumns();

  return (
    <AdminDataTable
      columns={columns}
      data={data}
      emptyMessage="No early-access emails have been submitted."
      error={error}
      loading={loading}
      pagination={pagination}
      primaryColumnId="email"
      searchPlaceholder="Search early-access emails"
      storageKey="admin:users:early-access:column-visibility"
      toolbarFilter={
        <Select
          onValueChange={(value) =>
            onStatusFilterChange(value as EarlyAccessStatusFilter)
          }
          value={statusFilter}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {EARLY_ACCESS_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
    />
  );
}
