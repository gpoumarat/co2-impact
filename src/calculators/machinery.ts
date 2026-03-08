import type { MachineryInput, MachineryCO2Result } from '../types/machinery.js';
import type { SavingsCategory } from '../types/result.js';
import { MACHINERY_DATA, MACHINERY_USAGE_CO2_KG_PER_HOUR, MACHINERY_USAGE_FALLBACK_KG_PER_HOUR } from '../data/machinery.js';
import { computeEquivalences } from '../utils/equivalences.js';
import { CO2CalculationError } from './errors.js';

function determineSavingsCategory(savedKg: number): SavingsCategory {
  if (savedKg >= 50_000) return 'excellent';
  if (savedKg >= 20_000) return 'good';
  if (savedKg >=  8_000) return 'moderate';
  return 'low';
}

/**
 * Calculates the carbon impact of a second-hand agricultural or construction machine compared to buying new.
 *
 * Principle: buying second-hand avoids triggering the manufacture of a new machine.
 * CO2 saved = full manufacturing CO2 of the equivalent new machine (no proration).
 *
 * Wear is expressed in engine hours rather than kilometres.
 *
 * @param input - Machine data (category, fuel, year, engine hours)
 * @param options - Optional overrides (e.g. ADEME-sourced usage CO2 factor)
 * @returns Detailed result with CO2 savings, remaining life, and educational equivalences
 * @throws {CO2CalculationError} If engine hours or year are invalid, or category unknown
 */
export function calculateMachineryCO2Impact(
  input: MachineryInput,
  options?: { usageCO2KgPerHourOverride?: number },
): MachineryCO2Result {
  const { machineryCategory, fuelType, yearOfManufacture, engineHoursUsed } = input;

  if (engineHoursUsed < 0) {
    throw new CO2CalculationError(
      `engineHoursUsed must be >= 0, received: ${engineHoursUsed}`,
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

  const data = MACHINERY_DATA[machineryCategory];
  if (data == null) {
    throw new CO2CalculationError(
      `Unknown machinery category: ${machineryCategory}`,
      'UNKNOWN_MACHINERY_CATEGORY',
    );
  }

  // Resolve usage CO2 factor (kg CO2/h)
  const categoryUsage = MACHINERY_USAGE_CO2_KG_PER_HOUR[machineryCategory];
  const rawUsage = categoryUsage?.[fuelType];
  const usageCO2KgPerHour: number =
    options?.usageCO2KgPerHourOverride ??
    (rawUsage != null ? rawUsage : MACHINERY_USAGE_FALLBACK_KG_PER_HOUR);

  // Life-used ratio (most constraining: hours or age)
  const machineAgeYears = Math.max(0, currentYear - yearOfManufacture);
  const hoursRatio = Math.min(1, engineHoursUsed / data.maxHours);
  const yearRatio  = Math.min(1, machineAgeYears / data.maxYears);
  const lifeUsedRatio = Math.max(hoursRatio, yearRatio);
  const percentLifeRemaining = Math.max(0, (1 - lifeUsedRatio) * 100);

  // Remaining life
  const remainingLifeHours = Math.max(0, data.maxHours - engineHoursUsed);
  const remainingLifeByHours = remainingLifeHours / data.avgAnnualHours;
  const remainingLifeByYears = Math.max(0, data.maxYears - machineAgeYears);
  const remainingLifeYears = Math.max(0, Math.min(remainingLifeByHours, remainingLifeByYears));

  // CO2 saved = full manufacturing CO2 (no proration)
  const manufacturingCO2SavedKg = data.manufacturingCO2Kg;

  // Usage CO2 over remaining life
  const remainingUsageCO2Kg = Math.round(remainingLifeHours * usageCO2KgPerHour);

  return {
    manufacturingCO2SavedKg,
    remainingLifeHours,
    remainingLifeYears: parseFloat(remainingLifeYears.toFixed(1)),
    percentLifeRemaining: parseFloat(percentLifeRemaining.toFixed(1)),
    newMachineryManufacturingCO2Kg: data.manufacturingCO2Kg,
    remainingUsageCO2Kg,
    equivalences: computeEquivalences(manufacturingCO2SavedKg),
    savingsCategory: determineSavingsCategory(manufacturingCO2SavedKg),
  };
}
