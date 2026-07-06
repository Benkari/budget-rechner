/**
 * General government expenditure by COFOG function, 2024, % of GDP —
 * Gesamtstaat per country (all levels of government), which is the only
 * internationally comparable cut. Austria's federal budget alone (the
 * calculator's 125.9 bn) is a subset of Austria's ~273 bn here.
 *
 * Source: Eurostat, dataset gov_10a_exp (na_item TE, sector S13, unit
 * PC_GDP), year 2024, retrieved via the dissemination API. Population:
 * Eurostat tps00001 (2025-01-01). Function values are rounded to 0.1 % of
 * GDP by Eurostat, so they sum to the total only within rounding.
 */

/** COFOG divisions GF01–GF10; i18n names live at cofog.{id}. */
export const COFOG_FUNCTIONS = [
  "gf10", // social protection
  "gf07", // health
  "gf09", // education
  "gf01", // general public services (incl. interest)
  "gf04", // economic affairs
  "gf03", // public order & safety
  "gf02", // defence
  "gf08", // recreation, culture, religion
  "gf05", // environmental protection
  "gf06", // housing & community amenities
] as const;

export type CofogFunction = (typeof COFOG_FUNCTIONS)[number];

export interface CountrySpending {
  /** ISO-ish code; i18n names live at countries.names.{code}. */
  code: string;
  flag: string;
  /** True for the EU-27 aggregate: rendered as a reference row, never ranked as a country. */
  isAggregate?: boolean;
  /** Total general government expenditure, % of GDP. */
  totalPctGdp: number;
  /** Total general government expenditure, million EUR. */
  totalMioEur: number;
  /** Population on 2025-01-01. */
  population: number;
  /** % of GDP per COFOG function. */
  functions: Record<CofogFunction, number>;
}

export const COUNTRY_SOURCE = {
  publisher: "Eurostat",
  dataset: "gov_10a_exp",
  url: "https://ec.europa.eu/eurostat/databrowser/product/view/gov_10a_exp",
  year: 2024,
  retrievedOn: "2026-07-06",
} as const;

