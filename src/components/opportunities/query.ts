import { Query } from "../../api/reports";
import { OpportunityFilters, Sort } from "../../types/opportunities";

export const PAGE_SIZE = 50;

/** Only the settings the chosen view understands are sent, and empty inputs are not sent at all. */
export const buildQuery = (f: OpportunityFilters, sort: Sort | null, page: number): Query => {
  const q: Query = { view: f.dealers ? "flip" : "all", page, pageSize: PAGE_SIZE };
  const set = (key: string, value: string) => {
    const text = value.trim();
    if (text) q[key] = text;
  };

  set("brand", f.brand);
  set("model", f.model);
  set("maxPrice", f.maxPrice);
  set("minYear", f.minYear);
  set("maxMileage", f.maxMileage);
  set("fuel", f.fuel);
  set("region", f.region);
  set("minDrops", f.minDrops);
  set("costs", f.costs);
  set("minMargin", f.minMargin);

  if (f.dealers) {
    set("minComparables", f.minComparables);
    set("maxDays", f.maxDays);
  } else {
    set("seller", f.seller); // comparing with dealers is private sellers by definition
    set("minScore", f.minScore);
    q.includeSuspect = f.showSuspect;
    set("days", f.days);
    if (f.crossedBelowFair) q.crossedBelowFair = true;
  }

  if (sort) {
    q.sort = sort.key;
    q.dir = sort.dir;
  }
  return q;
};
