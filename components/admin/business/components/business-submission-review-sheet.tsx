"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Check, Download, ExternalLink, Loader2, X } from "lucide-react";
import { getDownloadURL, ref } from "firebase/storage";

import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { toAdminPublicPath } from "@/lib/admin-routing";
import { getFirebaseStorage } from "@/lib/firebase";

import {
  businessSubmissionQueryKeys,
  fetchBusinessSubmissionOwner,
  formatBusinessSubmissionDate,
  type BusinessSubmissionItem,
} from "../data/business-submission-queries";
import { useBusinessSubmissionMutation } from "../hooks/use-business-submission-mutation";

type BusinessSubmissionReviewSheetProps = {
  onOpenChange: (open: boolean) => void;
  open: boolean;
  submission: BusinessSubmissionItem | null;
};

type BusinessRejectionReasonCode =
  | "document_unreadable"
  | "document_incomplete"
  | "document_mismatch"
  | "expired_or_invalid"
  | "compliance_issue"
  | "other";

const businessRejectionReasons: {
  code: BusinessRejectionReasonCode;
  label: string;
}[] = [
  {
    code: "document_unreadable",
    label: "One or more documents are unclear or unreadable.",
  },
  {
    code: "document_incomplete",
    label: "Required business registration documents are incomplete.",
  },
  {
    code: "document_mismatch",
    label: "Submitted documents do not match the business details.",
  },
  {
    code: "expired_or_invalid",
    label: "A submitted document appears expired or invalid.",
  },
  {
    code: "compliance_issue",
    label: "The submission does not meet Lend compliance requirements.",
  },
  {
    code: "other",
    label: "Other",
  },
];

