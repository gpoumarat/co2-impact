// Static mapping: our type identifiers → ADEME Base Carbone element IDs.
// Only confirmed "Valide générique" mappings are included; absent types fall back to hardcoded values.
// Multiple IDs are averaged (e.g. size variants of the same product).

import type {
  HomeApplianceType,
  ElectronicsType,
  FurnitureType,
  CycleType,
  VehicleCategory,
  RealEstateType,
} from '@co2-impact/vehicle';

export type OverrideField = 'manufacturingCO2Kg' | 'usageCO2GPerKm' | 'constructionCO2KgPerM2';

export interface AdemeMappingEntry {
  ids: number[];           // one or more ADEME element IDs (averaged if multiple)
  field: OverrideField;
  unit: string;            // expected unit from API (Unité_français)
  unitMultiplier?: number; // e.g. kgCO2e/km → gCO2/km: multiply by 1000
}

// ─── Home appliances (manufacturing CO2, kgCO2e/unité) ───────────────────────

export const HOME_APPLIANCE_MAPPING: Partial<Record<HomeApplianceType, AdemeMappingEntry>> = {
  // Avg of 5 kg (305) and 7 kg (342) models → ~323.5 kgCO2e
  washing_machine: { ids: [26982, 26983], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // Avg of standard (271) and compact (235) models → ~253 kgCO2e
  dishwasher:      { ids: [26984, 26985], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // Combiné (fridge-freezer) — only Valide générique entry available
  refrigerator:    { ids: [26976],        field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // Avg of upright armoire (415) and chest coffre (301) → ~358 kgCO2e
  freezer:         { ids: [26977, 26978], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // Avg of condensation (302) and heat-pump (302) models → 302 kgCO2e
  clothes_dryer:   { ids: [26981, 26979], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // Built-in electric oven — no cuisinière (combined) entry in ADEME
  oven_stove:      { ids: [26986],        field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // Mobile unit — no fixed split-system entry available
  air_conditioner: { ids: [28325],        field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  microwave:       { ids: [26989],        field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // 200L electric water heater
  water_heater:    { ids: [28324],        field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // Avg of bagged (47.3) and bagless (52.4) models → ~49.9 kgCO2e
  vacuum_cleaner:  { ids: [26990, 26991], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
};

// ─── Electronics (manufacturing CO2, kgCO2e/unité) ───────────────────────────

export const ELECTRONICS_MAPPING: Partial<Record<ElectronicsType, AdemeMappingEntry>> = {
  smartphone:       { ids: [27010], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  laptop:           { ids: [27002], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // Tower only (without monitor)
  desktop_computer: { ids: [27003], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // Classic tablet
  tablet:           { ids: [27007], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // 40–49 pouces matches our "small" definition (40–50")
  small_television: { ids: [27000], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // 49+ pouces matches our "large" definition (55–75")
  large_television: { ids: [27001], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // Home game console (de salon)
  game_console:     { ids: [27023], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  // imprimante: IDs 20590 and 20606 exist in ADEME but both have Statut = "Archivé" — not usable
};

// ─── Furniture (manufacturing CO2, kgCO2e/unité) ─────────────────────────────
// No furniture entries found in ADEME Base Carbone — all fall back to hardcoded values.

export const FURNITURE_MAPPING: Partial<Record<FurnitureType, AdemeMappingEntry>> = {};

// ─── Cycles (manufacturing CO2, kgCO2e/unité) ────────────────────────────────
// bicycle: no entry in ADEME Base Carbone (confirmed absent).
// electric_moped: no electric cyclomoteur / deux-roues électrique entry found (confirmed absent).
//   Note: cyclomoteur (gasoline moped) IDs 43775–43777 exist (0.0851 kgCO2e/km usage, 2023 data)
//   but CycleType has no gasoline moped, and these are usage factors, not manufacturing.

export const CYCLE_MAPPING: Partial<Record<CycleType, AdemeMappingEntry>> = {
  e_bike:           { ids: [28328], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
  electric_scooter: { ids: [28326], field: 'manufacturingCO2Kg', unit: 'kgCO2e/unité' },
};

// ─── Vehicle usage CO2 (kgCO2e/km → ×1000 → gCO2/km) ────────────────────────
// ADEME provides only fleet-average petrol/diesel figures with no size-category breakdown,
// so per-category overrides are not possible for cars — only motorcycles are mapped here.
//
// Bus/coach entries found in ADEME (IDs 28003, 43770–43774) are reported in kgCO2e/passager.km,
// not per vehicle.km, so they cannot be directly used for our per-vehicle usage model.
// Tracteur, excavatrice, chariot élévateur, and moissonneuse are confirmed absent from ADEME.

export const VEHICLE_USAGE_MAPPING: Partial<Record<VehicleCategory, AdemeMappingEntry>> = {
  // ≤250 cm³ — 43779: 0.087 kgCO2e/km → 87 gCO2/km
  light_motorcycle: { ids: [43779], field: 'usageCO2GPerKm', unit: 'kgCO2e/km', unitMultiplier: 1000 },
};

// ─── Real estate (construction CO2, kgCO2e/m² SHON) ─────────────────────────
// IDs 24300–24302 are a coherent suite (RE2020 / ADEME Base Carbone 2023):
//   Maisons individuelles · Logements collectifs · Bâtiments de bureaux — all Valide générique, kgCO2e/m² SHON
// Commerce: avg of two Valide générique entries (20734: 550 + 20735: 183) → 366.5 kgCO2e/m²

export const REAL_ESTATE_MAPPING: Partial<Record<RealEstateType, AdemeMappingEntry>> = {
  // Maisons individuelles (MI) — 425 kgCO2e/m² SHON
  house:      { ids: [24300], field: 'constructionCO2KgPerM2', unit: 'kgCO2e/m² SHON' },
  // Immeubles de logements collectifs (IC) — 525 kgCO2e/m² SHON
  apartment:  { ids: [24301], field: 'constructionCO2KgPerM2', unit: 'kgCO2e/m² SHON' },
  // Bâtiments de bureaux — 650 kgCO2e/m² SHON
  office:     { ids: [24302], field: 'constructionCO2KgPerM2', unit: 'kgCO2e/m² SHON' },
  // Commerce — avg of 550 (20734) and 183 (20735) → ~366.5 kgCO2e/m²
  commercial: { ids: [20734, 20735], field: 'constructionCO2KgPerM2', unit: 'kgCO2e/m²' },
};
