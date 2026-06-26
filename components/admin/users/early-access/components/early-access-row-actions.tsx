"use client";

import * as React from "react";
import { Loader2, Mail, MailCheck, MoreVerticalIcon, Trash2 } from "lucide-react";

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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Toast } from "@/components/ui/toast";
import type { EarlyAccessSignup } from "@/lib/early-access";

import { useRemoveEarlyAccessSignup } from "../hooks/use-remove-early-access-signup";
import { useMarkEarlyAccessSignupEmailed } from "../hooks/use-mark-early-access-signup-emailed";

type EarlyAccessRowActionsProps = {
  signup: EarlyAccessSignup;
};

type ToastState = {
  message: string;
  title: string;
  variant: "success" | "error";
};

export function EarlyAccessRowActions({ signup }: EarlyAccessRowActionsProps) {
  const [removeOpen, setRemoveOpen] = React.useState(false);
  const [toast, setToast] = React.useState<ToastState | null>(null);
  const {
    error: removeError,
    removeSignup,
    removing,
  } = useRemoveEarlyAccessSignup({
    onSuccess: () => {
      setRemoveOpen(false);
      setToast({
        title: "Signup removed",
        message: "The early-access email was removed.",
        variant: "success",
      });
    },
  });
  const {
    error: markEmailedError,
    markEmailed,
    marking,
  } = useMarkEarlyAccessSignupEmailed({
    onSuccess: () => {
      setToast({
        title: "Signup marked emailed",
        message: "The early-access email is now marked as emailed.",
        variant: "success",
      });
    },
  });

  React.useEffect(() => {
    const error = removeError ?? markEmailedError;

    if (!error) {
      return;
    }

    setToast({
      title: "Unable to update signup",
      message: error,
      variant: "error",
    });
  }, [markEmailedError, removeError]);

  return (
    <div className="text-right">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button aria-label="Open early access actions" size="icon" variant="ghost">
            <MoreVerticalIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <a href={`mailto:${signup.email}`}>
              <Mail />
              Email
            </a>
          </DropdownMenuItem>
          {signup.status === "Pending" ? (
            <DropdownMenuItem
              disabled={marking}
              onSelect={(event) => {
                event.preventDefault();
                markEmailed(signup.id);
              }}
            >
              {marking ? <Loader2 className="animate-spin" /> : <MailCheck />}
              Mark as emailed
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={(event) => {
              event.preventDefault();
              setRemoveOpen(true);
            }}
          >
            <Trash2 />
            Remove
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={removeOpen} onOpenChange={setRemoveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove early-access email?</DialogTitle>
            <DialogDescription>
              This removes {signup.email} from the early-access list.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              disabled={removing}
              onClick={() => removeSignup(signup.id)}
              type="button"
              variant="destructive"
            >
              {removing ? <Loader2 className="animate-spin" /> : <Trash2 />}
              Remove
            </Button>
            <DialogClose asChild>
              <Button disabled={removing} type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {toast ? (
        <Toast
          message={toast.message}
          onDismiss={() => setToast(null)}
          title={toast.title}
          variant={toast.variant}
        />
      ) : null}
    </div>
  );
}
