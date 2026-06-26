import type { Metadata } from "next";

import { EarlyAccessContent } from "@/components/early-access/early-access-content";

export const metadata: Metadata = {
  title: "Early Access | Lend",
  description:
    "Join the Lend early access list for updates on rentals for items, " +
    "vehicles, stays, and spaces.",
};

export default function EarlyAccessPage() {
  return <EarlyAccessContent />;
}
