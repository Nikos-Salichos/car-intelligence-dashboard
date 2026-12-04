import React, { useState } from "react";
import { reportsApi } from "../../api/reports";
import { useApi } from "../../hooks/useApi";
import { StatisticsFiltersValue as Filters } from "../../types/statistics";
import { areaLabel, fuelLabel } from "../../utils/labels";
import { Button } from "../ui/Button";
import { Field, Select, TextInput } from "../ui/Field";
import { MultiSelect } from "../ui/MultiSelect";
import { Panel } from "../ui/Panel";

export const StatisticsFilters: React.FC<{ initial: Filters; onApply: (f: Filters) => void }> = ({ initial, onApply }) => {
  const [f, setF] = useState(initial);
  const set = (key: keyof Filters, value: string) => setF({ ...f, [key]: value });
  const choices = useApi(reportsApi.filters, "filters", "Δεν φορτώθηκαν οι επιλογές φίλτρων.").data;
  const list = (v: string) => v.split(",").filter(Boolean);
  const year = new Date().getFullYear();

  return (
    <Panel>
      <form
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          onApply(f);
        }}
      >
        <MultiSelect label="Μάρκα" placeholder="Όλες" options={(choices?.brands ?? []).map((b) => ({ value: b.value, label: b.value }))} value={list(f.brand)} onChange={(v) => set("brand", v.join(","))} />
        <MultiSelect label="Καύσιμο" placeholder="Όλα" options={(choices?.fuels ?? []).map((x) => ({ value: x.value, label: fuelLabel(x.value) }))} value={list(f.fuel)} onChange={(v) => set("fuel", v.join(","))} />
        <MultiSelect label="Περιοχή (ΤΚ)" placeholder="Όλες" options={(choices?.regions ?? []).map((r) => ({ value: r.value, label: areaLabel(r) }))} value={list(f.region)} onChange={(v) => set("region", v.join(","))} />
        <Field label="Πωλητής">
          <Select value={f.sellerType} onChange={(e) => set("sellerType", e.target.value)}>
            <option value="">Όλοι</option>
            <option value="Dealer">Έμποροι</option>
            <option value="Private">Ιδιώτες</option>
          </Select>
        </Field>
        <Field label="Από έτος">
          <Select value={f.minYear} onChange={(e) => set("minYear", e.target.value)}>
            <option value="">Όλα</option>
            {Array.from({ length: year - 2014 }, (_, i) => year - i).map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Μέγιστη τιμή (€)">
          <TextInput type="number" min={0} value={f.maxPrice} onChange={(e) => set("maxPrice", e.target.value)} />
        </Field>
        <Field label="Έφυγαν">
          <Select value={f.days} onChange={(e) => set("days", e.target.value)}>
            <option value="">Οποτεδήποτε</option>
            {[14, 30, 90].map((d) => (
              <option key={d} value={d}>
                Τις τελευταίες {d} ημέρες
              </option>
            ))}
          </Select>
        </Field>
        <div className="flex items-end justify-end">
          <Button type="submit">Εφαρμογή</Button>
        </div>
      </form>
    </Panel>
  );
};
