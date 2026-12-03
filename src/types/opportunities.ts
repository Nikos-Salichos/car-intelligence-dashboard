export type OpportunityView = "all" | "flip"; // "flip" = private sellers asking less than dealers
export type Confidence = "High" | "Medium" | "Low";

// One row for both views; the optional fields are filled only when they apply.
export interface OpportunityDto {
  listingId: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuelType: string;
  sellerType: string;
  addressSeller: string;
  listingUrl: string;
  fairPrice: number;
  discountPct: number; // positive = cheaper than the model expects
  confidence: Confidence;
  isSuspect: boolean;
  daysListed: number;
  priceDropCount: number;
  totalDropPct: number;
  lastDropAt: string | null;
  // all + flip
  resalePrice: number | null;
  costs: number | null;
  netMargin: number | null;
  roiPct: number | null;
  // all, "just fell below the fair price"
  crossedBelowFair: boolean;
  previousPrice: number | null;
  // flip
  referenceCount: number | null;
  referenceMedian: number | null;
}

export interface OpportunityPageDto {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  items: OpportunityDto[];
}

export type SortDirection = "asc" | "desc";
export interface Sort {
  key: string;
  dir: SortDirection;
}

// What the filter form edits. Strings, because that is what inputs hold; empty = not set.
export interface OpportunityFilters {
  brand: string;
  model: string; // model names without the year, several separated by commas
  maxPrice: string;
  minYear: string;
  maxMileage: string;
  fuel: string;
  region: string; // first two digits of the postcode
  seller: string; // "", "Dealer", "Private"
  minDrops: string; // least price drops; empty = no limit
  costs: string;
  minMargin: string; // empty = the server default (no limit; private-under-dealers: 300)
  showSuspect: boolean;
  // not used when comparing private sellers with dealers
  minScore: string;
  days: string; // published in the last N days; empty = any age
  crossedBelowFair: boolean;
  // private sellers under dealers
  dealers: boolean;
  minComparables: string;
  maxDays: string; // empty = the server default (90)
}

export const DEFAULT_FILTERS: OpportunityFilters = {
  brand: "",
  model: "",
  maxPrice: "",
  minYear: "",
  maxMileage: "",
  fuel: "",
  region: "",
  seller: "",
  minDrops: "",
  costs: "500",
  minMargin: "",
  showSuspect: true,
  minScore: "",
  days: "",
  crossedBelowFair: false,
  dealers: false,
  minComparables: "3",
  maxDays: "",
};

// Quick choices: each one sets the same keys, so choosing one undoes the previous.
const NONE: Partial<OpportunityFilters> = { days: "", crossedBelowFair: false, minMargin: "", showSuspect: true, minDrops: "", dealers: false };
export const PRESETS: Record<"everything" | "fresh" | "crossed" | "dropped" | "dealers", Partial<OpportunityFilters>> = {
  everything: NONE,
  fresh: { ...NONE, days: "2", minMargin: "300", showSuspect: false },
  crossed: { ...NONE, days: "7", crossedBelowFair: true, showSuspect: false },
  dropped: { ...NONE, minDrops: "1" },
  dealers: { ...NONE, dealers: true },
};
