import React from "react";
import { SellerListingDto } from "../../types/statistics";
import { days, eur, km } from "../../utils/format";
import { fuelLabel } from "../../utils/labels";
import { LinkButton } from "../ui/Button";
import { Column, DataTable } from "../ui/DataTable";
import { Empty } from "../ui/Feedback";

type Col = Column<SellerListingDto>;

const car: Col = {
  key: "car",
  header: "Αυτοκίνητο",
  card: "title",
  render: (l) => (
    <>
      <div className="font-bold text-gray-100">{l.brand} {l.model}</div>
      <div className="text-[11px] text-gray-500">{fuelLabel(l.fuelType)}</div>
    </>
  ),
};
const common: Col[] = [
  { key: "price", header: "Τιμή", render: (l) => <span className="font-semibold text-gray-100">{eur(l.price)}</span> },
  { key: "mileage", header: "Χιλιόμετρα", render: (l) => km(l.mileage) },
];
const link: Col = { key: "link", header: "", render: (l) => <LinkButton href={l.listingUrl} variant="ghost">car.gr ↗</LinkButton> };

const ACTIVE: Col[] = [
  car,
  ...common,
  { key: "days", header: "Στην αγορά", render: (l) => days(l.days) },
  { key: "brief", header: "", render: (l) => <LinkButton to={`/brief/${l.listingId}`} newTab>Φάκελος</LinkButton> },
  link,
];
const GONE: Col[] = [car, ...common, { key: "days", header: "Έμεινε", render: (l) => days(l.days) }]; // its car.gr page is gone with it

export const SellerListings: React.FC<{ rows: SellerListingDto[]; active: boolean }> = ({ rows, active }) =>
  rows.length === 0 ? (
    <Empty>{active ? "Δεν έχει ενεργές αγγελίες." : "Δεν έχει φύγει ακόμα καμία αγγελία του."}</Empty>
  ) : (
    <DataTable columns={active ? ACTIVE : GONE} rows={rows} rowKey={(l) => l.listingId} caption={active ? "Ενεργές αγγελίες" : "Αγγελίες που έφυγαν"} />
  );
