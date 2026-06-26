"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  type EmailVerificationStatus,
  hasEmailVerificationEndpoint,
  verifyEmailToken,
} from "@/components/email-verification/data/email-verification-api";

export function emailVerifiedAppUrl() {
  return "lend://email/verified?status=success";
}

export function useEmailVerification() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";
  const [status, setStatus] =
    useState<EmailVerificationStatus>("verifying");
  const [retryCount, setRetryCount] = useState(0);
  const processedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus("missing-token");
      return;
    }

    if (!hasEmailVerificationEndpoint()) {
      setStatus("missing-config");
      return;
    }

    const requestKey = `${token}:${retryCount}`;
    if (processedKeyRef.current === requestKey) return;
    processedKeyRef.current = requestKey;

    const controller = new AbortController();
    setStatus("verifying");

    verifyEmailToken({ signal: controller.signal, token })
      .then(setStatus)
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error("[email-verification] verification failed", error);
        setStatus("network-error");
      });

    return () => controller.abort();
  }, [retryCount, token]);

  useEffect(() => {
    if (status !== "success") return;

    const timeout = window.setTimeout(() => {
      window.location.href = emailVerifiedAppUrl();
    }, 650);

    return () => window.clearTimeout(timeout);
  }, [status]);

  return {
    canRetry:
      status === "network-error" ||
      status === "missing-config" ||
      status === "invalid",
    isVerifying: status === "verifying",
    openApp: () => {
      window.location.href = emailVerifiedAppUrl();
    },
    retry: () => setRetryCount((value) => value + 1),
    status,
  };
}
