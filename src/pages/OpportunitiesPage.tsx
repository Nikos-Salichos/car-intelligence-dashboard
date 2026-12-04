import React from "react";
import { useSearchParams } from "react-router-dom";
import { Page } from "../components/layout/Page";
import { OpportunityList } from "../components/opportunities/OpportunityList";
import { PRESETS } from "../types/opportunities";

// addresses of the old tabs open the one list on the matching quick choice
const FROM_ADDRESS: Record<string, keyof typeof PRESETS> = { new: "fresh", negotiation: "dropped", mature: "dropped", flip: "dealers" };

/** All listings on one screen. */
export const OpportunitiesPage: React.FC = () => {
  const [params] = useSearchParams();
  const view = params.get("view") ?? "";
  const preset = FROM_ADDRESS[view];
  // the statistics screen links here with a model chosen
  const brand = params.get("brand") ?? "";
  const model = params.get("model") ?? "";

  return (
    <Page>
      <p className="text-xs text-gray-400 max-w-4xl">
        Όλες οι αγγελίες με το καθαρό περιθώριο τους (συντηρητική μεταπώληση μείον τιμή μείον τα έξοδά σου), καλύτερο πρώτο. Πάτα σε μια στήλη για ταξινόμηση.
      </p>
      <OpportunityList key={`${view}|${brand}|${model}`} initial={{ ...(preset && PRESETS[preset]), brand, model }} />
      <p className="text-[11px] text-gray-500 max-w-4xl">
        Τα ποσά είναι εκτιμήσεις από ζητούμενες τιμές αγγελιών, όχι τιμές πώλησης, και δεν περιλαμβάνουν κρυφά έξοδα ή ζημιές. Η μεταπώληση υπολογίζεται συντηρητικά (κάτω άκρο του εύρους). Έλεγξε
        πάντα την αγγελία και το όχημα πριν αποφασίσεις.
      </p>
    </Page>
  );
};

export default OpportunitiesPage;
