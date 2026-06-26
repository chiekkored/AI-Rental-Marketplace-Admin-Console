"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { doc, increment, serverTimestamp, writeBatch } from "firebase/firestore";
import { getDownloadURL, ref } from "firebase/storage";
import { AlertCircle, Check, ExternalLink, Loader2, MoreVerticalIcon, X } from "lucide-react";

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  formatUserDate,
  getUserDisplayName,
  type AdminUser,
  type FullVerificationSubmission,
} from "@/lib/admin-users";
import { buildApprovedVerificationUserUpdate } from "@/lib/admin-verification";
import {
  getFirebaseFirestore,
  getFirebaseStorage,
  hasFirebaseConfig,
  missingFirebaseConfig,
} from "@/lib/firebase";

import {
  fetchFullVerificationSubmission,
  userDirectoryQueryKeys,
} from "../data/user-directory-queries";

type VerificationRowActionsProps = {
  user: AdminUser;
};

type ReviewAction = "Approved" | "Rejected";

type VerificationRejectionReasonCode =
  | "information_mismatch"
  | "incomplete_or_unclear"
  | "document_issue"
  | "face_check_issue"
  | "duplicate_or_suspicious"
  | "other";

type VerificationRejectionInput = {
  rejectionReason: string;
  rejectionReasonCode: VerificationRejectionReasonCode;
};

const verificationRejectionReasons: {
  code: VerificationRejectionReasonCode;
  label: string;
}[] = [
  {
    code: "information_mismatch",
    label: "Submitted information does not match your verification records.",
  },
  {
    code: "incomplete_or_unclear",
    label: "Required details are incomplete or unclear.",
  },
  {
    code: "document_issue",
    label: "The submitted document could not be verified.",
  },
  {
    code: "face_check_issue",
    label: "The face verification check could not be completed.",
  },
  {
    code: "duplicate_or_suspicious",
    label: "The submission needs to be corrected before review can continue.",
  },
  {
    code: "other",
    label: "Other",
  },
];

export function VerificationRowActions({ user }: VerificationRowActionsProps) {
  const [rejectOpen, setRejectOpen] = React.useState(false);
  const [viewOpen, setViewOpen] = React.useState(false);
  const { error, reviewing, reviewVerification } =
    useVerificationReviewMutation(user);

  async function handleReview(action: ReviewAction) {
    const ok = await reviewVerification(action);

    if (ok) {
      setViewOpen(false);
    } else {
      setViewOpen(true);
    }
  }

  return (
    <div className="text-right">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button aria-label="Open verification actions" size="icon" variant="ghost">
            <MoreVerticalIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault();
              setViewOpen(true);
            }}
          >
            <ExternalLink />
            View
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={reviewing}
            onSelect={(event) => {
              event.preventDefault();
              void handleReview("Approved");
            }}
          >
            <Check />
            Approve
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            disabled={reviewing}
            onSelect={(event) => {
              event.preventDefault();
              setRejectOpen(true);
            }}
          >
            <X />
            Reject
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <VerificationViewSheet
        error={error}
        onOpenChange={setViewOpen}
        open={viewOpen}
        onReviewSuccess={() => setViewOpen(false)}
        reviewVerification={reviewVerification}
        reviewing={reviewing}
        setRejectOpen={setRejectOpen}
        user={user}
      />
      <VerificationRejectionDialog
        error={error}
        onOpenChange={setRejectOpen}
        open={rejectOpen}
        onReviewSuccess={() => setViewOpen(false)}
        reviewVerification={reviewVerification}
        reviewing={reviewing}
        user={user}
      />
    </div>
  );
}

export function LinkedVerificationViewSheet({
  onOpenChange,
  open,
  submissionId,
  user,
}: {
  onOpenChange: (open: boolean) => void;
  open: boolean;
  submissionId: string;
  user: AdminUser;
}) {
  const [rejectOpen, setRejectOpen] = React.useState(false);
  const { error, reviewing, reviewVerification } =
    useVerificationReviewMutation(user, submissionId);
  const closeLinkedReview = React.useCallback(() => {
    setRejectOpen(false);
    onOpenChange(false);
  }, [onOpenChange]);

  return (
    <>
      <VerificationViewSheet
        error={error}
        onOpenChange={onOpenChange}
        open={open}
        onReviewSuccess={closeLinkedReview}
        reviewVerification={reviewVerification}
        reviewing={reviewing}
        setRejectOpen={setRejectOpen}
        submissionIdOverride={submissionId}
        user={user}
      />
      <VerificationRejectionDialog
        error={error}
        onOpenChange={setRejectOpen}
        open={rejectOpen}
        onReviewSuccess={closeLinkedReview}
        reviewVerification={reviewVerification}
        reviewing={reviewing}
        user={user}
      />
    </>
  );
}

