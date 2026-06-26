"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import {
  Clock3,
  HelpCircle,
  Loader2,
  Lock,
  Mail,
  MessageSquareText,
  Send,
} from "lucide-react";

import { Toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CONTACT_MESSAGE_LIMITS,
  createContactMessage,
} from "@/lib/contact-messages";

type ContactFormState = {
  email: string;
  message: string;
  name: string;
  subject: string;
};

type ToastState = {
  message: string;
  title: string;
  variant: "success" | "error";
};

const supportEmail = "chiekkored@gmail.com";
const privacyEmail = "chiekkored@gmail.com";

const initialFormState: ContactFormState = {
  email: "",
  message: "",
  name: "",
  subject: "",
};

const contactDetails = [
  {
    title: "General support",
    description: "Accounts, bookings, listings, payments, and app questions.",
    href: `mailto:${supportEmail}?subject=Lend%20support%20request`,
    icon: Mail,
  },
  {
    title: "Privacy requests",
    description: "Personal data access, correction, deletion, or objections.",
    href: `mailto:${privacyEmail}?subject=Lend%20privacy%20request`,
    icon: Lock,
  },
  {
    title: "Help Center",
    description: "Browse common answers before sending a support request.",
    href: "/help-center",
    icon: HelpCircle,
  },
] as const;

export function ContactUsContent() {
  const [form, setForm] = useState<ContactFormState>(initialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const messageCharactersRemaining = useMemo(
    () => CONTACT_MESSAGE_LIMITS.message - form.message.length,
    [form.message.length],
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateContactForm(form);

    if (validationError) {
      setToast({
        title: "Check the form",
        message: validationError,
        variant: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      await createContactMessage(form);
      setForm(initialFormState);
      setToast({
        title: "Message sent",
        message: "Thanks for contacting Lend. Our support team will review your message.",
        variant: "success",
      });
    } catch (error) {
      console.error("[contact-us] failed to submit contact message", error);
      setToast({
        title: "Unable to send message",
        message: "Please try again or email support directly.",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function updateField(field: keyof ContactFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="min-w-0 rounded-md bg-accent px-4 py-5 sm:px-6">
          <div className="mb-6 flex items-start gap-3">
            <MessageSquareText className="mt-1 size-5 text-primary" />
            <div>
              <h2 className="text-2xl font-semibold tracking-normal text-foreground">
                Send us a message
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Include the account email or phone, booking or listing details,
                screenshots if safe to share, and the steps that caused the issue.
              </p>
            </div>
          </div>

          <form className="space-y-5" onSubmit={onSubmit}>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input
                  autoComplete="name"
                  id="contact-name"
                  maxLength={CONTACT_MESSAGE_LIMITS.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Your name"
                  value={form.name}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">Email</Label>
                <Input
                  autoComplete="email"
                  id="contact-email"
                  maxLength={CONTACT_MESSAGE_LIMITS.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="you@example.com"
                  type="email"
                  value={form.email}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-subject">Subject</Label>
              <Input
                id="contact-subject"
                maxLength={CONTACT_MESSAGE_LIMITS.subject}
                onChange={(event) => updateField("subject", event.target.value)}
                placeholder="What can we help with?"
                value={form.subject}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-message">Message</Label>
              <Textarea
                className="min-h-40 resize-y"
                id="contact-message"
                maxLength={CONTACT_MESSAGE_LIMITS.message}
                onChange={(event) => updateField("message", event.target.value)}
                placeholder="Share the details we need to understand the issue."
                value={form.message}
              />
              <p className="text-right text-xs text-muted-foreground">
                {messageCharactersRemaining} characters remaining
              </p>
            </div>

            <Button className="w-full sm:w-auto" disabled={submitting} type="submit">
              {submitting ? <Loader2 className="animate-spin" /> : <Send />}
              Send message
            </Button>
          </form>
        </section>

        <aside className="space-y-5 lg:sticky lg:top-8 lg:self-start">
          <section className="space-y-4 rounded-md bg-accent px-4 py-5">
            <div className="flex items-center gap-3">
              <Mail className="size-5 text-primary" />
              <h2 className="text-xl font-semibold tracking-normal text-foreground">
                Contact information
              </h2>
            </div>

            <div className="space-y-3">
              {contactDetails.map((detail) => (
                <Link
                  className="group flex items-start gap-3 rounded-md bg-background px-3 py-3 transition hover:bg-muted"
                  href={detail.href}
                  key={detail.title}
                >
                  <detail.icon className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-foreground">
                      {detail.title}
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                      {detail.description}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className="space-y-3 rounded-md bg-accent px-4 py-4">
            <div className="flex items-center gap-2">
              <Clock3 className="size-4 text-primary" />
              <p className="font-medium text-foreground">Support details</p>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              Email support at{" "}
              <a className="font-medium text-primary underline" href={`mailto:${supportEmail}`}>
                {supportEmail}
              </a>
              . For legal details, review the{" "}
              <Link className="font-medium text-primary underline" href="/terms-and-conditions">
                Terms and Conditions
              </Link>{" "}
              and{" "}
              <Link className="font-medium text-primary underline" href="/privacy-policy">
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </aside>
      </div>

      {toast ? (
        <Toast
          message={toast.message}
          onDismiss={() => setToast(null)}
          title={toast.title}
          variant={toast.variant}
        />
      ) : null}
    </>
  );
}

function validateContactForm(form: ContactFormState) {
  const name = form.name.trim();
  const email = form.email.trim();
  const subject = form.subject.trim();
  const message = form.message.trim();

  if (!name) {
    return "Enter your name.";
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email address.";
  }

  if (!subject) {
    return "Enter a subject.";
  }

  if (!message) {
    return "Enter your message.";
  }

  if (name.length > CONTACT_MESSAGE_LIMITS.name) {
    return "Name is too long.";
  }

  if (email.length > CONTACT_MESSAGE_LIMITS.email) {
    return "Email is too long.";
  }

  if (subject.length > CONTACT_MESSAGE_LIMITS.subject) {
    return "Subject is too long.";
  }

  if (message.length > CONTACT_MESSAGE_LIMITS.message) {
    return "Message is too long.";
  }

  return null;
}
