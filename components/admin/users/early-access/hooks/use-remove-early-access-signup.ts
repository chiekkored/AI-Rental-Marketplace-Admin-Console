"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  earlyAccessQueryKeys,
  removeEarlyAccessSignup,
} from "../data/early-access-queries";

type UseRemoveEarlyAccessSignupOptions = {
  onSuccess: () => void;
};

export function useRemoveEarlyAccessSignup({
  onSuccess,
}: UseRemoveEarlyAccessSignupOptions) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: removeEarlyAccessSignup,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: earlyAccessQueryKeys.all,
      });
      onSuccess();
    },
    onError: (error) => {
      console.error("[early-access] remove signup failed", error);
    },
  });

  return {
    error: mutation.error ? "Unable to remove signup." : null,
    removeSignup: mutation.mutate,
    removing: mutation.isPending,
  };
}
