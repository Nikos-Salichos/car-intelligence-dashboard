import React, { useState } from "react";
import { Query, reportsApi } from "../api/reports";
import { Page } from "../components/layout/Page";
import { StatisticsFilters } from "../components/statistics/StatisticsFilters";
import { StatisticsTable } from "../components/statistics/StatisticsTable";
import { Empty, Loading, Notice } from "../components/ui/Feedback";
import { Tabs } from "../components/ui/Tabs";
import { useApi } from "../hooks/useApi";
import { EMPTY_STATISTICS_FILTERS } from "../types/statistics";

type By = "model" | "seller";

/** What leaves the market, how fast, and who lists it: numbers to choose what to buy. */
export const StatisticsPage: React.FC = () => {
  const [by, setBy] = useState<By>("model");
  const [applied, setApplied] = useState(EMPTY_STATISTICS_FILTERS);

  const query: Query = { by };
  Object.entries(applied).forEach(([key, value]) => value && (query[key] = value));
  const { data, error, loading } = useApi(() => reportsApi.statistics(query), JSON.stringify(query), "Η φόρτωση των στατιστικών απέτυχε. Δοκιμάστε ξανά.");

  return (
    <Page title="Στατιστικά" intro="Ποια μοντέλα και ποιοι πωλητές έχουν τις περισσότερες αγγελίες που έφυγαν, και πόσο έμειναν. Πάτα σε μια στήλη για ταξινόμηση.">
      <Tabs label="Στατιστικά ανά" tabs={[{ id: "model", label: "Ανά μοντέλο" }, { id: "seller", label: "Ανά πωλητή" }]} value={by} onChange={setBy} />
      <StatisticsFilters initial={applied} onApply={setApplied} />
      {error && <Notice tone="danger">{error}</Notice>}
      {loading && <Loading text="Υπολογισμός στατιστικών..." />}
      {data && !loading && data.length === 0 && (
        <Empty>{by === "seller" ? "Δεν υπάρχουν ακόμα πωλητές με αυτά τα κριτήρια. Οι πωλητές καταγράφονται από τα νέα τρεξίματα του scraper." : "Δεν βρέθηκαν μοντέλα με αυτά τα κριτήρια."}</Empty>
      )}
      {data && !loading && data.length > 0 && <StatisticsTable key={by} by={by} rows={data} />}
      <p className="text-[11px] text-gray-500 max-w-4xl">
        «Έφυγε» σημαίνει ότι η αγγελία δεν υπάρχει πια στο car.gr: μπορεί να πουλήθηκε, να αποσύρθηκε ή να έληξε. Οι ημέρες μετριούνται μόνο σε όσες έφυγαν, και οι τιμές είναι ζητούμενες.
      </p>
    </Page>
  );
};

export default StatisticsPage;
