import type { Metadata } from "next";

import { OwnerInviteLandingPage } from "@/components/owner-invite/owner-invite-landing-page";

export const metadata: Metadata = {
  title: "Owner Invite | Lend",
  description: "Accept a personalized Founding Owner invite for Lend.",
};

export default async function InvitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <OwnerInviteLandingPage slug={slug} />;
}
