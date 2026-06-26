import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin, PackageSearch, Smartphone } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  formatListingLocation,
  formatListingPrice,
  getListingSharePreview,
  type ListingSharePreview,
} from "@/lib/listing-share";

type ListingSharePageProps = {
  params: Promise<{
    code: string;
  }>;
};

export async function generateMetadata({ params }: ListingSharePageProps): Promise<Metadata> {
  const { code } = await params;
  const data = await getListingSharePreview(code);
  const listing = data?.listing;

  if (!listing) {
    return {
      title: "Listing unavailable | Lend",
      description: "This Lend listing is unavailable or the share link has expired.",
    };
  }

  return {
    title: `${listing.title} | Lend`,
    description: listing.description || "View this rental listing on Lend.",
    openGraph: {
      description: listing.description || "View this rental listing on Lend.",
      images: listing.imageUrl ? [{ url: listing.imageUrl }] : undefined,
      title: `${listing.title} | Lend`,
      type: "website",
    },
    twitter: {
      card: listing.imageUrl ? "summary_large_image" : "summary",
      description: listing.description || "View this rental listing on Lend.",
      images: listing.imageUrl ? [listing.imageUrl] : undefined,
      title: `${listing.title} | Lend`,
    },
  };
}

export default async function ListingSharePage({ params }: ListingSharePageProps) {
  const { code } = await params;
  const data = await getListingSharePreview(code);
  const listing = data?.listing;

  if (!listing) {
    return <UnavailableListing />;
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/70 bg-background/95">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-5 sm:px-8">
          <Link aria-label="Lend home" className="inline-flex items-center" href="/">
            <Image alt="Lend" className="h-8 w-auto" height={40} priority src="/logo.svg" width={90} />
          </Link>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-6 sm:gap-8 sm:px-8 sm:py-10 md:min-h-[calc(100svh-4rem)] md:grid-cols-[minmax(0,1.08fr)_minmax(320px,0.92fr)] md:items-center md:py-12">
        <ListingImage listing={listing} />
        <article className="space-y-6 sm:space-y-7">
          <div className="space-y-3 sm:space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-normal text-primary sm:text-sm">
                {listing.categoryName || "Lend listing"}
              </p>
              <h1 className="text-3xl font-semibold leading-tight tracking-normal text-foreground sm:text-4xl md:text-5xl">
                {listing.title}
              </h1>
            </div>

            <p className="text-xl font-semibold text-primary sm:text-2xl">{formatListingPrice(listing)}</p>
            <div className="flex items-start gap-2 text-sm leading-6 text-muted-foreground sm:text-base">
              <MapPin className="mt-1 size-4 shrink-0 text-primary" />
              <span>{formatListingLocation(listing) || "Location available in app"}</span>
            </div>
          </div>

          {listing.description ? (
            <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">{listing.description}</p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild className="h-12 w-full rounded-md px-5 text-sm font-semibold sm:w-auto">
              <a href={data?.url ?? `/l/${code}`}>
                <Smartphone aria-hidden="true" />
                Open in Lend
              </a>
            </Button>
            <Button
              asChild
              className="h-12 w-full rounded-md px-5 text-sm font-semibold sm:w-auto"
              variant="outline"
            >
              <Link href="/">
                <ExternalLink aria-hidden="true" />
                Learn about Lend
              </Link>
            </Button>
          </div>
        </article>
      </section>
    </main>
  );
}

function ListingImage({ listing }: { listing: ListingSharePreview }) {
  if (!listing.imageUrl) {
    return (
      <div className="flex aspect-[4/3] max-h-[48svh] w-full items-center justify-center rounded-md bg-accent md:max-h-none">
        <PackageSearch className="size-14 text-muted-foreground" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={listing.title}
      className="aspect-[4/3] max-h-[48svh] w-full rounded-md bg-accent object-cover md:max-h-none"
      src={listing.imageUrl}
    />
  );
}

function UnavailableListing() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
      <section className="max-w-md space-y-5 text-center">
        <PackageSearch className="mx-auto size-12 text-primary" />
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-normal">Listing unavailable</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            This shared listing may have been removed, hidden, or made unavailable.
          </p>
        </div>
        <Link
          className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          href="/"
        >
          Go to Lend
        </Link>
      </section>
    </main>
  );
}
