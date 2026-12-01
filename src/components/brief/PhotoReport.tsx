import React from "react";
import { Level, PhotoFinding, reportsApi } from "../../api/reports";
import { useApi } from "../../hooks/useApi";
import { Badge, Loading, Notice } from "../ui/Feedback";
import { Panel } from "../ui/Panel";

const SEVERITY: Record<Level, { label: string; tone: "neutral" | "warning" | "danger" }> = {
  low: { label: "Μικρό", tone: "neutral" },
  medium: { label: "Μέτριο", tone: "warning" },
  high: { label: "Σοβαρό", tone: "danger" },
};
const CONFIDENCE: Record<Level, string> = { low: "αβέβαιο", medium: "πιθανό", high: "σίγουρο" };
const RANK: Record<Level, number> = { high: 0, medium: 1, low: 2 };

const photo = (pattern: string, size: "m" | "b") => pattern.replace("{size}", size);

/** What the listing's photos show that the ad may not say. The first visit analyses them (up to a minute), later visits are instant. */
export const PhotoReport: React.FC<{ listingId: string }> = ({ listingId }) => {
  const { data, error, loading } = useApi(() => reportsApi.listingPhotos(listingId), listingId, "Η ανάλυση φωτογραφιών δεν ήταν δυνατή.");
  const findings = [...(data?.findings ?? [])].sort((a, b) => RANK[a.severity] - RANK[b.severity]);

  return (
    <Panel title="Τι δείχνουν οι φωτογραφίες">
      {loading && <Loading text="Ανάλυση φωτογραφιών… (την πρώτη φορά έως ~1 λεπτό)" />}
      {error && !loading && <Notice tone="neutral">{error}</Notice>}
      {data && !loading && (
        <>
          <p className="text-sm text-gray-200">{data.summary}</p>
          {findings.length > 0 && (
            <ul className="mt-3 space-y-2">
              {findings.map((f, i) => <Finding key={i} f={f} photos={data.photos} />)}
            </ul>
          )}
          {data.notVisible.length > 0 && (
            <p className="text-xs text-gray-400 mt-3">
              <span className="font-semibold text-gray-300">Δεν φαίνονται: </span>
              {data.notVisible.join(" · ")}
            </p>
          )}
          <p className="text-[11px] text-gray-500 mt-4">
            Αυτόματη ανάλυση {data.photoCount} φωτογραφιών από AI ({data.model}). Σημεία για έλεγχο, όχι ετυμηγορία: μπορεί να κάνει λάθος, και τη μηχανική κατάσταση δεν τη
            βλέπει. Πάντα έλεγχος από μηχανικό.
          </p>
        </>
      )}
    </Panel>
  );
};

const Finding: React.FC<{ f: PhotoFinding; photos: string[] }> = ({ f, photos }) => {
  const src = f.photo ? photos[f.photo - 1] : undefined;
  return (
    <li className="flex gap-3 border-t border-gray-800 pt-2">
      {src && (
        <a href={photo(src, "b")} target="_blank" rel="noopener noreferrer" className="shrink-0" title={`Φωτογραφία ${f.photo}`}>
          <img src={photo(src, "m")} alt={`Φωτογραφία ${f.photo}: ${f.area}`} loading="lazy" className="w-20 h-16 object-cover rounded border border-gray-800" />
        </a>
      )}
      <div className="text-sm min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={SEVERITY[f.severity].tone}>{SEVERITY[f.severity].label}</Badge>
          <span className="font-semibold text-gray-100">{f.area}</span>
          <span className="text-[11px] text-gray-500">({CONFIDENCE[f.confidence]})</span>
        </div>
        <div className="text-gray-300 mt-0.5">{f.issue}</div>
        {f.ask && <div className="text-xs text-blue-300 mt-0.5">→ {f.ask}</div>}
      </div>
    </li>
  );
};
