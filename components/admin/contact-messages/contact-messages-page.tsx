"use client";

import { ContactMessageTable } from "./components";
import { useContactMessages } from "./hooks/use-contact-messages";

export function ContactMessagesPage() {
  const { data, error, loading, pagination } = useContactMessages();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-normal">
          Contact Messages
        </h2>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          Public messages submitted from the Contact Us page.
        </p>
      </div>
      <ContactMessageTable
        data={data}
        error={error}
        loading={loading}
        pagination={pagination}
      />
    </div>
  );
}
