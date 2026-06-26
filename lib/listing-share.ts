import { cache } from "react";

export type ListingSharePreview = {
  id: string;
  title: string;
  description: string;
  categoryName: string;
  subcategoryName: string;
  imageUrl: string | null;
  price: {
    daily: number | null;
    weekly: number | null;
    monthly: number | null;
    currency: string;
  };
  location: {
    locality: string;
    administrativeAreaLevel1: string;
    country: string;
  };
  owner: {
    name: string;
    photoUrl: string | null;
  };
};

export type ListingShareResolveResponse = {
  code: string;
  assetId: string;
  mode: string;
  sharerId: string | null;
  url: string;
  listing?: ListingSharePreview;
};

function resolverUrl(code: string) {
  const configured =
    process.env.LISTING_SHARE_RESOLVER_URL || process.env.NEXT_PUBLIC_LISTING_SHARE_RESOLVER_URL;
  if (configured) {
    const url = new URL(configured);
    url.searchParams.set("code", code);
    return url.toString();
  }

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const region = process.env.NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION || "asia-southeast1";
  if (!projectId) {
    throw new Error("Missing listing share resolver configuration.");
  }

  return `https://${region}-${projectId}.cloudfunctions.net/resolveListingShareLinkWeb?code=${encodeURIComponent(
    code,
  )}`;
}

export const getListingSharePreview = cache(async (code: string): Promise<ListingShareResolveResponse | null> => {
  const normalizedCode = code.trim();
  if (!normalizedCode) return null;

  const response = await fetch(resolverUrl(normalizedCode), {
    cache: "no-store",
  });

  if (!response.ok) return null;

  return (await response.json()) as ListingShareResolveResponse;
});

export function formatListingLocation(listing: ListingSharePreview) {
  return [listing.location.locality, listing.location.administrativeAreaLevel1, listing.location.country]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

export function formatListingPrice(listing: ListingSharePreview) {
  const amount = listing.price.daily ?? listing.price.weekly ?? listing.price.monthly;
  if (amount == null) return "Price available in app";

  const cadence = listing.price.daily != null ? "day" : listing.price.weekly != null ? "week" : "month";
  const formatted = new Intl.NumberFormat("en-PH", {
    currency: listing.price.currency || "PHP",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(amount);

  return `${formatted} / ${cadence}`;
}
