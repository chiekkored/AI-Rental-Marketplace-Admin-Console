"use client";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  type DocumentData,
  type DocumentSnapshot,
  type QuerySnapshot,
} from "firebase/firestore";

import {
  getFirebaseFirestore,
  hasFirebaseConfig,
  missingFirebaseConfig,
} from "@/lib/firebase";

export type DashboardMetrics = {
  activeBookings: number;
  activeListings: number;
  grossPaymentVolumeMonth: number;
  monthKey: string;
  netLendRevenueMonth: number;
  pendingApprovals: number;
  pendingCancellations: number;
  pendingDamage: number;
  pendingReports: number;
  rentalGmvMonth: number;
  totalUsers: number;
  updatedAt: Date | null;
};

export type DashboardRevenueMonth = {
  bookingCount: number;
  grossPaymentVolume: number;
  label: string;
  monthKey: string;
  netLendRevenue: number;
  rentalGmv: number;
};

export type DashboardCategoryActivity = {
  bookingCount: number;
  categoryName: string;
  rentalGmv: number;
};

export type DashboardActivity = {
  entityId: string;
  href: string | null;
  id: string;
  occurredAt: Date | null;
  status: string;
  subject: string;
  title: string;
  type: string;
};

export type DashboardData = {
  activities: DashboardActivity[];
  categories: DashboardCategoryActivity[];
  metrics: DashboardMetrics;
  revenueMonths: DashboardRevenueMonth[];
};

export const dashboardQueryKeys = {
  root: ["admin", "dashboard"] as const,
};

const REVENUE_MONTH_LIMIT = 6;
const ACTIVITY_LIMIT = 8;

export async function fetchDashboardData(): Promise<DashboardData> {
  assertFirebaseConfig();
  const db = getFirebaseFirestore();
  const monthKey = currentManilaMonthKey();
  const [metrics, revenue, categories, activities] = await Promise.all([
    getDoc(doc(db, "adminMetrics", "dashboard")),
    getDocs(
      query(
        collection(db, "adminMetrics", "dashboard", "revenueMonths"),
        orderBy("monthKey", "desc"),
        limit(REVENUE_MONTH_LIMIT),
      ),
    ),
    getDoc(
      doc(
        db,
        "adminMetrics",
        "dashboard",
        "categoryActivity",
        monthKey,
      ),
    ),
    getDocs(
      query(
        collection(db, "adminActivityFeed"),
        orderBy("occurredAt", "desc"),
        limit(ACTIVITY_LIMIT),
      ),
    ),
  ]);

  return {
    activities: mapActivities(activities),
    categories: mapCategories(categories),
    metrics: mapMetrics(metrics),
    revenueMonths: mapRevenueMonths(revenue),
  };
}

export function listenDashboardData({
  onError,
  onNext,
}: {
  onError: (error: Error) => void;
  onNext: (data: DashboardData) => void;
}) {
  if (!hasFirebaseConfig) {
    onError(
      new Error(
        `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}.`,
      ),
    );
    return () => {};
  }

  const db = getFirebaseFirestore();
  const monthKey = currentManilaMonthKey();
  let current: DashboardData = {
    activities: [],
    categories: [],
    metrics: emptyMetrics(monthKey),
    revenueMonths: [],
  };
  const emit = (patch: Partial<DashboardData>) => {
    current = { ...current, ...patch };
    onNext(current);
  };
  const handleError = (error: Error) => onError(error);
  const unsubscribes = [
    onSnapshot(
      doc(db, "adminMetrics", "dashboard"),
      (snapshot) => emit({ metrics: mapMetrics(snapshot) }),
      handleError,
    ),
    onSnapshot(
      query(
        collection(db, "adminMetrics", "dashboard", "revenueMonths"),
        orderBy("monthKey", "desc"),
        limit(REVENUE_MONTH_LIMIT),
      ),
      (snapshot) => emit({ revenueMonths: mapRevenueMonths(snapshot) }),
      handleError,
    ),
    onSnapshot(
      doc(
        db,
        "adminMetrics",
        "dashboard",
        "categoryActivity",
        monthKey,
      ),
      (snapshot) => emit({ categories: mapCategories(snapshot) }),
      handleError,
    ),
    onSnapshot(
      query(
        collection(db, "adminActivityFeed"),
        orderBy("occurredAt", "desc"),
        limit(ACTIVITY_LIMIT),
      ),
      (snapshot) => emit({ activities: mapActivities(snapshot) }),
      handleError,
    ),
  ];

  return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
}