export function BusinessSubmissionReviewSheet({
  onOpenChange,
  open,
  submission,
}: BusinessSubmissionReviewSheetProps) {
  const [approveOpen, setApproveOpen] = React.useState(false);
  const [rejectOpen, setRejectOpen] = React.useState(false);
  const { approve, error, reject, resetError, submitting } = useBusinessSubmissionMutation();
  const ownerQuery = useQuery({
    enabled: open && submission != null,
    queryFn: () => fetchBusinessSubmissionOwner(submission?.ownerId ?? ""),
    queryKey: businessSubmissionQueryKeys.owner(submission?.ownerId),
    staleTime: 60_000,
  });

  React.useEffect(() => {
    if (!open || !submission) return;
    resetError();
  }, [open, resetError, submission]);

  if (!submission) return null;
  const currentSubmission = submission;

  const owner = ownerQuery.data;
  const currentSummary = owner?.businessRegistration;

  function approveSubmission() {
    resetError();
    setApproveOpen(true);
  }

  async function confirmApproval({
    businessAddress,
    businessName,
    businessType,
  }: {
    businessAddress: string;
    businessName: string;
    businessType: string;
  }) {
    const success = await approve({
      businessAddress,
      businessName,
      businessType,
      ownerId: currentSubmission.ownerId,
    });
    if (success) {
      setApproveOpen(false);
      onOpenChange(false);
    }
  }

  function rejectSubmission() {
    resetError();
    setRejectOpen(true);
  }

  async function confirmRejection({
    rejectionReason,
    rejectionReasonCode,
  }: {
    rejectionReason: string;
    rejectionReasonCode: BusinessRejectionReasonCode;
  }) {
    const success = await reject({
      ownerId: currentSubmission.ownerId,
      rejectionReason,
      rejectionReasonCode,
    });
    if (success) {
      setRejectOpen(false);
      onOpenChange(false);
    }
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>{owner?.displayName ?? currentSubmission.ownerId}</SheetTitle>
          <SheetDescription>
            Business registration submission from {owner?.email ?? currentSubmission.ownerId}
          </SheetDescription>
        </SheetHeader>

        <div className="grid flex-1 auto-rows-min gap-5 overflow-y-auto px-4 pb-4 text-sm">
          <div className="flex flex-wrap gap-2">
            <StatusBadge value={currentSubmission.status} />
            {currentSubmission.requestedListingReviewSubmissionId ? (
              <StatusBadge value="listing_linked" />
            ) : (
              <StatusBadge value="standalone" />
            )}
          </div>

          <section className="grid gap-2">
            <h3 className="font-medium">Submission</h3>
            <dl className="grid gap-2 rounded-md border p-3 sm:grid-cols-2">
              <InfoRow label="Owner ID" value={currentSubmission.ownerId} />
              <InfoRow
                label="Submitted"
                value={formatBusinessSubmissionDate(currentSubmission.submittedAt)}
              />
              <InfoRow
                label="Linked listing review"
                value={currentSubmission.requestedListingReviewSubmissionId}
              />
              <InfoRow
                label="Linked verification"
                value={currentSubmission.verificationSubmissionId}
              />
              <InfoRow
                label="Tax acknowledgement"
                value={currentSubmission.taxInvoiceAcknowledged ? "Yes" : "No"}
              />
            </dl>
          </section>

          <section className="grid gap-2">
            <h3 className="font-medium">Documents</h3>
            <div className="grid gap-3 rounded-md border p-3">
              <DocumentLink label="DTI registration" path={currentSubmission.documents.dti} />
              <DocumentLink label="BIR registration" path={currentSubmission.documents.bir} />
              <DocumentLink
                label="Mayor/Business Permit"
                path={currentSubmission.documents.mayorBusinessPermit}
              />
            </div>
          </section>

          <section className="grid gap-2">
            <h3 className="font-medium">Current user summary</h3>
            <dl className="grid gap-2 rounded-md border p-3 sm:grid-cols-2">
              <InfoRow label="Status" value={currentSummary?.status ?? "Not set"} />
              <InfoRow
                label="Required"
                value={currentSummary?.required ? "Yes" : "No"}
              />
              <InfoRow label="Business name" value={currentSummary?.businessName ?? null} />
              <InfoRow label="Business type" value={currentSummary?.businessType ?? null} />
              <InfoRow
                label="Business address"
                value={currentSummary?.businessAddress ?? null}
              />
              <InfoRow
                label="Linked listing review"
                value={currentSummary?.requestedListingReviewSubmissionId ?? null}
              />
            </dl>
          </section>

          <div className="flex flex-wrap gap-2">
            {currentSubmission.verificationSubmissionId ? (
              <Button asChild disabled={submitting} type="button" variant="outline">
                <Link
                  href={toAdminPublicPath(
                    `/admin/users/verifications?userId=${encodeURIComponent(
                      currentSubmission.ownerId,
                    )}&submissionId=${encodeURIComponent(
                      currentSubmission.verificationSubmissionId,
                    )}&open=verification`,
                  )}
                  target="_blank"
                >
                  <ExternalLink className="mr-2 size-4" />
                  View linked verification
                </Link>
              </Button>
            ) : null}
            <Button disabled={submitting} onClick={approveSubmission} type="button">
              <Check className="mr-2 size-4" />
              Approve
            </Button>
            <Button
              disabled={submitting}
              onClick={rejectSubmission}
              type="button"
              variant="destructive"
            >
              <X className="mr-2 size-4" />
              Reject
            </Button>
          </div>
        </div>
        </SheetContent>
      </Sheet>
      <BusinessSubmissionApprovalDialog
        error={error}
        initialBusinessAddress={
          currentSubmission.businessAddress ?? currentSummary?.businessAddress ?? ""
        }
        initialBusinessName={
          currentSubmission.businessName ?? currentSummary?.businessName ?? ""
        }
        initialBusinessType={
          currentSubmission.businessType ?? currentSummary?.businessType ?? ""
        }
        onConfirm={confirmApproval}
        onOpenChange={setApproveOpen}
        open={approveOpen}
        ownerLabel={owner?.displayName ?? currentSubmission.ownerId}
        submitting={submitting}
      />
      <BusinessSubmissionRejectionDialog
        error={error}
        onConfirm={confirmRejection}
        onOpenChange={setRejectOpen}
        open={rejectOpen}
        ownerLabel={owner?.displayName ?? currentSubmission.ownerId}
        submitting={submitting}
      />
    </>
  );
}