export const COUNTRY_SPENDING: readonly CountrySpending[] = [
  {
    code: "at",
    flag: "🇦🇹",
    totalPctGdp: 55.2,
    totalMioEur: 272_668,
    population: 9_197_213,
    functions: {
      gf01: 6.0, gf02: 0.7, gf03: 1.5, gf04: 7.1, gf05: 0.7,
      gf06: 0.4, gf07: 9.5, gf08: 1.3, gf09: 5.3, gf10: 22.8,
    },
  },
  {
    code: "de",
    flag: "🇩🇪",
    totalPctGdp: 49.4,
    totalMioEur: 2_139_717,
    population: 83_577_140,
    functions: {
      gf01: 6.4, gf02: 1.4, gf03: 1.6, gf04: 5.4, gf05: 0.6,
      gf06: 0.5, gf07: 7.6, gf08: 1.1, gf09: 4.5, gf10: 20.4,
    },
  },
  {
    code: "fr",
    flag: "🇫🇷",
    totalPctGdp: 57.3,
    totalMioEur: 1_671_794,
    population: 68_882_600,
    functions: {
      gf01: 6.2, gf02: 1.9, gf03: 1.8, gf04: 5.7, gf05: 1.0,
      gf06: 1.4, gf07: 8.9, gf08: 1.5, gf09: 5.1, gf10: 23.7,
    },
  },
  {
    code: "it",
    flag: "🇮🇹",
    totalPctGdp: 50.4,
    totalMioEur: 1_109_154,
    population: 58_943_464,
    functions: {
      gf01: 7.7, gf02: 1.3, gf03: 1.8, gf04: 5.1, gf05: 0.9,
      gf06: 0.8, gf07: 6.6, gf08: 0.9, gf09: 4.0, gf10: 21.3,
    },
  },
  {
    code: "es",
    flag: "🇪🇸",
    totalPctGdp: 45.5,
    totalMioEur: 725_001,
    population: 49_128_297,
    functions: {
      gf01: 5.8, gf02: 0.9, gf03: 1.8, gf04: 5.1, gf05: 1.0,
      gf06: 0.5, gf07: 6.5, gf08: 1.2, gf09: 4.1, gf10: 18.7,
    },
  },
  {
    code: "pl",
    flag: "🇵🇱",
    totalPctGdp: 49.4,
    totalMioEur: 419_553,
    population: 36_497_495,
    functions: {
      gf01: 5.2, gf02: 2.9, gf03: 2.4, gf04: 6.1, gf05: 0.7,
      gf06: 0.6, gf07: 6.1, gf08: 1.4, gf09: 5.6, gf10: 18.3,
    },
  },
  {
    code: "nl",
    flag: "🇳🇱",
    totalPctGdp: 44.4,
    totalMioEur: 498_516,
    population: 18_044_027,
    functions: {
      gf01: 4.1, gf02: 1.6, gf03: 1.9, gf04: 4.4, gf05: 1.6,
      gf06: 0.6, gf07: 7.3, gf08: 1.2, gf09: 5.1, gf10: 16.6,
    },
  },
  {
    code: "se",
    flag: "🇸🇪",
    totalPctGdp: 50.5,
    totalMioEur: 282_188,
    population: 10_587_710,
    functions: {
      gf01: 5.5, gf02: 2.0, gf03: 1.6, gf04: 4.8, gf05: 0.5,
      gf06: 0.8, gf07: 7.4, gf08: 1.4, gf09: 7.2, gf10: 19.1,
    },
  },
  {
    code: "dk",
    flag: "🇩🇰",
    totalPctGdp: 47.3,
    totalMioEur: 185_721,
    population: 5_992_734,
    functions: {
      gf01: 5.7, gf02: 1.8, gf03: 1.0, gf04: 3.1, gf05: 0.4,
      gf06: 0.3, gf07: 8.3, gf08: 1.5, gf09: 5.6, gf10: 19.6,
    },
  },
  {
    code: "cz",
    flag: "🇨🇿",
    totalPctGdp: 42.9,
    totalMioEur: 137_483,
    population: 10_909_500,
    functions: {
      gf01: 4.7, gf02: 1.3, gf03: 1.6, gf04: 5.5, gf05: 0.9,
      gf06: 0.9, gf07: 9.0, gf08: 1.3, gf09: 4.5, gf10: 13.2,
    },
  },
  {
    code: "ch",
    flag: "🇨🇭",
    totalPctGdp: 32.5,
    totalMioEur: 291_054,
    population: 9_051_029,
    functions: {
      gf01: 4.3, gf02: 0.8, gf03: 1.6, gf04: 3.8, gf05: 0.5,
      gf06: 0.2, gf07: 2.2, gf08: 0.9, gf09: 5.3, gf10: 12.7,
    },
  },
  {
    code: "ie",
    flag: "🇮🇪",
    totalPctGdp: 22.4,
    totalMioEur: 125_998,
    population: 5_440_278,
    functions: {
      gf01: 2.0, gf02: 0.1, gf03: 0.7, gf04: 2.1, gf05: 0.4,
      gf06: 0.6, gf07: 5.4, gf08: 0.4, gf09: 2.7, gf10: 7.8,
    },
  },
  {
    code: "eu27",
    flag: "🇪🇺",
    isAggregate: true,
    totalPctGdp: 49.1,
    totalMioEur: 8_854_524,
    population: 450_646_971,
    functions: {
      gf01: 6.1, gf02: 1.5, gf03: 1.7, gf04: 5.3, gf05: 0.8,
      gf06: 0.7, gf07: 7.4, gf08: 1.2, gf09: 4.8, gf10: 19.6,
    },
  },
];

/**
 * EUR per inhabitant and year for one function (or the total).
 * Function spending in EUR is derived from the %-of-GDP shares, so the
 * ratios stay exactly consistent with the published percentages.
 */
export function perCapitaEur(country: CountrySpending, fn?: CofogFunction): number {
  const pct = fn ? country.functions[fn] : country.totalPctGdp;
  const mio = (country.totalMioEur * pct) / country.totalPctGdp;
  return (mio * 1_000_000) / country.population;
}

export function getCountry(code: string): CountrySpending {
  const country = COUNTRY_SPENDING.find((c) => c.code === code);
  if (!country) {
    throw new Error(`Unknown country code: ${code}`);
  }
  return country;
}
