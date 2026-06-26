import type { Metadata } from "next";
import { Suspense } from "react";

import { EmailVerificationPageContent } from "@/components/email-verification";

export const metadata: Metadata = {
  title: "Verify your email - Lend",
  description: "Verify your email address for your Lend account.",
};

export default function EmailVerificationPage() {
  return (
    <Suspense fallback={<EmailVerificationFallback />}>
      <EmailVerificationPageContent />
    </Suspense>
  );
}

function EmailVerificationFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <section className="max-w-md space-y-3 text-center">
        <h1 className="text-3xl font-semibold tracking-normal">
          Verify your email
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Preparing your verification link.
        </p>
      </section>
    </main>
  );
}
