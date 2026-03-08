import type { VehicleInput } from '../types/vehicle.js';
import type { VehicleCO2Result, SavingsCategory } from '../types/result.js';
import { MANUFACTURING_CO2_KG } from '../data/manufacturing.js';
import { USAGE_CO2_G_PER_KM, USAGE_CO2_FALLBACK_G_PER_KM } from '../data/usage.js';
import { VEHICLE_LIFESPAN, AVERAGE_ANNUAL_KM } from '../data/lifespan.js';
import { computeEquivalences } from '../utils/equivalences.js';
import { CO2CalculationError } from './errors.js';
export { CO2CalculationError } from './errors.js';

function determineSavingsCategory(savedKg: number): SavingsCategory {
  if (savedKg >= 12_000) return 'excellent';
  if (savedKg >= 8_000) return 'good';
  if (savedKg >= 4_000) return 'moderate';
  return 'low';
}

/**
 * Calculates the carbon impact of a second-hand vehicle compared to buying new.
 *
 * Principle: buying second-hand avoids triggering the manufacturing of a new vehicle.
 * CO2 saved = full manufacturing CO2 of the equivalent new vehicle (no proration).
 *
 * @param input - Vehicle data available from an auction listing
 * @param options - Optional overrides (e.g. ADEME-sourced usage CO2 factor)
 * @returns Detailed result with CO2 savings, remaining life, and educational equivalences
 * @throws {CO2CalculationError} If mileage or year are invalid
 */
export function calculateVehicleCO2Impact(
  input: VehicleInput,
  options?: { usageCO2GPerKmOverride?: number },
): VehicleCO2Result {
  const { vehicleCategory, fuelType, yearOfManufacture, currentMileageKm } = input;

  // Input validation
  if (currentMileageKm < 0) {
    throw new CO2CalculationError(
      `currentMileageKm must be >= 0, received: ${currentMileageKm}`,
      'INVALID_MILEAGE',
    );
  }

  const currentYear = new Date().getFullYear();
  if (yearOfManufacture < 1900 || yearOfManufacture > currentYear + 1) {
    throw new CO2CalculationError(
      `yearOfManufacture out of range [1900, ${currentYear + 1}]: ${yearOfManufacture}`,
      'INVALID_YEAR',
    );
  }

  // Look up reference data
  const manufacturingCO2Kg = MANUFACTURING_CO2_KG[vehicleCategory];
  const lifespan = VEHICLE_LIFESPAN[vehicleCategory];
  const annualKm = AVERAGE_ANNUAL_KM[vehicleCategory];

  // Resolve usage CO2 factor (g/km)
  // null = invalid combination → conservative fallback
  const categoryUsage = USAGE_CO2_G_PER_KM[vehicleCategory];
  const rawUsage = categoryUsage?.[fuelType];
  const usageCO2GPerKm: number =
    options?.usageCO2GPerKmOverride ??
    (rawUsage != null ? rawUsage : USAGE_CO2_FALLBACK_G_PER_KM);

  // Life-used ratio (most constraining factor: km or age)
  const vehicleAgeYears = Math.max(0, currentYear - yearOfManufacture);
  const kmRatio = Math.min(1, currentMileageKm / lifespan.maxKm);
  const yearRatio = Math.min(1, vehicleAgeYears / lifespan.maxYears);
  const lifeUsedRatio = Math.max(kmRatio, yearRatio);
  const percentLifeRemaining = Math.max(0, (1 - lifeUsedRatio) * 100);

  // Remaining life
  const remainingLifeKm = Math.max(0, lifespan.maxKm - currentMileageKm);
  const remainingLifeByKm = remainingLifeKm / annualKm;
  const remainingLifeByYears = Math.max(0, lifespan.maxYears - vehicleAgeYears);
  const remainingLifeYears = Math.max(0, Math.min(remainingLifeByKm, remainingLifeByYears));

  // CO2 saved = full manufacturing CO2 (no proration).
  // The buyer avoids triggering a new manufacturing run, regardless of remaining life.
  const manufacturingCO2SavedKg = manufacturingCO2Kg;

  // Usage CO2 over remaining life
  const remainingUsageCO2Kg = Math.round((remainingLifeKm * usageCO2GPerKm) / 1000);

  return {
    manufacturingCO2SavedKg,
    remainingLifeKm,
    remainingLifeYears: parseFloat(remainingLifeYears.toFixed(1)),
    percentLifeRemaining: parseFloat(percentLifeRemaining.toFixed(1)),
    newVehicleManufacturingCO2Kg: manufacturingCO2Kg,
    remainingUsageCO2Kg,
    equivalences: computeEquivalences(manufacturingCO2SavedKg),
    savingsCategory: determineSavingsCategory(manufacturingCO2SavedKg),
  };
}
