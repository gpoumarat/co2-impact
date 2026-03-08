import type { ItemInput, ItemCO2Result, ItemDomain } from '../types/item.js';
import type { SavingsCategory } from '../types/result.js';
import { CONDITION_FACTOR } from '../types/item.js';
import type { ItemData } from '../data/home-appliances.js';
import { HOME_APPLIANCE_DATA } from '../data/home-appliances.js';
import { ELECTRONICS_DATA } from '../data/electronics.js';
import { FURNITURE_DATA } from '../data/furniture.js';
import { CYCLES_DATA } from '../data/cycles.js';
import { computeEquivalences } from '../utils/equivalences.js';
import { CO2CalculationError } from './errors.js';

export { CO2CalculationError } from './errors.js';

/**
 * CO2 factor for the French electricity mix 2023 (kg CO2eq/kWh, WTW).
 * Source: RTE "Bilan électrique 2023", ADEME Base Carbone 2023.
 */
const KG_CO2_PER_KWH_FR = 0.052;

const DOMAIN_TABLES: Record<ItemDomain, Record<string, ItemData>> = {
  home_appliance: HOME_APPLIANCE_DATA as Record<string, ItemData>,
  electronics:    ELECTRONICS_DATA   as Record<string, ItemData>,
  furniture:      FURNITURE_DATA     as Record<string, ItemData>,
  cycle:          CYCLES_DATA        as Record<string, ItemData>,
};

function resolveItemData(domain: ItemDomain, itemType: string): ItemData {
  const table = DOMAIN_TABLES[domain];
  const data = table[itemType];
  if (data === undefined) {
    throw new CO2CalculationError(
      `Unknown item type "${itemType}" in domain "${domain}"`,
      'UNKNOWN_ITEM_TYPE',
    );
  }
  return data;
}

function determineSavingsCategory(savedKg: number): SavingsCategory {
  if (savedKg >= 300) return 'excellent';
  if (savedKg >= 150) return 'good';
  if (savedKg >= 50)  return 'moderate';
  return 'low';
}

/**
 * Calculates the carbon impact of a second-hand item compared to buying new.
 *
 * Covers: home appliances, electronics/computing, furniture, cycles & light mobility.
 *
 * Same principle as vehicles: buying second-hand avoids triggering the manufacturing
 * of an equivalent new item → CO2 saved = full manufacturing CO2.
 *
 * Remaining life is estimated from the item's age and declared condition.
 * Remaining electrical usage CO2 is calculated where applicable (0 for furniture and bicycle).
 *
 * @param input - Item data available from an auction listing
 * @param options - Optional overrides (e.g. ADEME-sourced manufacturing CO2)
 * @returns Result with CO2 savings, remaining life, and educational equivalences
 * @throws {CO2CalculationError} If the year is invalid or item type is unknown
 */
export function calculateItemCO2Impact(
  input: ItemInput,
  options?: { manufacturingCO2KgOverride?: number },
): ItemCO2Result {
  const { domain, itemType, yearOfManufacture, condition } = input;

  // Year validation
  const currentYear = new Date().getFullYear();
  if (yearOfManufacture < 1900 || yearOfManufacture > currentYear + 1) {
    throw new CO2CalculationError(
      `yearOfManufacture out of range [1900, ${currentYear + 1}]: ${yearOfManufacture}`,
      'INVALID_YEAR',
    );
  }

  const itemData = resolveItemData(domain, itemType);

  // Life calculations
  const ageYears = Math.max(0, currentYear - yearOfManufacture);
  const conditionFactor = CONDITION_FACTOR[condition ?? 'good'];
  const lifeUsedRatio = Math.min(1, ageYears / itemData.averageLifespanYears);
  const remainingLifeYears = Math.max(
    0,
    (itemData.averageLifespanYears - ageYears) * conditionFactor,
  );
  const percentLifeRemaining = Math.max(0, (1 - lifeUsedRatio) * conditionFactor * 100);

  // CO2 saved = full manufacturing CO2 (no proration)
  const manufacturingCO2Kg =
    options?.manufacturingCO2KgOverride ?? itemData.manufacturingCO2Kg;
  const manufacturingCO2SavedKg = manufacturingCO2Kg;

  // Electrical usage CO2 over remaining life (0 if no consumption)
  const remainingUsageCO2Kg = parseFloat(
    (itemData.annualElectricityKwh * KG_CO2_PER_KWH_FR * remainingLifeYears).toFixed(2),
  );

  return {
    manufacturingCO2SavedKg,
    remainingLifeYears: parseFloat(remainingLifeYears.toFixed(1)),
    percentLifeRemaining: parseFloat(percentLifeRemaining.toFixed(1)),
    newItemManufacturingCO2Kg: manufacturingCO2SavedKg,
    remainingUsageCO2Kg,
    equivalences: computeEquivalences(manufacturingCO2SavedKg),
    savingsCategory: determineSavingsCategory(manufacturingCO2SavedKg),
  };
}
