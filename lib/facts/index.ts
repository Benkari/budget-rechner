/**
 * Playful, computable statistics about a budget total. Everything here is
 * plain arithmetic on published figures plus a few physical constants —
 * the copy around the numbers lives in messages/{locale}.json (facts.*).
 */

const SECONDS_PER_YEAR = 365 * 24 * 60 * 60;
/** A euro banknote is ~0.1 mm thick and a €100 note weighs ~1 g (ECB). */
const NOTE_THICKNESS_M = 0.0001;
const NOTE_WEIGHT_G = 1.02;
const EVEREST_M = 8_849;

/** EUR spent per second, if the annual total flowed evenly. */
export function eurosPerSecond(totalMio: number): number {
  return (totalMio * 1_000_000) / SECONDS_PER_YEAR;
}

/** EUR per inhabitant per day. */
export function perCapitaPerDay(totalMio: number, population: number): number {
  return (totalMio * 1_000_000) / population / 365;
}

/** Height in km of the total stacked as €100 notes. */
export function banknoteStackKm(totalMio: number): number {
  const notes = (totalMio * 1_000_000) / 100;
  return (notes * NOTE_THICKNESS_M) / 1000;
}

/** How many Mount Everests the €100-note stack reaches. */
export function everestMultiple(totalMio: number): number {
  return (banknoteStackKm(totalMio) * 1000) / EVEREST_M;
}

/** Weight in tonnes of the total in €100 notes. */
export function banknoteWeightTonnes(totalMio: number): number {
  const notes = (totalMio * 1_000_000) / 100;
  return (notes * NOTE_WEIGHT_G) / 1_000_000;
}

/** Years a person on the given yearly salary would need to earn the total. */
export function yearsToEarn(totalMio: number, yearlySalary: number): number {
  if (yearlySalary <= 0) {
    throw new RangeError(`Yearly salary must be positive, got: ${yearlySalary}`);
  }
  return (totalMio * 1_000_000) / yearlySalary;
}
