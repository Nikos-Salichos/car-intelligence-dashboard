/** One model or one seller. "Gone" = the listing left car.gr: sold, withdrawn or expired. */
export interface StatisticsRowDto {
  brand: string; // by seller: the brand they list most
  model: string; // by model only
  sellerId: string; // by seller only
  sellerName: string | null; // dealers only
  sellerType: string;
  town: string | null;
  active: number;
  gone: number;
  gonePct: number;
  medianDays: number | null;
  medianPrice: number;
}

export const EMPTY_STATISTICS_FILTERS = { brand: "", fuel: "", region: "", sellerType: "", minYear: "", maxPrice: "", days: "" };
export type StatisticsFiltersValue = typeof EMPTY_STATISTICS_FILTERS;
