"use client";

import { Copy, MoreHorizontal, Pencil, PowerOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { OwnerInvite } from "@/lib/owner-invites";

import { useOwnerInviteMutations } from "../hooks/use-owner-invite-mutations";
import { OwnerInviteFormSheet } from "./owner-invite-form-sheet";

type OwnerInviteRowActionsProps = {
  invite: OwnerInvite;
};

export function OwnerInviteRowActions({ invite }: OwnerInviteRowActionsProps) {
  const mutations = useOwnerInviteMutations();
  const inviteUrl =
    typeof window === "undefined"
      ? `/invite/${invite.slug}`
      : `${window.location.origin}/invite/${invite.slug}`;

  async function copyLink() {
    await navigator.clipboard.writeText(inviteUrl);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="ghost">
          <MoreHorizontal />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={copyLink}>
          <Copy />
          Copy link
        </DropdownMenuItem>
        <OwnerInviteFormSheet
          invite={invite}
          loading={mutations.updateLoading}
          onSubmit={(input) => mutations.updateInvite({ invite, input })}
        >
          <DropdownMenuItem onSelect={(event) => event.preventDefault()}>
            <Pencil />
            Edit
          </DropdownMenuItem>
        </OwnerInviteFormSheet>
        {invite.status !== "Disabled" && invite.status !== "Claimed" ? (
          <DropdownMenuItem onClick={() => mutations.disableInvite(invite)}>
            <PowerOff />
            Disable
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