function VerificationViewSheet({
  error,
  onOpenChange,
  open,
  onReviewSuccess,
  reviewVerification,
  reviewing,
  setRejectOpen,
  submissionIdOverride,
  user,
}: {
  error: string | null;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  onReviewSuccess?: () => void;
  reviewVerification: (
    action: ReviewAction,
    rejection?: VerificationRejectionInput,
  ) => Promise<boolean>;
  reviewing: boolean;
  setRejectOpen: (open: boolean) => void;
  submissionIdOverride?: string;
  user: AdminUser;
}) {
  const displayName = getUserDisplayName(user);
  const submissionId = submissionIdOverride ?? getActiveSubmissionId(user);
  const submissionQuery = useQuery({
    enabled: open && Boolean(submissionId),
    gcTime: 1000 * 60 * 60,
    queryFn: () => fetchFullVerificationSubmission(submissionId ?? ""),
    queryKey: userDirectoryQueryKeys.verificationSubmission(submissionId),
    staleTime: 1000 * 60 * 10,
  });
  const submissionError =
    submissionQuery.error instanceof Error
      ? submissionQuery.error.message
      : submissionQuery.error
        ? "Unable to load verification submission."
        : null;
  const canReviewSubmission = submissionQuery.data?.status === "Pending";

  async function approveSubmission() {
    const success = await reviewVerification("Approved");
    if (success) {
      onReviewSuccess?.();
    }
  }

  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetContent className="sm:max-w-4xl">
        <SheetHeader className="pr-12">
          <SheetTitle>{displayName}</SheetTitle>
          <SheetDescription>{user.email ?? user.uid}</SheetDescription>
        </SheetHeader>

        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto overflow-x-hidden px-4 pb-4">
          <div className="grid gap-3">
            {!submissionId ? (
              <p className="text-sm text-destructive">
                Missing active verification submission.
              </p>
            ) : submissionQuery.isLoading ? (
              <VerificationSubmissionSkeleton />
            ) : submissionError ? (
              <p className="text-sm text-destructive">{submissionError}</p>
            ) : submissionQuery.data ? (
              <VerificationSubmissionDetails
                submission={submissionQuery.data}
                user={user}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                Verification submission not found.
              </p>
            )}
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          {canReviewSubmission ? (
            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                disabled={reviewing}
                onClick={() => void approveSubmission()}
                type="button"
              >
                <Check className="size-4" />
                Approve
              </Button>
              <Button
                disabled={reviewing}
                onClick={() => setRejectOpen(true)}
                type="button"
                variant="destructive"
              >
                <X className="size-4" />
                Reject
              </Button>
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function VerificationRejectionDialog({
  error,
  onOpenChange,
  open,
  onReviewSuccess,
  reviewVerification,
  reviewing,
  user,
}: {
  error: string | null;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  onReviewSuccess?: () => void;
  reviewVerification: (
    action: ReviewAction,
    rejection?: VerificationRejectionInput,
  ) => Promise<boolean>;
  reviewing: boolean;
  user: AdminUser;
}) {
  const [reasonCode, setReasonCode] =
    React.useState<VerificationRejectionReasonCode>("information_mismatch");
  const [otherReason, setOtherReason] = React.useState("");
  const displayName = getUserDisplayName(user);
  const selectedReason = verificationRejectionReasons.find(
    (reason) => reason.code === reasonCode,
  );
  const rejectionReason =
    reasonCode === "other"
      ? otherReason.trim()
      : selectedReason?.label ?? "";
  const reasonMissing = !rejectionReason;

  React.useEffect(() => {
    if (!open) return;
    setReasonCode("information_mismatch");
    setOtherReason("");
  }, [open]);

  async function onConfirm() {
    if (reasonMissing) return;

    const success = await reviewVerification("Rejected", {
      rejectionReason,
      rejectionReasonCode: reasonCode,
    });
    if (success) {
      onOpenChange(false);
      onReviewSuccess?.();
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject verification</DialogTitle>
          <DialogDescription>
            This records a rejection reason for {displayName}. The notification
            copy sent to the user stays generic.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="rounded-md border p-4 text-sm">
            <p className="font-medium">{displayName}</p>
            <p className="mt-1 text-muted-foreground">{user.email ?? user.uid}</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`verification-rejection-reason-${user.uid}`}>
              Reason
            </Label>
            <Select
              onValueChange={(value) =>
                setReasonCode(value as VerificationRejectionReasonCode)
              }
              value={reasonCode}
            >
              <SelectTrigger id={`verification-rejection-reason-${user.uid}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {verificationRejectionReasons.map((reason) => (
                  <SelectItem key={reason.code} value={reason.code}>
                    {reason.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {reasonCode === "other" ? (
            <div className="grid gap-2">
              <Label htmlFor={`verification-rejection-other-${user.uid}`}>
                Notes
              </Label>
              <Textarea
                disabled={reviewing}
                id={`verification-rejection-other-${user.uid}`}
                onChange={(event) => setOtherReason(event.target.value)}
                placeholder="Enter the reason"
                required
                value={otherReason}
              />
              {reasonMissing ? (
                <p className="text-sm text-destructive">
                  Reason notes are required.
                </p>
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
            <Button disabled={reviewing} type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <Button
            disabled={reviewing || reasonMissing}
            onClick={onConfirm}
            type="button"
            variant="destructive"
          >
            {reviewing ? <Loader2 className="animate-spin" /> : null}
            Reject verification
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function VerificationSubmissionDetails({
  submission,
  user,
}: {
  submission: FullVerificationSubmission;
  user: AdminUser;
}) {
  return (
    <div className="grid gap-4">
      <Section title="Request">
        <DetailRow label="Submission ID" value={submission.id} />
        <DetailRow label="Request Type" value={formatRequestType(submission.requestType)} />
        <DetailRow label="Updated Fields" value={formatUpdatedFields(submission.updatedFields)} />
        <DetailRow label="Status" value={submission.status ? <StatusBadge value={submission.status} /> : "Not set"} />
        <DetailRow label="Submitted" value={formatUserDate(submission.submittedAt)} />
        <DetailRow label="Reviewed" value={formatUserDate(submission.reviewedAt)} />
      </Section>

      <ProfileComparison submission={submission} user={user} />

      <Section title="Didit / KYC">
        <DetailRow label="Face KYC" value={submission.faceKycStatus ?? "Not set"} />
        <DetailRow label="Provider" value={submission.verificationProvider ?? "Not set"} />
        <DetailRow label="Didit Status" value={submission.diditStatus ?? "Not set"} />
        <DetailRow label="Session ID" value={submission.diditSessionId ?? "Not set"} />
        <DetailRow label="Workflow ID" value={submission.diditWorkflowId ?? "Not set"} />
        <DetailRow label="Started" value={formatUserDate(submission.diditStartedAt)} />
        <DetailRow label="Completed" value={formatUserDate(submission.diditCompletedAt)} />
        <DetailRow
          label="Decision"
          value={
            submission.diditDecision ? (
              <pre className="max-h-40 overflow-auto rounded-md bg-muted p-2 text-left text-xs">
                {JSON.stringify(submission.diditDecision, null, 2)}
              </pre>
            ) : (
              "Not set"
            )
          }
        />
      </Section>
    </div>
  );
}

function ProfileComparison({
  submission,
  user,
}: {
  submission: FullVerificationSubmission;
  user: AdminUser;
}) {
  return (
    <Section title="Profile Comparison">
      <div className="grid gap-3">
        <div className="grid grid-cols-[7rem_minmax(0,1fr)_minmax(0,1fr)] gap-3 border-b pb-2 text-xs font-medium text-muted-foreground">
          <span>Field</span>
          <span>Current User</span>
          <span>Submitted</span>
        </div>
        <ComparisonRow
          current={<VerificationPhotoPreview photoUrl={user.photoUrl} />}
          field="Photo"
          submitted={<VerificationPhotoPreview photoUrl={submission.photoUrl} />}
          updated={isUpdatedField(submission, "photoUrl")}
        />
        <ComparisonRow
          current={formatUserName(user)}
          field="Name"
          submitted={formatName(submission)}
          updated={isUpdatedField(submission, "fullName")}
        />
        <ComparisonRow
          current={formatUserDate(user.dateOfBirth)}
          field="Date of Birth"
          submitted={formatUserDate(submission.dateOfBirth)}
          updated={isUpdatedField(submission, "dateOfBirth")}
        />
        <ComparisonRow
          current={user.email ?? "Not set"}
          field="Email"
          submitted={submission.email ?? "Not set"}
          updated={isUpdatedField(submission, "email")}
        />
        <ComparisonRow
          current={user.phone ?? "Not set"}
          field="Phone"
          submitted={submission.phone ?? "Not set"}
          updated={isUpdatedField(submission, "phone")}
        />
        <ComparisonRow
          current={formatLocation(asLocationRecord(user.location))}
          field="Location"
          submitted={formatLocation(submission.location)}
          updated={isUpdatedField(submission, "location")}
        />
        <ComparisonRow
          current={<StatusBadge value={user.verified} />}
          field="Verified"
          submitted={submission.status ? <StatusBadge value={submission.status} /> : "Not set"}
        />
        <ComparisonRow
          current={user.uid}
          field="UID"
          submitted={submission.userId || "Not set"}
        />
      </div>
    </Section>
  );
}

function ComparisonRow({
  current,
  field,
  submitted,
  updated = false,
}: {
  current: React.ReactNode;
  field: string;
  submitted: React.ReactNode;
  updated?: boolean;
}) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)_minmax(0,1fr)] gap-3 border-b py-2 last:border-b-0">
      <div className="grid gap-1 text-xs text-muted-foreground">
        <span>{field}</span>
        {updated ? (
          <span className="w-fit rounded-sm bg-primary/10 px-1.5 py-0.5 text-[11px] text-primary">
            Updated
          </span>
        ) : null}
      </div>
      <div className="min-w-0 text-sm [overflow-wrap:anywhere]">{current}</div>
      <div className="min-w-0 text-sm [overflow-wrap:anywhere]">{submitted}</div>
    </div>
  );
}

function VerificationSubmissionSkeleton() {
  return (
    <div className="grid gap-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div className="flex items-center justify-between gap-3" key={index}>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-40" />
        </div>
      ))}
    </div>
  );
}

function Section({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <section className="grid min-w-0 gap-3 rounded-md border p-4 text-sm">
      <h3 className="font-medium">{title}</h3>
      <div className="grid gap-3">{children}</div>
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-3">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 flex-1 text-right [overflow-wrap:anywhere]">{value}</span>
    </div>
  );
}

function VerificationPhotoPreview({ photoUrl }: { photoUrl: string | null }) {
  const [open, setOpen] = React.useState(false);
  const { error, resolvedUrl } = useResolvedImageUrl(photoUrl);

  if (!photoUrl) {
    return (
      <div className="flex h-20 w-20 items-center justify-center rounded-md border bg-muted text-xs text-muted-foreground">
        No photo
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>;
  }

  return (
    <>
      <button
        className="group relative h-20 w-20 overflow-hidden rounded-md border bg-muted text-left"
        disabled={!resolvedUrl}
        onClick={() => setOpen(true)}
        type="button"
      >
        {resolvedUrl ? (
          // Use a plain img because Firebase Storage paths can resolve at runtime.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt="Submitted profile"
            className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]"
            src={resolvedUrl}
          />
        ) : (
          <span className="flex h-full items-center justify-center px-2 text-center text-xs text-muted-foreground">
            Loading...
          </span>
        )}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Submitted profile photo</DialogTitle>
            <DialogDescription>{photoUrl}</DialogDescription>
          </DialogHeader>
          {resolvedUrl ? (
            <div className="grid gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="Submitted profile large preview"
                className="max-h-[70vh] w-full rounded-md object-contain"
                src={resolvedUrl}
              />
              <Button asChild variant="outline">
                <a href={resolvedUrl} rel="noreferrer" target="_blank">
                  <ExternalLink className="size-4" />
                  Open image
                </a>
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

function useResolvedImageUrl(photoUrl: string | null) {
  const [resolvedUrl, setResolvedUrl] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    setResolvedUrl(null);
    setError(null);

    if (!photoUrl) return;

    if (isUrl(photoUrl)) {
      setResolvedUrl(photoUrl);
      return;
    }

    async function resolveStoragePath() {
      try {
        const url = await getDownloadURL(ref(getFirebaseStorage(), photoUrl ?? ""));
        if (!cancelled) setResolvedUrl(url);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load submitted photo.");
        }
      }
    }

    void resolveStoragePath();

    return () => {
      cancelled = true;
    };
  }, [photoUrl]);

  return { error, resolvedUrl };
}

function isUrl(value: string) {
  return /^https?:\/\//i.test(value) || value.startsWith("/");
}

function formatRequestType(value: string | null) {
  switch (value) {
    case "upgrade_verification":
      return "Upgrade Verification";
    case "account_information_update":
      return "Account Information Update";
    default:
      return "Legacy Request";
  }
}

function formatUpdatedFields(fields: string[]) {
  if (!fields.length) return "Not set";
  return fields.map(formatFieldName).join(", ");
}

function formatFieldName(value: string) {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatName(submission: FullVerificationSubmission) {
  const name = [submission.firstName, submission.lastName].filter(Boolean).join(" ").trim();
  return name || "Not set";
}

function formatUserName(user: AdminUser) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return name || user.displayName || "Not set";
}

function formatLocation(location: Record<string, unknown> | null) {
  if (!location) return "Not set";
  const parts = [
    stringValue(location.formattedAddress),
    stringValue(location.locality),
    stringValue(location.administrativeAreaLevel1),
    stringValue(location.country),
  ].filter(Boolean);
  return Array.from(new Set(parts)).join(", ") || "Not set";
}

function asLocationRecord(value: unknown) {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function isUpdatedField(
  submission: FullVerificationSubmission,
  field: string,
) {
  const fields = new Set(submission.updatedFields);
  if (field === "photoUrl") return fields.has("photo") || fields.has("photoUrl");
  if (field === "fullName") {
    return fields.has("fullName") || fields.has("firstName") || fields.has("lastName");
  }
  return fields.has(field);
}

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function useVerificationReviewMutation(
  user: AdminUser,
  submissionIdOverride?: string,
) {
  const queryClient = useQueryClient();
  const [error, setError] = React.useState<string | null>(null);
  const [reviewing, setReviewing] = React.useState(false);

  async function reviewVerification(
    action: ReviewAction,
    rejection?: VerificationRejectionInput,
  ) {
    setError(null);

    if (action === "Rejected" && !rejection?.rejectionReason.trim()) {
      setError("Rejection reason is required.");
      return false;
    }

    if (!hasFirebaseConfig) {
      setError(`Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`);
      return false;
    }

    const submissionId = submissionIdOverride ?? getActiveSubmissionId(user);
    if (!submissionId) {
      setError("Missing active verification submission.");
      return false;
    }

    setReviewing(true);
    try {
      const db = getFirebaseFirestore();
      const submission =
        action === "Approved"
          ? user.fullVerificationSubmission ??
            (await fetchFullVerificationSubmission(submissionId))
          : user.fullVerificationSubmission;
      const batch = writeBatch(db);
      batch.update(doc(db, "verificationSubmissions", submissionId), {
        ...(action === "Rejected" && rejection
          ? {
              rejectionReason: rejection.rejectionReason,
              rejectionReasonCode: rejection.rejectionReasonCode,
            }
          : {}),
        reviewedAt: serverTimestamp(),
        status: action,
      });

      const userUpdate: Record<string, unknown> = {
        "fullVerification.reviewedAt": serverTimestamp(),
        "fullVerification.status": action,
        userMetadataVersion: increment(1),
      };

      if (action === "Approved") {
        Object.assign(
          userUpdate,
          buildApprovedVerificationUserUpdate(submission),
        );
      }

      batch.update(doc(db, "users", user.uid), userUpdate);
      await batch.commit();
      queryClient.setQueryData<FullVerificationSubmission | null>(
        userDirectoryQueryKeys.verificationSubmission(submissionId),
        (current) =>
          current
            ? {
                ...current,
                rejectionReason:
                  action === "Rejected" && rejection
                    ? rejection.rejectionReason
                    : current.rejectionReason,
                rejectionReasonCode:
                  action === "Rejected" && rejection
                    ? rejection.rejectionReasonCode
                    : current.rejectionReasonCode,
                reviewedAt: new Date(),
                status: action,
              }
            : current,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userDirectoryQueryKeys.verifications }),
        queryClient.invalidateQueries({ queryKey: userDirectoryQueryKeys.users }),
        queryClient.invalidateQueries({ queryKey: userDirectoryQueryKeys.user(user.uid) }),
        queryClient.invalidateQueries({
          queryKey: userDirectoryQueryKeys.verificationSubmission(submissionId),
        }),
      ]);
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Unable to ${action.toLowerCase()} verification.`,
      );
      return false;
    } finally {
      setReviewing(false);
    }
  }

  return { error, reviewVerification, reviewing };
}

function getActiveSubmissionId(user: AdminUser) {
  return typeof user.fullVerification?.activeSubmissionId === "string"
    ? user.fullVerification.activeSubmissionId
    : null;
}
