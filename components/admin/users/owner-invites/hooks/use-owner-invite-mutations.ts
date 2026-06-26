"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { OwnerInvite } from "@/lib/owner-invites";

import {
  createOwnerInvite,
  disableOwnerInvite,
  ownerInviteQueryKeys,
  updateOwnerInvite,
  type OwnerInviteInput,
} from "../data/owner-invite-queries";

export function useOwnerInviteMutations() {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: createOwnerInvite,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ownerInviteQueryKeys.all });
    },
    onError: (error) => {
      console.error("[owner-invites] create failed", error);
    },
  });

  const update = useMutation({
    mutationFn: ({ invite, input }: { invite: OwnerInvite; input: OwnerInviteInput }) =>
      updateOwnerInvite(invite.id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ownerInviteQueryKeys.all });
    },
    onError: (error) => {
      console.error("[owner-invites] update failed", error);
    },
  });

  const disable = useMutation({
    mutationFn: (invite: OwnerInvite) => disableOwnerInvite(invite.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ownerInviteQueryKeys.all });
    },
    onError: (error) => {
      console.error("[owner-invites] disable failed", error);
    },
  });

  return {
    createInvite: create.mutateAsync,
    createLoading: create.isPending,
    createError: create.error ? "Unable to create invite." : null,
    disableInvite: disable.mutateAsync,
    disableLoading: disable.isPending,
    disableError: disable.error ? "Unable to disable invite." : null,
    updateInvite: update.mutateAsync,
    updateLoading: update.isPending,
    updateError: update.error ? "Unable to update invite." : null,
  };
}