function BusinessSubmissionApprovalDialog({
  error,
  initialBusinessAddress,
  initialBusinessName,
  initialBusinessType,
  onConfirm,
  onOpenChange,
  open,
  ownerLabel,
  submitting,
}: {
  error: string | null;
  initialBusinessAddress: string;
  initialBusinessName: string;
  initialBusinessType: string;
  onConfirm: (input: {
    businessAddress: string;
    businessName: string;
    businessType: string;
  }) => Promise<void>;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  ownerLabel: string;
  submitting: boolean;
}) {
  const [businessAddress, setBusinessAddress] = React.useState("");
  const [businessName, setBusinessName] = React.useState("");
  const [businessType, setBusinessType] = React.useState("");
  const cleanedBusinessAddress = businessAddress.trim();
  const cleanedBusinessName = businessName.trim();
  const cleanedBusinessType = businessType.trim();
  const isMissingRequired =
    !cleanedBusinessAddress || !cleanedBusinessName || !cleanedBusinessType;

  React.useEffect(() => {
    if (!open) return;
    setBusinessAddress(initialBusinessAddress);
    setBusinessName(initialBusinessName);
    setBusinessType(initialBusinessType);
  }, [initialBusinessAddress, initialBusinessName, initialBusinessType, open]);

  async function submitApproval() {
    if (isMissingRequired) return;

    await onConfirm({
      businessAddress: cleanedBusinessAddress,
      businessName: cleanedBusinessName,
      businessType: cleanedBusinessType,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Approve business registration</DialogTitle>
          <DialogDescription>
            Confirm the approved business details for {ownerLabel}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="business-approval-name">Business name</Label>
            <Input
              disabled={submitting}
              id="business-approval-name"
              onChange={(event) => setBusinessName(event.target.value)}
              placeholder="Enter approved business name"
              value={businessName}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="business-approval-type">Business type</Label>
            <Input
              disabled={submitting}
              id="business-approval-type"
              onChange={(event) => setBusinessType(event.target.value)}
              placeholder="Enter approved business type"
              value={businessType}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="business-approval-address">Business address</Label>
            <Textarea
              disabled={submitting}
              id="business-approval-address"
              onChange={(event) => setBusinessAddress(event.target.value)}
              placeholder="Enter approved business address"
              value={businessAddress}
            />
          </div>
          {error ? (
            <div className="flex gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button disabled={submitting} type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <Button
            disabled={submitting || isMissingRequired}
            onClick={submitApproval}
            type="button"
          >
            {submitting ? <Loader2 className="animate-spin" /> : null}
            Approve registration
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BusinessSubmissionRejectionDialog({
  error,
  onConfirm,
  onOpenChange,
  open,
  ownerLabel,
  submitting,
}: {
  error: string | null;
  onConfirm: (input: {
    rejectionReason: string;
    rejectionReasonCode: BusinessRejectionReasonCode;
  }) => Promise<void>;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  ownerLabel: string;
  submitting: boolean;
}) {
  const [reasonCode, setReasonCode] =
    React.useState<BusinessRejectionReasonCode>("document_unreadable");
  const [otherReason, setOtherReason] = React.useState("");
  const selectedReason = businessRejectionReasons.find(
    (reason) => reason.code === reasonCode,
  );
  const rejectionReason =
    reasonCode === "other"
      ? otherReason.trim()
      : selectedReason?.label ?? "";
  const reasonMissing = !rejectionReason;

  React.useEffect(() => {
    if (!open) return;
    setReasonCode("document_unreadable");
    setOtherReason("");
  }, [open]);

  async function submitRejection() {
    if (reasonMissing) return;

    await onConfirm({
      rejectionReason,
      rejectionReasonCode: reasonCode,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject business registration</DialogTitle>
          <DialogDescription>
            This records a rejection reason for {ownerLabel}. The notification
            copy sent to the user stays generic.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="business-registration-rejection-reason">Reason</Label>
            <Select
              onValueChange={(value) =>
                setReasonCode(value as BusinessRejectionReasonCode)
              }
              value={reasonCode}
            >
              <SelectTrigger id="business-registration-rejection-reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {businessRejectionReasons.map((reason) => (
                  <SelectItem key={reason.code} value={reason.code}>
                    {reason.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {reasonCode === "other" ? (
            <div className="grid gap-2">
              <Label htmlFor="business-registration-rejection-other">Notes</Label>
              <Textarea
                disabled={submitting}
                id="business-registration-rejection-other"
                onChange={(event) => setOtherReason(event.target.value)}
                placeholder="Enter the reason"
                required
                value={otherReason}
              />
              {reasonMissing ? (
                <p className="text-sm text-destructive">Reason notes are required.</p>
              ) : null}
            </div>
          ) : null}
          {error ? (
            <div className="flex gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button disabled={submitting} type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <Button
            disabled={submitting || reasonMissing}
            onClick={submitRejection}
            type="button"
            variant="destructive"
          >
            {submitting ? <Loader2 className="animate-spin" /> : null}
            Reject registration
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InfoRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="grid gap-1">
      <dt className="text-xs font-medium uppercase text-muted-foreground">{label}</dt>
      <dd className="whitespace-pre-wrap">{value ?? "Not set"}</dd>
    </div>
  );
}

function DocumentLink({ label, path }: { label: string; path: string | null }) {
  const [url, setUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    if (!path) {
      setUrl(null);
      return;
    }

    getDownloadURL(ref(getFirebaseStorage(), path))
      .then((downloadUrl) => {
        if (!cancelled) setUrl(downloadUrl);
      })
      .catch(() => {
        if (!cancelled) setUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [path]);

  return (
    <div className="flex items-center justify-between gap-3 rounded-md border p-3">
      <div className="min-w-0">
        <p className="font-medium">{label}</p>
        <p className="truncate text-xs text-muted-foreground">{path ?? "Not provided"}</p>
      </div>
      <Button asChild disabled={!url} size="sm" variant="outline">
        <a href={url ?? "#"} rel="noreferrer" target="_blank">
          <Download className="mr-2 size-4" />
          Open
        </a>
      </Button>
    </div>
  );
}
