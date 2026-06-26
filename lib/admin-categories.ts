import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  iconKey: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  parentId: string | null;
  listingKind: string;
  detailSchemaKey: string;
  level: number;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type CategoryWriteValues = {
  name: string;
  slug: string;
  iconKey: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  parentId: string | null;
  listingKind: string;
  detailSchemaKey: string;
};

export const seedAdminCategories: CategoryWriteValues[] = [
  categorySeed("vehicles", "Vehicles", 10, "vehicle"),
  categorySeed("cars", "Cars", 1010, "vehicle", "vehicles"),
  categorySeed("motorcycles", "Motorcycles", 1020, "vehicle", "vehicles"),
  categorySeed("vans", "Vans", 1030, "vehicle", "vehicles"),
  categorySeed("trucks", "Trucks", 1040, "vehicle", "vehicles"),
  categorySeed("stay-spaces", "Stay & Spaces", 20, "generic_asset"),
  categorySeed("stays", "Stays", 2010, "stay", "stay-spaces"),
  categorySeed("spaces", "Spaces", 2020, "space", "stay-spaces"),
  categorySeed("parking-spaces", "Parking Spaces", 2030, "space", "stay-spaces"),
  categorySeed("storage-spaces", "Storage Spaces", 2040, "space", "stay-spaces"),
  categorySeed("event-venues", "Event Venues", 2050, "space", "stay-spaces"),
  categorySeed("electronics", "Electronics", 30, "electronics"),
  categorySeed("cameras", "Cameras", 3010, "electronics", "electronics"),
  categorySeed("phones-tablets", "Phones & Tablets", 3020, "electronics", "electronics"),
  categorySeed("computers-laptops", "Computers & Laptops", 3030, "electronics", "electronics"),
  categorySeed("audio-equipment", "Audio Equipment", 3040, "electronics", "electronics"),
  categorySeed("gaming-consoles", "Gaming Consoles", 3050, "electronics", "electronics"),
  categorySeed("drones", "Drones", 3060, "electronics", "electronics"),
  categorySeed("outdoor-gears", "Outdoor Gears", 40, "generic_asset"),
  categorySeed("camping-gear", "Camping Gear", 4010, "generic_asset", "outdoor-gears"),
  categorySeed("hiking-gear", "Hiking Gear", 4020, "generic_asset", "outdoor-gears"),
  categorySeed("sports-equipment", "Sports Equipment", 4030, "generic_asset", "outdoor-gears"),
  categorySeed("bikes-scooters", "Bikes & Scooters", 4040, "generic_asset", "outdoor-gears"),
  categorySeed("water-sports", "Water Sports", 4050, "generic_asset", "outdoor-gears"),
  categorySeed("hobbies", "Hobbies", 50, "generic_asset"),
  categorySeed("musical-instruments", "Musical Instruments", 5010, "generic_asset", "hobbies"),
  categorySeed("arts-crafts", "Arts & Crafts", 5020, "generic_asset", "hobbies"),
  categorySeed("board-games", "Board Games", 5030, "generic_asset", "hobbies"),
  categorySeed("collectibles", "Collectibles", 5040, "generic_asset", "hobbies"),
  categorySeed("fitness-gear", "Fitness Gear", 5050, "generic_asset", "hobbies"),
  categorySeed("tools-equipment", "Tools & Equipment", 60, "tool"),
  categorySeed("power-tools", "Power Tools", 6010, "tool", "tools-equipment"),
  categorySeed("hand-tools", "Hand Tools", 6020, "tool", "tools-equipment"),
  categorySeed("garden-tools", "Garden Tools", 6030, "tool", "tools-equipment"),
  categorySeed("ladders", "Ladders", 6040, "tool", "tools-equipment"),
  categorySeed("cleaning-equipment", "Cleaning Equipment", 6050, "tool", "tools-equipment"),
  categorySeed("fashion", "Fashion", 70, "clothing"),
  categorySeed("clothing", "Clothing", 7010, "clothing", "fashion"),
  categorySeed("shoes", "Shoes", 7020, "clothing", "fashion"),
  categorySeed("bags-accessories", "Bags & Accessories", 7030, "generic_asset", "fashion"),
  categorySeed("jewelry-accessories", "Jewelry & Accessories", 7040, "generic_asset", "fashion"),
  categorySeed("party-events", "Party & Events", 80, "party_event"),
  categorySeed("party-supplies", "Party Supplies", 8010, "party_event", "party-events"),
  categorySeed("tables-chairs", "Tables & Chairs", 8020, "party_event", "party-events"),
  categorySeed("sound-lighting", "Sound & Lighting", 8030, "party_event", "party-events"),
  categorySeed("photo-booth-equipment", "Photo Booth Equipment", 8040, "party_event", "party-events"),
  categorySeed("costumes", "Costumes", 8050, "clothing", "party-events"),
  categorySeed("books-learning", "Books & Learning", 90, "generic_asset"),
  categorySeed("books", "Books", 9010, "generic_asset", "books-learning"),
  categorySeed("textbooks", "Textbooks", 9020, "generic_asset", "books-learning"),
  categorySeed("learning-materials", "Learning Materials", 9030, "generic_asset", "books-learning"),
  categorySeed("school-supplies", "School Supplies", 9040, "generic_asset", "books-learning"),
  categorySeed("others", "Others", 100, "generic_asset"),
  categorySeed("home-appliances", "Home Appliances", 10010, "generic_asset", "others"),
  categorySeed("baby-kids", "Baby & Kids", 10020, "generic_asset", "others"),
  categorySeed("pet-supplies", "Pet Supplies", 10030, "generic_asset", "others"),
  categorySeed("miscellaneous", "Miscellaneous", 10040, "generic_asset", "others"),
];

