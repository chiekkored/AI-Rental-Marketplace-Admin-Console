import type { Metadata } from "next";

import { PaymentReturnContent } from "./payment-return-content";

export const metadata: Metadata = {
  title: "Return to Lend",
  description: "Return to the Lend app to finish confirming your booking.",
};

export default function PaymentReturnPage() {
  return <PaymentReturnContent />;
}
