"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { httpsCallable } from "firebase/functions";

import { getFirebaseFunctions } from "@/lib/firebase";

import { aiReviewQueueQueryKeys } from "@/components/admin/listings/ai-review-queue/data/ai-review-queue-queries";
import { businessSubmissionQueryKeys } from "../data/business-submission-queries";

export function useBusinessSubmissionMutation() {
  const queryClient = useQueryClient();
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const reviewSubmission = React.useCallback(
    async ({
      action,
      businessAddress,
      businessName,
      businessType,
      ownerId,
      rejectionReason,
      rejectionReasonCode,
    }: {
      action: "Approved" | "Rejected";
      businessAddress?: string;
      businessName?: string;
      businessType?: string;
      ownerId: string;
      rejectionReason?: string;
      rejectionReasonCode?: string;
    }) => {
      setError(null);
      setSubmitting(true);
      try {
        const callable = httpsCallable(
          getFirebaseFunctions(),
          "reviewBusinessRegistrationSubmission",
        );
        await callable({
          action,
          businessAddress,
          businessName,
          businessType,
          ownerId,
          rejectionReason,
          rejectionReasonCode,
        });
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: businessSubmissionQueryKeys.root }),
          queryClient.invalidateQueries({ queryKey: businessSubmissionQueryKeys.owner(ownerId) }),
          queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
          queryClient.invalidateQueries({ queryKey: aiReviewQueueQueryKeys.root }),
        ]);
        return true;
      } catch (err) {
        console.error("[business-submissions] failed to review submission", err);
        setError(getBusinessSubmissionMutationError(err));
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [queryClient],
  );

  const approve = React.useCallback(
    ({
      businessAddress,
      businessName,
      businessType,
      ownerId,
    }: {
      businessAddress: string;
      businessName: string;
      businessType: string;
      ownerId: string;
    }) =>
      reviewSubmission({
        action: "Approved",
        businessAddress,
        businessName,
        businessType,
        ownerId,
      }),
    [reviewSubmission],
  );

  const reject = React.useCallback(
    ({
      ownerId,
      rejectionReason,
      rejectionReasonCode,
    }: {
      ownerId: string;
      rejectionReason: string;
      rejectionReasonCode: string;
    }) =>
      reviewSubmission({
        action: "Rejected",
        ownerId,
        rejectionReason,
        rejectionReasonCode,
      }),
    [reviewSubmission],
  );

  const resetError = React.useCallback(() => setError(null), []);

  return {
    approve,
    error,
    reject,
    resetError,
    submitting,
  };
}

function getBusinessSubmissionMutationError(err: unknown) {
  const code =
    err && typeof err === "object" && "code" in err
      ? (err as { code?: unknown }).code
      : null;
  if (code === "functions/failed-precondition" || code === "failed-precondition") {
    return "Approve the linked user verification before approving this business registration.";
  }

  return "Unable to review business submission.";
}