function mapMetrics(snapshot: DocumentSnapshot<DocumentData>): DashboardMetrics {
  const data = snapshot.data() ?? {};
  const currentMonthKey = currentManilaMonthKey();
  const isCurrentMonth = data.monthKey === currentMonthKey;
  return {
    activeBookings: asNumber(data.activeBookings),
    activeListings: asNumber(data.activeListings),
    grossPaymentVolumeMonth: isCurrentMonth
      ? asNumber(data.grossPaymentVolumeMonth)
      : 0,
    monthKey: currentMonthKey,
    netLendRevenueMonth: isCurrentMonth
      ? asNumber(data.netLendRevenueMonth)
      : 0,
    pendingApprovals: asNumber(data.pendingApprovals),
    pendingCancellations: asNumber(data.pendingCancellations),
    pendingDamage: asNumber(data.pendingDamage),
    pendingReports: asNumber(data.pendingReports),
    rentalGmvMonth: isCurrentMonth ? asNumber(data.rentalGmvMonth) : 0,
    totalUsers: asNumber(data.totalUsers),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapRevenueMonths(snapshot: QuerySnapshot<DocumentData>) {
  return snapshot.docs
    .map((item) => {
      const data = item.data();
      return {
        bookingCount: asNumber(data.bookingCount),
        grossPaymentVolume: asNumber(data.grossPaymentVolume),
        label: asString(data.label) ?? item.id,
        monthKey: asString(data.monthKey) ?? item.id,
        netLendRevenue: asNumber(data.netLendRevenue),
        rentalGmv: asNumber(data.rentalGmv),
      } satisfies DashboardRevenueMonth;
    })
    .sort((left, right) => left.monthKey.localeCompare(right.monthKey));
}

function mapCategories(snapshot: DocumentSnapshot<DocumentData>) {
  const raw = snapshot.data()?.categories;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return [];
  return Object.values(raw)
    .filter(
      (value): value is Record<string, unknown> =>
        typeof value === "object" && value !== null && !Array.isArray(value),
    )
    .map((value) => ({
      bookingCount: asNumber(value.bookingCount),
      categoryName: asString(value.categoryName) ?? "Uncategorized",
      rentalGmv: asNumber(value.rentalGmv),
    }))
    .sort((left, right) => right.bookingCount - left.bookingCount)
    .slice(0, 6);
}

function mapActivities(snapshot: QuerySnapshot<DocumentData>) {
  return snapshot.docs.map((item) => {
    const data = item.data();
    return {
      entityId: asString(data.entityId) ?? item.id,
      href: asString(data.href),
      id: item.id,
      occurredAt: toDate(data.occurredAt),
      status: asString(data.status) ?? "Updated",
      subject: asString(data.subject) ?? asString(data.entityId) ?? item.id,
      title: asString(data.title) ?? "Admin activity",
      type: asString(data.type) ?? "activity",
    } satisfies DashboardActivity;
  });
}

function emptyMetrics(monthKey: string): DashboardMetrics {
  return {
    activeBookings: 0,
    activeListings: 0,
    grossPaymentVolumeMonth: 0,
    monthKey,
    netLendRevenueMonth: 0,
    pendingApprovals: 0,
    pendingCancellations: 0,
    pendingDamage: 0,
    pendingReports: 0,
    rentalGmvMonth: 0,
    totalUsers: 0,
    updatedAt: null,
  };
}

function currentManilaMonthKey() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    month: "2-digit",
    timeZone: "Asia/Manila",
    year: "numeric",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  return `${year ?? "0000"}-${month ?? "00"}`;
}

function assertFirebaseConfig() {
  if (!hasFirebaseConfig) {
    throw new Error("Firebase configuration is unavailable.");
  }
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function asString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate();
  }
  return null;
}
