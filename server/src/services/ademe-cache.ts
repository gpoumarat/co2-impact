// In-memory cache for ADEME-sourced CO2 values.
// Populated at server startup; per-entry failures are caught and logged.

import type {
  HomeApplianceType,
  ElectronicsType,
  FurnitureType,
  CycleType,
  VehicleCategory,
  ItemDomain,
  ItemType,
  RealEstateType,
} from '@co2-impact/vehicle';
import { fetchAverage } from './ademe-client.js';
import {
  HOME_APPLIANCE_MAPPING,
  ELECTRONICS_MAPPING,
  FURNITURE_MAPPING,
  CYCLE_MAPPING,
  VEHICLE_USAGE_MAPPING,
  REAL_ESTATE_MAPPING,
} from './ademe-mapping.js';
import type { OverrideField, AdemeMappingEntry } from './ademe-mapping.js';

export interface CacheEntry {
  ademeIds: number[];
  value: number;      // in our model's unit (kgCO2 for manufacturing, gCO2/km for usage)
  field: OverrideField;
  fetchedAt: Date;
}

interface AdemeCache {
  homeAppliances: Partial<Record<HomeApplianceType, CacheEntry>>;
  electronics:    Partial<Record<ElectronicsType, CacheEntry>>;
  furniture:      Partial<Record<FurnitureType, CacheEntry>>;
  cycles:         Partial<Record<CycleType, CacheEntry>>;
  vehicleUsage:   Partial<Record<VehicleCategory, CacheEntry>>;
  realEstate:     Partial<Record<RealEstateType, CacheEntry>>;
  populatedAt:    Date | null;
}

export const cache: AdemeCache = {
  homeAppliances: {},
  electronics:    {},
  furniture:      {},
  cycles:         {},
  vehicleUsage:   {},
  realEstate:     {},
  populatedAt:    null,
};

async function populateSection<K extends string>(
  mapping: Partial<Record<K, AdemeMappingEntry>>,
  store: Partial<Record<K, CacheEntry>>,
  label: string,
): Promise<number> {
  let count = 0;
  for (const [key, entry] of Object.entries(mapping) as [K, AdemeMappingEntry][]) {
    try {
      const raw = await fetchAverage(entry.ids);
      const value = raw * (entry.unitMultiplier ?? 1);
      store[key] = { ademeIds: entry.ids, value, field: entry.field, fetchedAt: new Date() };
      count++;
    } catch (err) {
      console.warn(`[ADEME] Failed to fetch ${label}.${key}:`, (err as Error).message);
    }
  }
  return count;
}

// Populate / refresh all mapped entries.
// Per-entry failures are caught and logged; partial success is acceptable.
export async function populateCache(): Promise<void> {
  let total = 0;
  total += await populateSection(HOME_APPLIANCE_MAPPING, cache.homeAppliances, 'home_appliance');
  total += await populateSection(ELECTRONICS_MAPPING,    cache.electronics,    'electronics');
  total += await populateSection(FURNITURE_MAPPING,      cache.furniture,      'furniture');
  total += await populateSection(CYCLE_MAPPING,          cache.cycles,         'cycle');
  total += await populateSection(VEHICLE_USAGE_MAPPING,  cache.vehicleUsage,   'vehicle_usage');
  total += await populateSection(REAL_ESTATE_MAPPING,    cache.realEstate,     'real_estate');
  cache.populatedAt = new Date();
  console.log(`[ADEME] Cache populated: ${total} entries`);
}

// Total number of mapped entries across all sections
export function totalMappings(): number {
  return (
    Object.keys(HOME_APPLIANCE_MAPPING).length +
    Object.keys(ELECTRONICS_MAPPING).length +
    Object.keys(FURNITURE_MAPPING).length +
    Object.keys(CYCLE_MAPPING).length +
    Object.keys(VEHICLE_USAGE_MAPPING).length +
    Object.keys(REAL_ESTATE_MAPPING).length
  );
}

// Count populated cache entries
export function entriesCached(): number {
  return (
    Object.keys(cache.homeAppliances).length +
    Object.keys(cache.electronics).length +
    Object.keys(cache.furniture).length +
    Object.keys(cache.cycles).length +
    Object.keys(cache.vehicleUsage).length +
    Object.keys(cache.realEstate).length
  );
}

// Helpers used by route handlers

export function getItemManufacturingOverride(
  domain: ItemDomain,
  itemType: ItemType,
): number | undefined {
  let entry: CacheEntry | undefined;
  switch (domain) {
    case 'home_appliance':
      entry = cache.homeAppliances[itemType as HomeApplianceType];
      break;
    case 'electronics':
      entry = cache.electronics[itemType as ElectronicsType];
      break;
    case 'furniture':
      entry = cache.furniture[itemType as FurnitureType];
      break;
    case 'cycle':
      entry = cache.cycles[itemType as CycleType];
      break;
  }
  return entry?.field === 'manufacturingCO2Kg' ? entry.value : undefined;
}

export function getVehicleUsageOverride(
  category: VehicleCategory,
): number | undefined {
  const entry = cache.vehicleUsage[category];
  return entry?.field === 'usageCO2GPerKm' ? entry.value : undefined;
}

export function getRealEstateConstructionOverride(
  propertyType: RealEstateType,
): number | undefined {
  const entry = cache.realEstate[propertyType];
  return entry?.field === 'constructionCO2KgPerM2' ? entry.value : undefined;
}

// Detailed cache inspection

export interface CacheEntryDetail {
  key: string;
  ademeIds: number[];
  value: number;
  field: OverrideField;
  fetchedAt: Date;
}

export interface SectionSummary {
  cached: CacheEntryDetail[];
  failed: string[];
}

function buildSection<K extends string>(
  sectionCache: Partial<Record<K, CacheEntry>>,
  mapping: Partial<Record<K, AdemeMappingEntry>>,
): SectionSummary {
  const cached: CacheEntryDetail[] = [];
  const failed: string[] = [];
  for (const [key, entry] of Object.entries(mapping) as [K, AdemeMappingEntry][]) {
    const hit = sectionCache[key as K];
    if (hit) {
      cached.push({ key, ademeIds: hit.ademeIds, value: hit.value, field: hit.field, fetchedAt: hit.fetchedAt });
    } else {
      failed.push(key);
    }
  }
  return { cached, failed };
}

export function getCacheDetails(): Record<string, SectionSummary> {
  return {
    home_appliance: buildSection(cache.homeAppliances, HOME_APPLIANCE_MAPPING),
    electronics:    buildSection(cache.electronics,    ELECTRONICS_MAPPING),
    furniture:      buildSection(cache.furniture,      FURNITURE_MAPPING),
    cycle:          buildSection(cache.cycles,         CYCLE_MAPPING),
    vehicle_usage:  buildSection(cache.vehicleUsage,   VEHICLE_USAGE_MAPPING),
    real_estate:    buildSection(cache.realEstate,     REAL_ESTATE_MAPPING),
  };
}
