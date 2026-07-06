import type { BudgetDataset, BudgetSource } from "./types";

/**
 * Auszahlungen (expenditures) of the Austrian federal budget by
 * Untergliederung (UG), in million EUR. All three years come from the same
 * table: Budgetdienst des Parlaments, "Budgetanalyse 2025 und 2026",
 * Tabelle 11 ("Auszahlungsentwicklung 2024 bis 2026 auf
 * Untergliederungsebene") — 2024 as vorläufiger Erfolg, 2025 as BVA,
 * 2026 as enacted BFG. UGs budgeted at zero are omitted per year.
 *
 * Caveat for 2024 comparisons: the BMG-Novelle 2025 moved competencies
 * between UG 10/17/40/41/42/43, so UG-level changes vs 2024 are only
 * partly meaningful (see years.reshuffleNote in messages).
 *
 * To update for a new budget year, replace the amounts and bump
 * budgetYear/source — everything else (shares, ordering, UI) is derived.
 * See README, section "Updating the data".
 */
const TABELLE_11_SOURCE: BudgetSource = {
  publisher: "Budgetdienst des österreichischen Parlaments",
  documentName: "Budgetanalyse 2025 und 2026 (Tabelle 11)",
  documentUrl:
    "https://www.parlament.gv.at/fachinfos/budgetdienst/Budgetanalyse-2025-und-2026",
  lawName: "Bundesfinanzgesetz 2026 (BFG 2026)",
  lawUrl: "https://www.parlament.gv.at/gegenstand/XXVIII/I/68",
  budgetYear: 2026,
  retrievedOn: "2026-07-06",
};

