"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import type { UserDirectorySection } from "@/lib/admin-users";

import {
  AddAdminUserSheet,
  UserDirectoryHeader,
  UserDirectoryTable,
} from "./components";
import { useUserDirectory } from "./hooks/use-user-directory";
import {
  fetchAdminUser,
  userDirectoryQueryKeys,
} from "./data/user-directory-queries";
import { LinkedVerificationViewSheet } from "./components/verification-row-actions";

type UserDirectoryPageProps = {
  section: UserDirectorySection;
};

export function UserDirectoryPage({ section }: UserDirectoryPageProps) {
  const searchParams = useSearchParams();
  const linkedUserId = searchParams.get("userId");
  const linkedSubmissionId = searchParams.get("submissionId");
  const shouldOpenLinkedVerification =
    section === "verifications" &&
    searchParams.get("open") === "verification" &&
    Boolean(linkedUserId) &&
    Boolean(linkedSubmissionId);
  const [dismissedLinkedVerificationKey, setDismissedLinkedVerificationKey] =
    React.useState<string | null>(null);
  const linkedVerificationKey =
    shouldOpenLinkedVerification && linkedUserId && linkedSubmissionId
      ? `${linkedUserId}:${linkedSubmissionId}`
      : null;
  const linkedUserQuery = useQuery({
    enabled: shouldOpenLinkedVerification,
    queryFn: () => fetchAdminUser(linkedUserId ?? ""),
    queryKey: userDirectoryQueryKeys.user(linkedUserId),
    staleTime: 60_000,
  });
  const {
    callerAdminType,
    callerUid,
    canAddAdmin,
    content,
    data,
    error,
    loading,
    pagination,
  } = useUserDirectory(section);
  const tableActions = canAddAdmin ? (
    <AddAdminUserSheet callerAdminType={callerAdminType} />
  ) : null;
  const linkedVerificationOpen =
    Boolean(linkedVerificationKey) &&
    linkedVerificationKey !== dismissedLinkedVerificationKey &&
    Boolean(linkedUserQuery.data);
  const linkedVerificationError =
    shouldOpenLinkedVerification &&
    (linkedUserQuery.error || linkedUserQuery.data === null)
      ? "Unable to load linked verification."
      : null;

  return (
    <div className="space-y-6">
      <UserDirectoryHeader
        description={content.description}
        title={content.title}
      />
      <UserDirectoryTable
        actions={tableActions}
        callerAdminType={callerAdminType}
        callerUid={callerUid}
        data={data}
        error={error}
        loading={loading}
        pagination={pagination}
        searchPlaceholder={`Search ${content.title.toLowerCase()}`}
        section={section}
      />
      {linkedVerificationError ? (
        <p className="text-sm text-destructive">{linkedVerificationError}</p>
      ) : null}
      {linkedUserQuery.data && linkedSubmissionId ? (
        <LinkedVerificationViewSheet
          onOpenChange={(nextOpen) => {
            if (!nextOpen) {
              setDismissedLinkedVerificationKey(linkedVerificationKey);
            }
          }}
          open={linkedVerificationOpen}
          submissionId={linkedSubmissionId}
          user={linkedUserQuery.data}
        />
      ) : null}
    </div>
  );
}
