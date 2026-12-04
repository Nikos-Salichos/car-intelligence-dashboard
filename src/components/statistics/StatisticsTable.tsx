import React, { useState } from "react";
import { Sort } from "../../types/opportunities";
import { StatisticsRowDto } from "../../types/statistics";
import { days, eur, pct } from "../../utils/format";
import { sellerLabel } from "../../utils/labels";
import { LinkButton } from "../ui/Button";
import { Column, DataTable } from "../ui/DataTable";

const SHOWN = 100;
type Col = Column<StatisticsRowDto>;
type NumberKey = "gone" | "active" | "gonePct" | "medianDays" | "medianPrice";

const num = (key: NumberKey, header: string, render: (r: StatisticsRowDto) => React.ReactNode, title?: string): Col => ({ key, header, sortable: true, title, render });

const numbers: Col[] = [
  num("gone", "Έφυγαν", (r) => <span className="font-bold text-gray-100">{r.gone}</span>),
  num("active", "Ενεργές", (r) => r.active),
  num("gonePct", "Ποσοστό που έφυγε", (r) => pct(r.gonePct)),
  num("medianDays", "Ημέρες ως την έξοδο", (r) => (r.medianDays === null ? "—" : days(r.medianDays)), "Διάμεσος από τη δημοσίευση ως την τελευταία φορά που τη είδαμε. Θέλει τουλάχιστον 5 αγγελίες που έφυγαν."),
];

const COLUMNS: Record<"model" | "seller", Col[]> = {
  model: [
    { key: "name", header: "Μοντέλο", card: "title", render: (r) => <span className="font-bold text-gray-100">{r.brand} {r.model}</span> },
    ...numbers,
    num("medianPrice", "Διάμεση τιμή", (r) => eur(r.medianPrice)),
    { key: "actions", header: "", render: (r) => <LinkButton to={`/opportunities?brand=${encodeURIComponent(r.brand)}&model=${encodeURIComponent(r.model)}`}>Αγγελίες</LinkButton> },
  ],
  seller: [
    {
      key: "name",
      header: "Πωλητής",
      card: "title",
      render: (r) => (
        <div className="whitespace-normal min-w-[180px]">
          <div className="font-bold text-gray-100">{r.sellerName ?? `${sellerLabel(r.sellerType)} #${r.sellerId}`}</div>
          <div className="text-[11px] text-gray-500">{[sellerLabel(r.sellerType), r.town, `κυρίως ${r.brand}`].filter(Boolean).join(" · ")}</div>
        </div>
      ),
    },
    ...numbers.filter((c) => c.key !== "gonePct"),
    { key: "actions", header: "", render: (r) => <LinkButton to={`/sellers/${encodeURIComponent(r.sellerId)}`} newTab>Αγγελίες</LinkButton> },
  ],
};

/** The rows arrive complete, so sorting happens here. Rows without a value go last either way. */
export const StatisticsTable: React.FC<{ by: "model" | "seller"; rows: StatisticsRowDto[] }> = ({ by, rows }) => {
  const [sort, setSort] = useState<Sort>({ key: "gone", dir: "desc" });
  // until something has left, the columns about leaving would only show zeros and dashes
  const anyGone = rows.some((r) => r.gone > 0);
  const columns = anyGone ? COLUMNS[by] : COLUMNS[by].filter((c) => !["gone", "gonePct", "medianDays"].includes(c.key));
  const key = sort.key as NumberKey;
  const sorted = [...rows].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
    return sort.dir === "asc" ? x - y : y - x;
  });

  return (
    <>
      {!anyGone && <p className="text-xs text-gray-400">Δεν έχει φύγει ακόμα καμία από αυτές τις αγγελίες. Οι σχετικές στήλες θα εμφανιστούν μετά τα επόμενα τρεξίματα του scraper.</p>}
      <DataTable
        columns={columns}
        rows={sorted.slice(0, SHOWN)}
        rowKey={(r) => r.sellerId || `${r.brand}|${r.model}`}
        sort={sort}
        onSort={(k) => setSort((s) => ({ key: k, dir: s.key === k && s.dir === "desc" ? "asc" : "desc" }))}
        caption={by === "model" ? "Στατιστικά ανά μοντέλο" : "Στατιστικά ανά πωλητή"}
      />
      {rows.length > SHOWN && <p className="text-[11px] text-gray-500">Εμφανίζονται οι πρώτες {SHOWN} από {rows.length}.</p>}
    </>
  );
};
