import { apiClient } from "./client";
import { CarDto, FairMarketPriceDto, FairMarketPriceOptions, NegotiationBriefDto } from "../types";
import { OpportunityPageDto } from "../types/opportunities";
import { SellerListingsDto, StatisticsRowDto } from "../types/statistics";

export interface Choice {
  value: string;
  count: number;
}
/** What the filters can offer: only brands, fuels and postcode areas that have active listings. */
export interface Region extends Choice {
  name: string | null; // prefecture (or town for big cities), as written in the addresses
  towns: string[];
}
export interface FilterChoices {
  brands: Choice[];
  models: (Choice & { brand: string })[];
  fuels: Choice[];
  regions: Region[];
}

export type Level = "low" | "medium" | "high";
export interface PhotoFinding {
  photo: number | null; // 1-based index into `photos`
  area: string;
  issue: string;
  severity: Level;
  confidence: Level;
  ask: string;
}
/** What Gemini saw in a listing's photos. `photos` are URL patterns with "{size}": n, m or b (576x768). */
export interface PhotoReportDto {
  summary: string;
  findings: PhotoFinding[];
  notVisible: string[];
  analyzedAt: string;
  model: string;
  photoCount: number;
  photos: string[];
}

export type Query = Record<string, string | number | boolean>;

export const reportsApi = {
  opportunities: async (params: Query): Promise<OpportunityPageDto> => (await apiClient.get("/Reports/opportunities", { params })).data,
  statistics: async (params: Query): Promise<StatisticsRowDto[]> => (await apiClient.get("/Reports/statistics", { params })).data,
  sellerListings: async (sellerId: string): Promise<SellerListingsDto> => (await apiClient.get("/Reports/statistics/seller-listings", { params: { sellerId } })).data,
  filters: async (): Promise<FilterChoices> => (await apiClient.get("/Reports/opportunities/filters")).data,
  // the first call analyses the photos, which can take up to a minute
  listingPhotos: async (listingId: string): Promise<PhotoReportDto> =>
    (await apiClient.get("/Reports/listing-photos", { params: { listingId }, timeout: 120_000 })).data,
  listingBrief: async (listingId: string): Promise<NegotiationBriefDto> => (await apiClient.get("/Reports/listing-brief", { params: { listingId } })).data,
  cars: async (): Promise<CarDto[]> => (await apiClient.get("/Reports/cars")).data,
  fairMarketPrice: async (carId: string, userMileage: number, options: FairMarketPriceOptions = {}): Promise<FairMarketPriceDto> =>
    (await apiClient.get("/Reports/fair-market-price", { params: { carId, userMileage, ...options } })).data,
};
