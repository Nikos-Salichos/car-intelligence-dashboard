import React from "react";
import { reportsApi } from "../../api/reports";
import { useApi } from "../../hooks/useApi";
import { MultiSelect } from "../ui/MultiSelect";
import { Button } from "../ui/Button";
import { Checkbox, Field, Select, TextInput } from "../ui/Field";
import { Panel } from "../ui/Panel";
import { OpportunityFilters, PRESETS } from "../../types/opportunities";
import { fuelLabel, areaLabel } from "../../utils/labels";

interface Props {
  value: OpportunityFilters;
  onChange: (next: OpportunityFilters) => void;
  onApply: (next?: OpportunityFilters) => void;
}

/** The filters of the list. Edits are held until "Εφαρμογή": every change would otherwise trigger a request. */
export const OpportunityFilterForm: React.FC<Props> = ({ value, onChange, onApply }) => {
  const set = <K extends keyof OpportunityFilters>(key: K, v: OpportunityFilters[K]) => onChange({ ...value, [key]: v });
  const text = (key: keyof OpportunityFilters, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <TextInput value={value[key] as string} onChange={(e) => set(key, e.target.value as never)} {...props} />
  );

  // Brands, fuels and areas come from the data, so only choices with cars are offered. If they fail to load the lists are simply empty.
  const choices = useApi(reportsApi.filters, "filters", "Δεν φορτώθηκαν οι επιλογές φίλτρων.").data;
  const list = (v: string) => v.split(",").filter(Boolean);
  // A model is offered under its brand; with brands ticked only their models are listed.
  const brands = list(value.brand);
  const models = (choices?.models ?? []).filter((m) => brands.length === 0 || brands.includes(m.brand));
  const year = new Date().getFullYear();

  const preset = (p: Partial<OpportunityFilters>) => onApply({ ...value, ...p });
  const isPreset = (p: Partial<OpportunityFilters>) => (Object.keys(p) as (keyof OpportunityFilters)[]).every((k) => value[k] === p[k]);
  const chip = (label: string, p: Partial<OpportunityFilters>) => (
    <Button variant={isPreset(p) ? "primary" : "secondary"} size="sm" onClick={() => preset(p)} aria-pressed={isPreset(p)}>
      {label}
    </Button>
  );

  return (
    <Panel>
      <form
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          onApply();
        }}
      >
        <div className="col-span-2 md:col-span-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-400">Γρήγορη επιλογή:</span>
          {chip("Όλες", PRESETS.everything)}
          {chip("🆕 Φρέσκες (2 ημέρες)", PRESETS.fresh)}
          {chip("📉 Έπεσαν κάτω από τη δίκαιη", PRESETS.crossed)}
          {chip("🔻 Με μείωση τιμής", PRESETS.dropped)}
          {chip("🤝 Ιδιώτες κάτω από εμπόρους", PRESETS.dealers)}
        </div>
        {value.dealers && (
          <p className="col-span-2 md:col-span-4 text-xs text-gray-400">
            Ιδιώτες που ζητούν λιγότερα από όσα ζητούν οι έμποροι για παρόμοιο αυτοκίνητο (ίδιο καύσιμο, ±1 έτος, ±30.000 km, ίδιος κινητήρας).
          </p>
        )}
        <MultiSelect
          label="Μάρκα"
          placeholder="Όλες"
          options={(choices?.brands ?? []).map((b) => ({ value: b.value, label: `${b.value} (${b.count})` }))}
          value={list(value.brand)}
          onChange={(next) => {
            // drop chosen models that no longer belong to a chosen brand
            const keep = list(value.model).filter((m) => next.length === 0 || (choices?.models ?? []).some((c) => c.value === m && next.includes(c.brand)));
            onChange({ ...value, brand: next.join(","), model: keep.join(",") });
          }}
        />
        <MultiSelect
          label="Μοντέλο"
          placeholder="Όλα"
          options={models.map((m) => ({ value: m.value, label: `${brands.length === 1 ? "" : `${m.brand} `}${m.value} (${m.count})` }))}
          value={list(value.model)}
          onChange={(next) => set("model", next.join(","))}
        />
        <Field label="Μέγιστη τιμή (€)">{text("maxPrice", { type: "number", min: 0 })}</Field>
        <Field label="Από έτος">
          <Select value={value.minYear} onChange={(e) => set("minYear", e.target.value)}>
            <option value="">Όλα</option>
            {Array.from({ length: year - 1999 }, (_, i) => year - i).map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Μέγιστα χιλιόμετρα">{text("maxMileage", { type: "number", min: 0 })}</Field>
        <MultiSelect
          label="Καύσιμο"
          placeholder="Όλα"
          options={(choices?.fuels ?? []).map((f) => ({ value: f.value, label: `${fuelLabel(f.value)} (${f.count})` }))}
          value={list(value.fuel)}
          onChange={(next) => set("fuel", next.join(","))}
        />
        <MultiSelect
          label="Περιοχή (ΤΚ)"
          placeholder="Όλες"
          options={(choices?.regions ?? []).map((r) => ({ value: r.value, label: areaLabel(r) }))}
          value={list(value.region)}
          onChange={(next) => set("region", next.join(","))}
        />
        <Field label="Μειώσεις τιμής">
          <Select value={value.minDrops} onChange={(e) => set("minDrops", e.target.value)}>
            <option value="">Οποιεσδήποτε</option>
            {[1, 2, 3].map((n) => (
              <option key={n} value={n}>
                Τουλάχιστον {n}
              </option>
            ))}
          </Select>
        </Field>
        {!value.dealers && (
          <>
            <Field label="Πωλητής">
              <Select value={value.seller} onChange={(e) => set("seller", e.target.value)}>
                <option value="">Όλοι</option>
                <option value="Dealer">Έμποροι</option>
                <option value="Private">Ιδιώτες</option>
              </Select>
            </Field>
            <Field label="Δημοσιεύτηκαν">
              <Select value={value.days} onChange={(e) => set("days", e.target.value)}>
                <option value="">Οποτεδήποτε</option>
                {[1, 2, 3, 7, 14, 30].map((d) => (
                  <option key={d} value={d}>
                    {d === 1 ? "Την τελευταία ημέρα" : `Τις τελευταίες ${d} ημέρες`}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        )}

        <details className="col-span-2 md:col-span-4">
          <summary className="cursor-pointer text-xs font-semibold text-gray-400 hover:text-gray-200">Περισσότερα φίλτρα</summary>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
            <Field label="Έξοδα ανά αυτοκίνητο (€)" hint="service, μεταβίβαση, ΚΤΕΟ…">
              {text("costs", { type: "number", min: 0, max: 10000 })}
            </Field>
            <Field label="Ελάχιστο καθαρό περιθώριο (€)">{text("minMargin", { type: "number", placeholder: value.dealers ? "300" : "χωρίς όριο" })}</Field>
            {value.dealers ? (
              <>
                <Field label="Συγκρίσιμες αγγελίες εμπόρων τουλάχιστον">{text("minComparables", { type: "number", min: 1 })}</Field>
                <Field label="Στην αγορά το πολύ (ημέρες)" hint="Φθηνή αγγελία που δεν πουλήθηκε για μήνες έχει συνήθως λόγο">
                  {text("maxDays", { type: "number", min: 1, placeholder: "90" })}
                </Field>
              </>
            ) : (
              <>
                <Field label="Ελάχιστη έκπτωση vs αγορά (%)">{text("minScore", { type: "number", placeholder: "π.χ. 10" })}</Field>
                <Checkbox
                  className="col-span-2"
                  label="Μόνο όσες μόλις έπεσαν κάτω από τη δίκαιη τιμή"
                  hint="Αγγελίες οποιασδήποτε ηλικίας που με μείωση τιμής πέρασαν από πάνω προς τα κάτω, μέσα στις ημέρες που επιλέγεις (αλλιώς τις τελευταίες 2)."
                  checked={value.crossedBelowFair}
                  onChange={(c) => set("crossedBelowFair", c)}
                />
                <Checkbox className="col-span-2" label="Να εμφανίζονται και οι ύποπτα φθηνές" hint="Συχνά λάθος τιμή ή κρυφή ζημιά. Μπαίνουν πάντα τελευταίες." checked={value.showSuspect} onChange={(c) => set("showSuspect", c)} />
              </>
            )}
          </div>
        </details>

        <div className="col-span-2 md:col-span-4 flex justify-end">
          <Button type="submit">Εφαρμογή</Button>
        </div>
      </form>
    </Panel>
  );
};
