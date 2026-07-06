/**
 * General government expenditure of Austria and the EU-27 since 1995 —
 * Gesamtstaat (Bund + Länder + Gemeinden + Sozialversicherung), not just the
 * federal budget the calculator uses. That is deliberate: it is the series
 * that exists consistently for 30 years and is comparable across countries.
 *
 * Source: Eurostat, dataset gov_10a_main (na_item TE, sector S13), retrieved
 * via the dissemination API. Spending in billion EUR, quota in % of GDP.
 */

export interface HistoryPoint {
  year: number;
  /** Austria: total general government expenditure, % of GDP. */
  atPctGdp: number;
  /** EU-27 (from 2020 composition), % of GDP. */
  euPctGdp: number;
  /** Austria: total general government expenditure, billion EUR. */
  atSpendingBn: number;
}

export const HISTORY_SOURCE = {
  publisher: "Eurostat",
  dataset: "gov_10a_main",
  url: "https://ec.europa.eu/eurostat/databrowser/product/view/gov_10a_main",
  retrievedOn: "2026-07-06",
} as const;

export const GOV_SPENDING_HISTORY: readonly HistoryPoint[] = [
  { year: 1995, atPctGdp: 56.0, euPctGdp: 53.5, atSpendingBn: 102.9 },
  { year: 1996, atPctGdp: 56.0, euPctGdp: 51.1, atSpendingBn: 104.1 },
  { year: 1997, atPctGdp: 52.7, euPctGdp: 49.7, atSpendingBn: 98.5 },
  { year: 1998, atPctGdp: 52.6, euPctGdp: 48.8, atSpendingBn: 102.1 },
  { year: 1999, atPctGdp: 52.4, euPctGdp: 48.4, atSpendingBn: 106.4 },
  { year: 2000, atPctGdp: 51.4, euPctGdp: 47.4, atSpendingBn: 109.3 },
  { year: 2001, atPctGdp: 51.8, euPctGdp: 47.4, atSpendingBn: 113.7 },
  { year: 2002, atPctGdp: 51.6, euPctGdp: 47.8, atSpendingBn: 116.2 },
  { year: 2003, atPctGdp: 51.8, euPctGdp: 48.1, atSpendingBn: 119.3 },
  { year: 2004, atPctGdp: 54.3, euPctGdp: 47.4, atSpendingBn: 130.7 },
  { year: 2005, atPctGdp: 51.7, euPctGdp: 47.2, atSpendingBn: 130.4 },
  { year: 2006, atPctGdp: 50.9, euPctGdp: 46.6, atSpendingBn: 135.4 },
  { year: 2007, atPctGdp: 49.7, euPctGdp: 45.8, atSpendingBn: 140.3 },
  { year: 2008, atPctGdp: 50.4, euPctGdp: 47.0, atSpendingBn: 147.1 },
  { year: 2009, atPctGdp: 54.6, euPctGdp: 50.9, atSpendingBn: 156.3 },
  { year: 2010, atPctGdp: 53.4, euPctGdp: 50.7, atSpendingBn: 156.9 },
  { year: 2011, atPctGdp: 51.3, euPctGdp: 49.3, atSpendingBn: 158.2 },
  { year: 2012, atPctGdp: 51.8, euPctGdp: 50.0, atSpendingBn: 163.8 },
  { year: 2013, atPctGdp: 52.4, euPctGdp: 50.0, atSpendingBn: 168.4 },
  { year: 2014, atPctGdp: 52.4, euPctGdp: 49.3, atSpendingBn: 173.0 },
  { year: 2015, atPctGdp: 51.2, euPctGdp: 48.3, atSpendingBn: 175.2 },
  { year: 2016, atPctGdp: 50.6, euPctGdp: 47.5, atSpendingBn: 180.1 },
  { year: 2017, atPctGdp: 49.8, euPctGdp: 47.0, atSpendingBn: 183.0 },
  { year: 2018, atPctGdp: 49.2, euPctGdp: 46.7, atSpendingBn: 188.5 },
  { year: 2019, atPctGdp: 49.1, euPctGdp: 46.6, atSpendingBn: 194.2 },
  { year: 2020, atPctGdp: 57.3, euPctGdp: 52.9, atSpendingBn: 218.0 },
  { year: 2021, atPctGdp: 56.0, euPctGdp: 51.2, atSpendingBn: 227.6 },
  { year: 2022, atPctGdp: 53.0, euPctGdp: 49.2, atSpendingBn: 238.0 },
  { year: 2023, atPctGdp: 52.3, euPctGdp: 48.9, atSpendingBn: 250.0 },
  { year: 2024, atPctGdp: 55.3, euPctGdp: 49.1, atSpendingBn: 273.2 },
  { year: 2025, atPctGdp: 55.2, euPctGdp: 49.5, atSpendingBn: 283.0 },
];

/** Years worth calling out in the quota chart (crisis spikes). */
export const HISTORY_MILESTONES = [
  { year: 2009, labelKey: "milestone2009" },
  { year: 2020, labelKey: "milestone2020" },
] as const;
