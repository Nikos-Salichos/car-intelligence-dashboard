import React, { useState } from "react";
import { reportsApi } from "../../api/reports";
import { useApi } from "../../hooks/useApi";
import { DataTable } from "../ui/DataTable";
import { Empty, Loading, Notice } from "../ui/Feedback";
import { Pagination } from "../ui/Pagination";
import { COLUMNS } from "./columns";
import { OpportunityFilterForm } from "./OpportunityFilterForm";
import { buildQuery } from "./query";
import { DEFAULT_FILTERS, OpportunityDto, OpportunityFilters, Sort } from "../../types/opportunities";

/** The one list of listings: filters, sorting and paging. */
export const OpportunityList: React.FC<{ initial?: Partial<OpportunityFilters> }> = ({ initial }) => {
  const [draft, setDraft] = useState<OpportunityFilters>({ ...DEFAULT_FILTERS, ...initial });
  const [applied, setApplied] = useState(draft);
  const [sort, setSort] = useState<Sort | null>(null);
  const [page, setPage] = useState(1);

  const view = applied.dealers ? "flip" : "all"; // columns follow the applied filters, not the draft
  const query = buildQuery(applied, sort, page);
  const { data, error, loading } = useApi(() => reportsApi.opportunities(query), JSON.stringify(query), "Η φόρτωση των αγγελιών απέτυχε. Δοκιμάστε ξανά.");

  // "Εφαρμογή" applies the draft; a quick choice passes its own filters and applies them at once.
  const apply = (next: OpportunityFilters = draft) => {
    setDraft(next);
    setApplied(next);
    setPage(1);
  };

  // A click on a header: first descending (best first), second ascending, third back to the default ranking (net margin).
  const toggleSort = (key: string) => {
    setPage(1);
    setSort((s) => (s?.key !== key ? { key, dir: "desc" } : s.dir === "desc" ? { key, dir: "asc" } : null));
  };

  return (
    <div className="flex flex-col gap-4">
      <OpportunityFilterForm value={draft} onChange={setDraft} onApply={apply} />
      {error && <Notice tone="danger">{error}</Notice>}
      {loading && <Loading text="Αναζήτηση αγγελιών..." />}
      {data && !loading && (
        <>
          {data.items.length === 0 ? (
            <Empty>Δεν βρέθηκαν αγγελίες με αυτά τα κριτήρια.</Empty>
          ) : (
            <DataTable<OpportunityDto> columns={COLUMNS[view]} rows={data.items} rowKey={(o) => o.listingId} sort={sort} onSort={toggleSort} caption="Αγγελίες" />
          )}
          {data.total > 0 && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPage={setPage} />}
        </>
      )}
    </div>
  );
};