export function mapAdminCategory(
  snapshot: QueryDocumentSnapshot<DocumentData>,
): AdminCategory {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    name: asString(data.name) ?? snapshot.id,
    slug: asString(data.slug) ?? snapshot.id,
    iconKey: asString(data.iconKey) ?? "default",
    imageUrl: asString(data.imageUrl),
    sortOrder: asNumber(data.sortOrder) ?? 0,
    isActive: data.isActive === true,
    isFeatured: data.isFeatured === true,
    parentId: asString(data.parentId),
    listingKind:
      asString(data.listingKind) ?? fallbackCategorySchema(snapshot.id),
    detailSchemaKey:
      asString(data.detailSchemaKey) ?? fallbackCategorySchema(snapshot.id),
    level: asNumber(data.level) ?? 1,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export function buildCategorySearchText(category: AdminCategory) {
  return [
    category.id,
    category.name,
    category.slug,
    category.iconKey,
    category.parentId,
    category.isActive ? "active" : "inactive",
    category.isFeatured ? "featured" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function formatCategoryDate(value: Date | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(value);
}

export function getCategoryParentName(
  category: AdminCategory,
  categories: AdminCategory[],
) {
  if (!category.parentId) return "Parent";
  return (
    categories.find((item) => item.id === category.parentId)?.name ??
    category.parentId
  );
}

export function normalizeCategorySlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function categorySeed(
  slug: string,
  name: string,
  sortOrder: number,
  schemaKey: string,
  parentId: string | null = null,
): CategoryWriteValues {
  return {
    iconKey: slug,
    imageUrl: null,
    isActive: true,
    isFeatured: false,
    listingKind: schemaKey,
    detailSchemaKey: schemaKey,
    name,
    parentId,
    slug,
    sortOrder,
  };
}

function asString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function fallbackCategorySchema(value: string) {
  const text = value.trim().toLowerCase();
  if (/stay|house|apartment|condo|room/.test(text)) return "stay";
  if (/space|studio|parking|storage/.test(text)) return "space";
  if (/vehicle|car/.test(text)) return "vehicle";
  if (/tool/.test(text)) return "tool";
  if (/electronics|camera|drone/.test(text)) return "electronics";
  if (/party|event/.test(text)) return "party_event";
  if (/clothing|apparel/.test(text)) return "clothing";
  return "generic_asset";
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
