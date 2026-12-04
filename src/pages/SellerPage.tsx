import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { reportsApi } from "../api/reports";
import { Page } from "../components/layout/Page";
import { SellerListings } from "../components/statistics/SellerListings";
import { Loading, Notice } from "../components/ui/Feedback";
import { Tabs } from "../components/ui/Tabs";
import { useApi } from "../hooks/useApi";
import { sellerLabel } from "../utils/labels";

/** Everything we have of one seller: what is for sale now and what has left. */
export const SellerPage: React.FC = () => {
  const { sellerId = "" } = useParams();
  const [show, setShow] = useState<"active" | "gone">("active");
  const { data, error, loading } = useApi(() => reportsApi.sellerListings(sellerId), sellerId, "Η φόρτωση των αγγελιών του πωλητή απέτυχε.");
  const rows = (data?.listings ?? []).filter((l) => l.isActive === (show === "active"));
  const active = data?.listings.filter((l) => l.isActive).length ?? 0;

  return (
    <Page>
      <Link to="/statistics" className="text-xs text-blue-400 hover:text-blue-300">← Στατιστικά</Link>
      {error && <Notice tone="danger">{error}</Notice>}
      {loading && <Loading text="Φόρτωση αγγελιών..." />}
      {data && !loading && (
        <>
          <h1 className="text-lg font-bold text-white">{data.sellerName ?? `${sellerLabel(data.sellerType)} #${data.sellerId}`}</h1>
          <Tabs
            label="Αγγελίες του πωλητή"
            tabs={[
              { id: "active", label: `Ενεργές (${active})` },
              { id: "gone", label: `Έφυγαν (${data.listings.length - active})` },
            ]}
            value={show}
            onChange={setShow}
          />
          <SellerListings rows={rows} active={show === "active"} />
        </>
      )}
    </Page>
  );
};

export default SellerPage;
