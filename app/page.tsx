import type { Metadata } from "next";

import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "Lend - Rent what you need. Lend what you own.",
  description:
    "Lend is a peer-to-peer rental marketplace for items, vehicles, " +
    "stays, and spaces nearby.",
};

export default function Page() {
  return <LandingPage />;
}
