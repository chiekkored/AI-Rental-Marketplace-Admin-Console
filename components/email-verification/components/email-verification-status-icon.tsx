import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

import type { EmailVerificationStatus } from "@/components/email-verification/data/email-verification-api";

export function EmailVerificationStatusIcon({
  status,
}: {
  status: EmailVerificationStatus;
}) {
  if (status === "verifying") {
    return (
      <Loader2
        aria-hidden="true"
        className="size-7 animate-spin text-primary"
      />
    );
  }

  if (status === "success") {
    return <CheckCircle2 aria-hidden="true" className="size-7 text-primary" />;
  }

  return (
    <AlertTriangle aria-hidden="true" className="size-7 text-destructive" />
  );
}
