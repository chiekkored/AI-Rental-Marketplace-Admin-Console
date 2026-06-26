"use client";

import * as React from "react";
import { CheckCircle2, Copy, ExternalLink, ShieldCheck, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { resolveOwnerInvite, recordOwnerInviteOpen, type PublicOwnerInvite } from "@/lib/owner-invites";

type OwnerInviteLandingPageProps = {
  slug: string;
};

export function OwnerInviteLandingPage({ slug }: OwnerInviteLandingPageProps) {
  const [invite, setInvite] = React.useState<PublicOwnerInvite | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    async function loadInvite() {
      setLoading(true);
      setError(null);
      try {
        const nextInvite = await resolveOwnerInvite(slug);
        if (!active) return;
        setInvite(nextInvite);
        if (nextInvite) {
          void recordOwnerInviteOpen(slug).catch((recordError) => {
            console.error("[owner-invite] record open failed", recordError);
          });
        }
      } catch (nextError) {
        console.error("[owner-invite] resolve failed", nextError);
        if (active) {
          setError("Unable to load this invite.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadInvite();
    return () => {
      active = false;
    };
  }, [slug]);

  async function copyCode() {
    if (!invite?.code) return;
    await navigator.clipboard.writeText(invite.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  if (loading) {
    return <InviteShell title="Loading invite..." description="Please wait while we check this invite." />;
  }

  if (error || !invite) {
    return (
      <InviteShell
        title="Invite unavailable"
        description="This invite may be expired, disabled, or no longer available."
      />
    );
  }

  const appLink = `lend://invite/${encodeURIComponent(invite.slug)}?code=${encodeURIComponent(invite.code)}`;

  return (
    <main className="min-h-screen bg-background px-6 py-10 text-foreground sm:px-8">
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <section className="space-y-5 rounded-3xl bg-accent px-6 py-8 sm:px-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-sm font-medium text-primary">
            <Sparkles className="size-4" />
            Founding Owner Invite
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
              {invite.displayName}, you’re invited to become a Founding Owner on Lend.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Lend is inviting selected owners first so renters can discover real listings when public marketing starts.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={appLink}>Open Lend</a>
            </Button>
            <Button onClick={copyCode} size="lg" variant="outline">
              <Copy />
              {copied ? "Copied" : "Copy invite code"}
            </Button>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card>
            <CardHeader>
              <CardTitle>Your invite perks</CardTitle>
              <CardDescription>Perks apply after your invite is claimed and your first real listing is approved.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {invite.perks.map((perk) => (
                  <li className="flex gap-3" key={perk}>
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Invite code</CardTitle>
              <CardDescription>Use this code during signup if it is not applied automatically.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <button
                className="w-full rounded-md bg-accent px-4 py-4 text-center font-mono text-2xl font-semibold tracking-wide"
                onClick={copyCode}
                type="button"
              >
                {invite.code}
              </button>
              <div className="space-y-2 text-sm text-muted-foreground">
                {invite.targetLocation ? <p>Location: {invite.targetLocation}</p> : null}
                {invite.targetCategory ? <p>Category: {invite.targetCategory}</p> : null}
              </div>
              <div className="grid gap-2">
                <Button asChild variant="secondary">
                  <a href="https://apps.apple.com/" rel="noreferrer" target="_blank">
                    App Store
                    <ExternalLink />
                  </a>
                </Button>
                <Button asChild variant="secondary">
                  <a href="https://play.google.com/store" rel="noreferrer" target="_blank">
                    Google Play
                    <ExternalLink />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" />
              Verification note
            </CardTitle>
          </CardHeader>
          <CardContent className="leading-7 text-muted-foreground">
            This invite does not automatically verify a business. You can start as an individual owner, then submit
            business registration later if you want Lend to display a verified business profile.
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

function InviteShell({
  description,
  title,
}: {
  description: string;
  title: string;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-10 text-foreground">
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
      </Card>
    </main>
  );
}
