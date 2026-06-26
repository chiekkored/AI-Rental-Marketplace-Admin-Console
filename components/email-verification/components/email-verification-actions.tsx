import Link from "next/link";
import { ExternalLink, Home, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmailVerificationActions({
  canRetry,
  isSuccess,
  isVerifying,
  onOpenApp,
  onRetry,
}: {
  canRetry: boolean;
  isSuccess: boolean;
  isVerifying: boolean;
  onOpenApp: () => void;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
      {isSuccess ? (
        <Button onClick={onOpenApp} type="button">
          <ExternalLink aria-hidden="true" />
          Open Lend
        </Button>
      ) : null}

      {canRetry ? (
        <Button disabled={isVerifying} onClick={onRetry} type="button">
          <RefreshCw aria-hidden="true" />
          Try again
        </Button>
      ) : null}

      <Button asChild variant={isSuccess ? "outline" : "default"}>
        <Link href="/">
          <Home aria-hidden="true" />
          Back to Lend
        </Link>
      </Button>
    </div>
  );
}
