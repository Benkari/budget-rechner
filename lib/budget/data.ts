import type { BudgetDataset } from "./types";

/**
 * Auszahlungen (expenditures) of the Austrian federal budget 2026 by
 * Untergliederung (UG), in million EUR, as enacted in the BFG 2026
 * (Doppelbudget 2025/2026).
 *
 * Source of the figures: Budgetdienst des Parlaments, "Budgetanalyse 2025
 * und 2026", Tabelle 11 (BVA 2026). UG 46 and UG 51 are budgeted at zero
 * and therefore omitted. To update for a new budget year, replace the
 * amounts below and bump budgetYear/source — everything else (shares,
 * ordering, UI) is derived. See README, section "Updating the data".
 */
export const BUDGET_2026: BudgetDataset = {
  budgetYear: 2026,
  officialTotalMio: 125_852,
  source: {
    publisher: "Budgetdienst des österreichischen Parlaments",
    documentName: "Budgetanalyse 2025 und 2026 (Tabelle 11, BVA 2026)",
    documentUrl:
      "https://www.parlament.gv.at/fachinfos/budgetdienst/Budgetanalyse-2025-und-2026",
    lawName: "Bundesfinanzgesetz 2026 (BFG 2026)",
    lawUrl: "https://www.parlament.gv.at/gegenstand/XXVIII/I/68",
    budgetYear: 2026,
    retrievedOn: "2026-07-06",
  },
  categories: [
    {
      id: "pensionen",
      color: "#2a78d6",
      labelInk: "light",
      subItems: [
        { ug: "ug-22", amountMio: 20_293 },
        { ug: "ug-23", amountMio: 13_882 },
      ],
    },
    {
      id: "bildung-forschung",
      color: "#1baf7a",
      labelInk: "light",
      subItems: [
        { ug: "ug-30", amountMio: 12_548 },
        { ug: "ug-31", amountMio: 7_320 },
        { ug: "ug-34", amountMio: 625 },
        { ug: "ug-33", amountMio: 219 },
      ],
    },
    {
      id: "arbeit-soziales",
      color: "#eda100",
      labelInk: "dark",
      subItems: [
        { ug: "ug-20", amountMio: 10_343 },
        { ug: "ug-21", amountMio: 5_944 },
      ],
    },
    {
      id: "sicherheit-verteidigung",
      color: "#008300",
      labelInk: "light",
      subItems: [
        { ug: "ug-14", amountMio: 4_761 },
        { ug: "ug-11", amountMio: 4_140 },
        { ug: "ug-18", amountMio: 621 },
      ],
    },
    {
      id: "familie-jugend",
      color: "#4a3aa7",
      labelInk: "light",
      subItems: [{ ug: "ug-25", amountMio: 9_253 }],
    },
    {
      id: "zinsen",
      color: "#e34948",
      labelInk: "light",
      subItems: [{ ug: "ug-58", amountMio: 8_912 }],
    },
    {
      id: "mobilitaet",
      color: "#e87ba4",
      labelInk: "dark",
      subItems: [{ ug: "ug-41", amountMio: 6_592 }],
    },
    {
      id: "gesundheit",
      color: "#eb6834",
      labelInk: "light",
      subItems: [{ ug: "ug-24", amountMio: 3_217 }],
    },
    {
      id: "rest",
      color: "#a8a69f",
      labelInk: "dark",
      isRest: true,
      subItems: [
        { ug: "ug-44", amountMio: 3_826 },
        { ug: "ug-42", amountMio: 2_877 },
        { ug: "ug-13", amountMio: 2_413 },
        { ug: "ug-15", amountMio: 1_455 },
        { ug: "ug-43", amountMio: 1_370 },
        { ug: "ug-45", amountMio: 1_326 },
        { ug: "ug-40", amountMio: 989 },
        { ug: "ug-17", amountMio: 718 },
        { ug: "ug-32", amountMio: 630 },
        { ug: "ug-12", amountMio: 620 },
        { ug: "ug-10", amountMio: 549 },
        { ug: "ug-02", amountMio: 282 },
        { ug: "ug-06", amountMio: 50 },
        { ug: "ug-04", amountMio: 27 },
        { ug: "ug-03", amountMio: 21 },
        { ug: "ug-05", amountMio: 16 },
        { ug: "ug-01", amountMio: 12 },
      ],
    },
  ],
};
