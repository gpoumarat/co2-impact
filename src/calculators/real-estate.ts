import type { RealEstateInput, RealEstateCO2Result } from '../types/real-estate.js';
import type { SavingsCategory } from '../types/result.js';
import { DPE_ANNUAL_CO2_KG_PER_M2 } from '../types/real-estate.js';
import type { RealEstateData } from '../data/real-estate.js';
import { REAL_ESTATE_DATA } from '../data/real-estate.js';
import { computeEquivalences } from '../utils/equivalences.js';
import { CO2CalculationError } from './errors.js';

export { CO2CalculationError } from './errors.js';

function resolveRealEstateData(propertyType: string): RealEstateData {
  const data = (REAL_ESTATE_DATA as Record<string, RealEstateData | undefined>)[propertyType];
  if (data === undefined) {
    throw new CO2CalculationError(
      `Unknown property type "${propertyType}"`,
      'UNKNOWN_PROPERTY_TYPE',
    );
  }
  return data;
}

function determineSavingsCategory(savedKg: number): SavingsCategory {
  if (savedKg >= 20_000) return 'excellent';
  if (savedKg >= 10_000) return 'good';
  if (savedKg >=  3_000) return 'moderate';
  return 'low';
}

/**
 * Calculates the carbon impact of buying an existing building rather than triggering
 * the construction of an equivalent new one.
 *
 * Core principle: buying second-hand real estate avoids full construction CO2
 * → CO2 saved = constructionCO2KgPerM2 × surfaceM2 (not prorated by age).
 *
 * Annual operational energy CO2 is provided separately via the DPE label and is
 * informational only — it does not affect the construction savings figure.
 *
 * @param input - Property details: type, surface area, year of construction, DPE label
 * @param options - Optional overrides (e.g. ADEME-sourced construction CO2/m²)
 * @returns Result with CO2 savings, remaining life, energy CO2, and educational equivalences
 * @throws {CO2CalculationError} If the year is invalid or property type is unknown
 */
export function calculateRealEstateCO2Impact(
  input: RealEstateInput,
  options?: { constructionCO2KgPerM2Override?: number },
): RealEstateCO2Result {
  const { propertyType, surfaceM2, yearOfConstruction, dpeLabel } = input;

  // Year validation — buildings predate 1900 easily, lower bound is 1800
  const currentYear = new Date().getFullYear();
  if (yearOfConstruction < 1800 || yearOfConstruction > currentYear + 1) {
    throw new CO2CalculationError(
      `yearOfConstruction out of range [1800, ${currentYear + 1}]: ${yearOfConstruction}`,
      'INVALID_YEAR',
    );
  }

  const propertyData = resolveRealEstateData(propertyType);

  // Life calculations (no condition factor for real estate)
  const ageYears = Math.max(0, currentYear - yearOfConstruction);
  const lifeUsedRatio = Math.min(1, ageYears / propertyData.averageLifespanYears);
  const remainingLifeYears = Math.max(0, propertyData.averageLifespanYears - ageYears);
  const percentLifeRemaining = Math.max(0, (1 - lifeUsedRatio) * 100);

  // CO2 saved = full construction CO2 for this surface (no proration by age)
  const constructionCO2KgPerM2 =
    options?.constructionCO2KgPerM2Override ?? propertyData.constructionCO2KgPerM2;
  const constructionCO2SavedKg = parseFloat(
    (constructionCO2KgPerM2 * surfaceM2).toFixed(2),
  );

  // Annual operational energy CO2 based on DPE label and surface
  const annualEnergyCO2Kg = parseFloat(
    (DPE_ANNUAL_CO2_KG_PER_M2[dpeLabel] * surfaceM2).toFixed(2),
  );

  return {
    constructionCO2SavedKg,
    remainingLifeYears:           parseFloat(remainingLifeYears.toFixed(1)),
    percentLifeRemaining:         parseFloat(percentLifeRemaining.toFixed(1)),
    newBuildingConstructionCO2Kg: constructionCO2SavedKg,
    annualEnergyCO2Kg,
    equivalences:    computeEquivalences(constructionCO2SavedKg),
    savingsCategory: determineSavingsCategory(constructionCO2SavedKg),
  };
}
