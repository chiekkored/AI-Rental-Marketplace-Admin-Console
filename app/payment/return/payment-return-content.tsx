"use client";

import { useEffect } from "react";
import { ExternalLink } from "lucide-react";

function appReturnUrl() {
  return `lend://payment/return${window.location.search || ""}`;
}

export function PaymentReturnContent() {
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      window.location.href = appReturnUrl();
    }, 250);

    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <section className="max-w-md space-y-5 text-center">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-normal">Return to Lend</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            If the app did not open automatically, tap below to finish confirming your booking.
          </p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          onClick={() => {
            window.location.href = appReturnUrl();
          }}
          type="button"
        >
          <ExternalLink className="size-4" />
          Open Lend
        </button>
      </section>
    </main>
  );
}