export const BUDGET_2026: BudgetDataset = {
  budgetYear: 2026,
  figuresKind: "bfg",
  officialTotalMio: 125_852,
  source: TABELLE_11_SOURCE,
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

/** BVA 2025 (Doppelbudget 2025/2026), same grouping as 2026. */
export const BUDGET_2025: BudgetDataset = {
  budgetYear: 2025,
  figuresKind: "bva",
  officialTotalMio: 123_233,
  source: TABELLE_11_SOURCE,
  categories: [
    {
      id: "pensionen",
      color: "#2a78d6",
      labelInk: "light",
      subItems: [
        { ug: "ug-22", amountMio: 19_447 },
        { ug: "ug-23", amountMio: 13_428 },
      ],
    },
    {
      id: "bildung-forschung",
      color: "#1baf7a",
      labelInk: "light",
      subItems: [
        { ug: "ug-30", amountMio: 11_996 },
        { ug: "ug-31", amountMio: 7_273 },
        { ug: "ug-34", amountMio: 627 },
        { ug: "ug-33", amountMio: 228 },
      ],
    },
    {
      id: "arbeit-soziales",
      color: "#eda100",
      labelInk: "dark",
      subItems: [
        { ug: "ug-20", amountMio: 10_345 },
        { ug: "ug-21", amountMio: 5_799 },
      ],
    },
    {
      id: "sicherheit-verteidigung",
      color: "#008300",
      labelInk: "light",
      subItems: [
        { ug: "ug-14", amountMio: 4_391 },
        { ug: "ug-11", amountMio: 4_155 },
        { ug: "ug-18", amountMio: 694 },
      ],
    },
    {
      id: "familie-jugend",
      color: "#4a3aa7",
      labelInk: "light",
      subItems: [{ ug: "ug-25", amountMio: 8_992 }],
    },
    {
      id: "zinsen",
      color: "#e34948",
      labelInk: "light",
      subItems: [{ ug: "ug-58", amountMio: 8_384 }],
    },
    {
      id: "mobilitaet",
      color: "#e87ba4",
      labelInk: "dark",
      subItems: [{ ug: "ug-41", amountMio: 6_029 }],
    },
    {
      id: "gesundheit",
      color: "#eb6834",
      labelInk: "light",
      subItems: [{ ug: "ug-24", amountMio: 2_840 }],
    },
    {
      id: "rest",
      color: "#a8a69f",
      labelInk: "dark",
      isRest: true,
      subItems: [
        { ug: "ug-44", amountMio: 3_908 },
        { ug: "ug-42", amountMio: 2_840 },
        { ug: "ug-13", amountMio: 2_403 },
        { ug: "ug-43", amountMio: 2_193 },
        { ug: "ug-15", amountMio: 1_560 },
        { ug: "ug-45", amountMio: 1_537 },
        { ug: "ug-40", amountMio: 1_366 },
        { ug: "ug-32", amountMio: 671 },
        { ug: "ug-12", amountMio: 656 },
        { ug: "ug-10", amountMio: 626 },
        { ug: "ug-17", amountMio: 434 },
        { ug: "ug-02", amountMio: 285 },
        { ug: "ug-06", amountMio: 49 },
        { ug: "ug-04", amountMio: 28 },
        { ug: "ug-03", amountMio: 21 },
        { ug: "ug-05", amountMio: 16 },
        { ug: "ug-01", amountMio: 13 },
      ],
    },
  ],
};

/** Vorläufiger Erfolg 2024 (preliminary outturn). UG 46 was still active. */
export const BUDGET_2024: BudgetDataset = {
  budgetYear: 2024,
  figuresKind: "erfolg",
  officialTotalMio: 120_687,
  source: TABELLE_11_SOURCE,
  categories: [
    {
      id: "pensionen",
      color: "#2a78d6",
      labelInk: "light",
      subItems: [
        { ug: "ug-22", amountMio: 17_357 },
        { ug: "ug-23", amountMio: 12_658 },
      ],
    },
    {
      id: "bildung-forschung",
      color: "#1baf7a",
      labelInk: "light",
      subItems: [
        { ug: "ug-30", amountMio: 11_589 },
        { ug: "ug-31", amountMio: 6_556 },
        { ug: "ug-34", amountMio: 540 },
        { ug: "ug-33", amountMio: 222 },
      ],
    },
    {
      id: "arbeit-soziales",
      color: "#eda100",
      labelInk: "dark",
      subItems: [
        { ug: "ug-20", amountMio: 10_181 },
        { ug: "ug-21", amountMio: 5_789 },
      ],
    },
    {
      id: "sicherheit-verteidigung",
      color: "#008300",
      labelInk: "light",
      subItems: [
        { ug: "ug-14", amountMio: 4_042 },
        { ug: "ug-11", amountMio: 4_011 },
        { ug: "ug-18", amountMio: 629 },
      ],
    },
    {
      id: "familie-jugend",
      color: "#4a3aa7",
      labelInk: "light",
      subItems: [{ ug: "ug-25", amountMio: 8_747 }],
    },
    {
      id: "zinsen",
      color: "#e34948",
      labelInk: "light",
      subItems: [{ ug: "ug-58", amountMio: 7_365 }],
    },
    {
      id: "mobilitaet",
      color: "#e87ba4",
      labelInk: "dark",
      subItems: [{ ug: "ug-41", amountMio: 5_357 }],
    },
    {
      id: "gesundheit",
      color: "#eb6834",
      labelInk: "light",
      subItems: [{ ug: "ug-24", amountMio: 2_951 }],
    },
    {
      id: "rest",
      color: "#a8a69f",
      labelInk: "dark",
      isRest: true,
      subItems: [
        { ug: "ug-43", amountMio: 4_884 },
        { ug: "ug-44", amountMio: 3_406 },
        { ug: "ug-42", amountMio: 3_012 },
        { ug: "ug-45", amountMio: 2_398 },
        { ug: "ug-13", amountMio: 2_321 },
        { ug: "ug-40", amountMio: 2_003 },
        { ug: "ug-15", amountMio: 1_554 },
        { ug: "ug-10", amountMio: 961 },
        { ug: "ug-32", amountMio: 659 },
        { ug: "ug-12", amountMio: 643 },
        { ug: "ug-02", amountMio: 313 },
        { ug: "ug-17", amountMio: 285 },
        { ug: "ug-46", amountMio: 135 },
        { ug: "ug-06", amountMio: 47 },
        { ug: "ug-04", amountMio: 27 },
        { ug: "ug-03", amountMio: 20 },
        { ug: "ug-05", amountMio: 16 },
        { ug: "ug-01", amountMio: 12 },
      ],
    },
  ],
};

/** All published years, newest first. */
export const BUDGET_DATASETS: readonly BudgetDataset[] = [
  BUDGET_2026,
  BUDGET_2025,
  BUDGET_2024,
];
