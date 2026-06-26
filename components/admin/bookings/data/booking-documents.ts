"use client";

import { httpsCallable } from "firebase/functions";

import {
  getFirebaseFunctions,
  hasFirebaseConfig,
  missingFirebaseConfig,
} from "@/lib/firebase";

export const bookingDocumentTypes = ["receipt", "earnings"] as const;

export type BookingDocumentType = (typeof bookingDocumentTypes)[number];

type BookingDocumentResponse = {
  contentBase64?: unknown;
  contentType?: unknown;
  fileName?: unknown;
};

export type BookingDocumentDownload = {
  blob: Blob;
  fileName: string;
};

export async function fetchBookingDocument({
  bookingId,
  documentType,
}: {
  bookingId: string;
  documentType: BookingDocumentType;
}): Promise<BookingDocumentDownload> {
  if (!hasFirebaseConfig) {
    throw new Error(
      `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`,
    );
  }

  const callable = httpsCallable(getFirebaseFunctions(), "getBookingDocument");
  const result = await callable({ bookingId, documentType });
  const data = result.data as BookingDocumentResponse;
  const contentBase64 = data.contentBase64;

  if (typeof contentBase64 !== "string" || !contentBase64.trim()) {
    throw new Error("Booking document content was not returned.");
  }

  return {
    blob: base64ToBlob(
      contentBase64,
      typeof data.contentType === "string" && data.contentType.trim()
        ? data.contentType
        : "application/pdf",
    ),
    fileName:
      typeof data.fileName === "string" && data.fileName.trim()
        ? data.fileName.trim()
        : `lend-${documentType}-${bookingId}.pdf`,
  };
}

function base64ToBlob(base64: string, contentType: string) {
  const byteCharacters = window.atob(base64);
  const byteArrays: ArrayBuffer[] = [];
  const sliceSize = 1024;

  for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
    const slice = byteCharacters.slice(offset, offset + sliceSize);
    const buffer = new ArrayBuffer(slice.length);
    const bytes = new Uint8Array(buffer);

    for (let index = 0; index < slice.length; index += 1) {
      bytes[index] = slice.charCodeAt(index);
    }

    byteArrays.push(buffer);
  }

  return new Blob(byteArrays, { type: contentType });
}
