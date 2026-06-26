"use client";

import {
  AdminDataTable,
  type AdminDataTablePaginationProps,
} from "@/components/admin/admin-data-table";
import type { ContactMessage } from "@/lib/contact-messages";

import { useContactMessageColumns } from "./contact-message-columns";

type ContactMessageTableProps = {
  data: ContactMessage[];
  error: string | null;
  loading: boolean;
  pagination?: AdminDataTablePaginationProps;
};

export function ContactMessageTable({
  data,
  error,
  loading,
  pagination,
}: ContactMessageTableProps) {
  const columns = useContactMessageColumns();

  return (
    <AdminDataTable
      columns={columns}
      data={data}
      emptyMessage="No contact messages have been submitted."
      error={error}
      loading={loading}
      pagination={pagination}
      primaryColumnId="message"
      searchPlaceholder="Search contact messages"
      storageKey="admin:contact-messages:column-visibility"
    />
  );
}
