"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  earlyAccessQueryKeys,
  markEarlyAccessSignupEmailed,
} from "../data/early-access-queries";

type UseMarkEarlyAccessSignupEmailedOptions = {
  onSuccess: () => void;
};

export function useMarkEarlyAccessSignupEmailed({
  onSuccess,
}: UseMarkEarlyAccessSignupEmailedOptions) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: markEarlyAccessSignupEmailed,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: earlyAccessQueryKeys.all,
      });
      onSuccess();
    },
    onError: (error) => {
      console.error("[early-access] mark emailed failed", error);
    },
  });

  return {
    error: mutation.error ? "Unable to mark signup as emailed." : null,
    markEmailed: mutation.mutate,
    marking: mutation.isPending,
  };
}
