"use client";

import { EmailVerificationPanel } from "@/components/email-verification/components/email-verification-panel";
import { useEmailVerification } from "@/components/email-verification/hooks/use-email-verification";

export function EmailVerificationPageContent() {
  const verification = useEmailVerification();

  return (
    <EmailVerificationPanel
      canRetry={verification.canRetry}
      isVerifying={verification.isVerifying}
      onOpenApp={verification.openApp}
      onRetry={verification.retry}
      status={verification.status}
    />
  );
}
