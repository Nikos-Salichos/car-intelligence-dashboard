import React from "react";
import { reportsApi } from "../../api/reports";
import { useApi } from "../../hooks/useApi";
import { MultiSelect } from "../ui/MultiSelect";
import { Button } from "../ui/Button";
import { Checkbox, Field, Select, TextInput } from "../ui/Field";
import { Panel } from "../ui/Panel";
import { ALL_PRESETS, NEGOTIATION_PRESETS, NegotiationSignal, OpportunityFilters, OpportunityView } from "../../types/opportunities";
import { fuelLabel, SIGNAL_LABEL, areaLabel } from "../../utils/labels";

interface Props {
  view: OpportunityView;
  value: OpportunityFilters;
  onChange: (next: OpportunityFilters) => void;
  onApply: (next?: OpportunityFilters) => void;
}

/** The filters of one view. Edits are held until "Εφαρμογή": every change would otherwise trigger a request. */
export const OpportunityFilterForm: React.FC<Props> = ({ view, value, onChange, onApply }) => {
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
        {view === "all" && (
          <div className="col-span-2 md:col-span-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-400">Γρήγορη επιλογή:</span>
            {chip("Όλες", ALL_PRESETS.everything)}
            {chip("🆕 Φρέσκες (2 ημέρες)", ALL_PRESETS.fresh)}
            {chip("📉 Έπεσαν κάτω από τη δίκαιη", ALL_PRESETS.crossed)}
          </div>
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
        {view !== "flip" && (
          <Field label="Πωλητής">
            <Select value={value.seller} onChange={(e) => set("seller", e.target.value)}>
              <option value="">Όλοι</option>
              <option value="Dealer">Έμποροι</option>
              <option value="Private">Ιδιώτες</option>
            </Select>
          </Field>
        )}

        {view === "all" && (
          <>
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
            <Field label="Ελάχιστη έκπτωση vs αγορά (%)">{text("minScore", { type: "number", placeholder: "π.χ. 10" })}</Field>
            <Field label="Έξοδα ανά αυτοκίνητο (€)" hint="service, μεταβίβαση, ΚΤΕΟ…">
              {text("costs", { type: "number", min: 0, max: 10000 })}
            </Field>
            <Field label="Ελάχιστο καθαρό περιθώριο (€)">{text("minMargin", { type: "number", placeholder: "χωρίς όριο" })}</Field>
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

        {view === "flip" && (
          <>
            <Field label="Έξοδα ανά αυτοκίνητο (€)" hint="service, μεταβίβαση, ΚΤΕΟ…">
              {text("costs", { type: "number", min: 0, max: 10000 })}
            </Field>
            <Field label="Ελάχιστο καθαρό περιθώριο (€)">{text("minMargin", { type: "number", placeholder: "300" })}</Field>
          </>
        )}

        {view === "negotiation" && (
          <>
            <div className="col-span-2 md:col-span-4 flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-400">Γρήγορη επιλογή:</span>
              <Button variant="secondary" size="sm" onClick={() => preset(NEGOTIATION_PRESETS.ripe)}>
                Ώριμες (πολλές μέρες, ακριβές)
              </Button>
              <Button variant="secondary" size="sm" onClick={() => preset(NEGOTIATION_PRESETS.dropped)}>
                Όλες με μείωση τιμής
              </Button>
            </div>
            <Field label="Ελάχιστο σήμα διαπραγμάτευσης">
              <Select value={value.minSignal} onChange={(e) => set("minSignal", e.target.value as NegotiationSignal)}>
                {(Object.keys(SIGNAL_LABEL) as NegotiationSignal[]).map((s) => (
                  <option key={s} value={s}>
                    {SIGNAL_LABEL[s]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Μειώσεις τιμής τουλάχιστον">{text("minDrops", { type: "number", min: 0 })}</Field>
            <Field label="Στην αγορά τουλάχιστον (ημέρες)">{text("minDays", { type: "number", min: 0 })}</Field>
            <Field label="Στην αγορά το πολύ (ημέρες)" hint="Παλιότερες αγγελίες συνήθως δεν κινούνται">{text("maxDays", { type: "number", min: 1, placeholder: "365" })}</Field>
            <Field label="Πόσο πάνω από τη δίκαιη το πολύ (%)" hint="Πολύ πάνω από την αγορά δεν είναι διαπραγμάτευση">
              {text("maxOverpricingPct", { type: "number", min: 1 })}
            </Field>
            <Checkbox className="col-span-2" label="Μόνο όσες ζητούν πάνω από τη δίκαιη τιμή" checked={value.aboveFairOnly} onChange={(c) => set("aboveFairOnly", c)} />
          </>
        )}

        {view === "flip" && (
          <>
            <Field label="Συγκρίσιμες αγγελίες εμπόρων τουλάχιστον">{text("minComparables", { type: "number", min: 1 })}</Field>
            <Field label="Στην αγορά το πολύ (ημέρες)" hint="Φθηνή αγγελία που δεν πουλήθηκε για μήνες έχει συνήθως λόγο">
              {text("maxDays", { type: "number", min: 1, placeholder: "90" })}
            </Field>
          </>
        )}

        <div className="col-span-2 md:col-span-4 flex justify-end">
          <Button type="submit">Εφαρμογή</Button>
        </div>
      </form>
    </Panel>
  );
};
