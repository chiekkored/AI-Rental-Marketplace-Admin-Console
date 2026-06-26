import type { EmailVerificationStatus } from "@/components/email-verification/data/email-verification-api";
import { EmailVerificationActions } from "./email-verification-actions";
import { EmailVerificationStatusIcon } from "./email-verification-status-icon";

export function EmailVerificationPanel({
  canRetry,
  isVerifying,
  onOpenApp,
  onRetry,
  status,
}: {
  canRetry: boolean;
  isVerifying: boolean;
  onOpenApp: () => void;
  onRetry: () => void;
  status: EmailVerificationStatus;
}) {
  const copy = verificationCopy(status);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-12 text-foreground">
      <section className="w-full max-w-md space-y-6 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-border bg-card">
          <EmailVerificationStatusIcon status={status} />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-normal">
            {copy.title}
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            {copy.body}
          </p>
        </div>

        <EmailVerificationActions
          canRetry={canRetry}
          isSuccess={status === "success"}
          isVerifying={isVerifying}
          onOpenApp={onOpenApp}
          onRetry={onRetry}
        />
      </section>
    </main>
  );
}

function verificationCopy(status: EmailVerificationStatus) {
  switch (status) {
    case "success":
      return {
        title: "Email verified",
        body: "Your email address is now verified. You can return to Lend and continue using your account.",
      };
    case "missing-token":
      return {
        title: "Verification link missing",
        body: "This link is missing the verification token. Open Lend and request a new verification email.",
      };
    case "missing-config":
      return {
        title: "Verification unavailable",
        body: "This temporary verification page is not connected yet. Please try again after the verification endpoint is configured.",
      };
    case "expired":
      return {
        title: "Link expired",
        body: "This verification link has expired. Open Lend and request a new verification email.",
      };
    case "consumed":
      return {
        title: "Link already used",
        body: "This verification link has already been used. Open Lend to continue.",
      };
    case "email-mismatch":
      return {
        title: "Email changed",
        body: "This verification link no longer matches your account email. Open Lend and request a new verification email.",
      };
    case "invalid":
      return {
        title: "Link not valid",
        body: "This verification link is invalid. Open Lend and request a new verification email.",
      };
    case "network-error":
      return {
        title: "Unable to verify",
        body: "We could not verify your email right now. Check your connection and try again.",
      };
    case "verifying":
    default:
      return {
        title: "Verifying email",
        body: "Keep this page open while we verify your email address.",
      };
  }
}
