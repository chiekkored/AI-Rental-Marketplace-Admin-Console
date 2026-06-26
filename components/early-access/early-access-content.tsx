"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, Loader2, Mail, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toast } from "@/components/ui/toast";
import {
  EARLY_ACCESS_LIMITS,
  createEarlyAccessSignup,
} from "@/lib/early-access";

type ToastState = {
  message: string;
  title: string;
  variant: "success" | "error";
};

export function EarlyAccessContent() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateEmail(email);

    if (validationError) {
      setToast({
        title: "Check your email",
        message: validationError,
        variant: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      await createEarlyAccessSignup({ email });
      setEmail("");
      setToast({
        title: "You are on the list",
        message: "We will email you when Lend early access is ready.",
        variant: "success",
      });
    } catch (error) {
      console.error("[early-access] signup failed", error);
      setToast({
        title: "Unable to join",
        message: "Please try again in a moment.",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fffdf8] text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 py-8 sm:px-8 lg:px-10">
        <nav className="flex items-center justify-between gap-4 text-sm">
          <Link className="font-semibold text-foreground" href="/">
            Lend
          </Link>
          <Button asChild size="sm" variant="ghost">
            <Link href="/">
              <ArrowLeft aria-hidden="true" />
              Back home
            </Link>
          </Button>
        </nav>

        <section className="flex flex-1 items-center py-16">
          <div className="grid w-full gap-10 lg:grid-cols-[1fr_420px] lg:items-center">
            <div>
              <p
                className={[
                  "inline-flex items-center gap-2 rounded-full border",
                  "border-primary/20 bg-primary/10 px-4 py-2 text-sm",
                  "font-medium text-primary",
                ].join(" ")}
              >
                <Mail aria-hidden="true" className="size-4" />
                Early access
              </p>
              <h1 className="mt-7 max-w-3xl text-5xl font-semibold tracking-normal text-foreground sm:text-6xl">
                Be first to try Lend.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
                Join the early access list for Lend, a peer-to-peer rental
                marketplace for items, vehicles, stays, and spaces nearby. We
                will send launch updates to your email.
              </p>
              <p className="mt-4 text-sm font-medium text-foreground">
                Built for rentals, not loans or financing.
              </p>
            </div>

            <form
              className="rounded-md border border-border bg-card p-6 shadow-sm"
              onSubmit={onSubmit}
            >
              <div className="space-y-2">
                <Label htmlFor="early-access-email">Email address</Label>
                <Input
                  autoComplete="email"
                  id="early-access-email"
                  maxLength={EARLY_ACCESS_LIMITS.email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  type="email"
                  value={email}
                />
              </div>
              <Button
                className="mt-5 w-full"
                disabled={submitting}
                type="submit"
              >
                {submitting ? <Loader2 className="animate-spin" /> : <Send />}
                Join early access
              </Button>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                We will only use this email for Lend launch and early-access
                updates.
              </p>
            </form>
          </div>
        </section>
      </div>

      {toast ? (
        <Toast
          message={toast.message}
          onDismiss={() => setToast(null)}
          title={toast.title}
          variant={toast.variant}
        />
      ) : null}
    </main>
  );
}

function validateEmail(value: string) {
  const email = value.trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email address.";
  }

  if (email.length > EARLY_ACCESS_LIMITS.email) {
    return "Email is too long.";
  }

  return null;
}
