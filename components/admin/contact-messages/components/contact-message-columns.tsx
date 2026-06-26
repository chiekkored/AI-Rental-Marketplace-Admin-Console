"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";

import {
  buildContactMessageSearchText,
  formatContactMessageDate,
  type ContactMessage,
} from "@/lib/contact-messages";

export function useContactMessageColumns() {
  return React.useMemo<ColumnDef<ContactMessage>[]>(
    () => [
      {
        id: "message",
        accessorFn: buildContactMessageSearchText,
        header: "Message",
        cell: ({ row }) => (
          <div className="min-w-56 max-w-96">
            <p className="truncate font-medium">{row.original.subject}</p>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {row.original.message}
            </p>
          </div>
        ),
      },
      {
        id: "sender",
        accessorFn: (message) => `${message.name} ${message.email}`,
        header: "Sender",
        cell: ({ row }) => (
          <div className="min-w-52">
            <p className="truncate font-medium">{row.original.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {row.original.email}
            </p>
          </div>
        ),
      },
      {
        id: "status",
        accessorFn: (message) => message.status,
        header: "Status",
        cell: ({ row }) => <div className="min-w-20">{row.original.status}</div>,
      },
      {
        id: "source",
        accessorFn: (message) => message.source,
        header: "Source",
        cell: ({ row }) => (
          <div className="min-w-32">{formatSource(row.original.source)}</div>
        ),
      },
      {
        id: "createdAt",
        accessorFn: (message) => message.createdAt?.getTime() ?? 0,
        header: "Created",
        cell: ({ row }) => formatContactMessageDate(row.original.createdAt),
      },
    ],
    [],
  );
}

function formatSource(source: string) {
  if (source === "contact_us_web") {
    return "Contact Us";
  }

  return source;
}
