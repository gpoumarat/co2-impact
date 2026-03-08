// Input and output types for the real-estate CO2 calculator.

import type { CO2Equivalences, SavingsCategory } from './result.js';

// ─── Property types ───────────────────────────────────────────────────────────

export type RealEstateType = 'apartment' | 'house' | 'office' | 'commercial';

// Companion object for iterating over property types in UIs (dropdowns).
export const REAL_ESTATE_TYPES: Record<RealEstateType, RealEstateType> = {
  apartment:  'apartment',
  house:      'house',
  office:     'office',
  commercial: 'commercial',
};

// ─── DPE energy label ─────────────────────────────────────────────────────────

/**
 * French DPE (Diagnostic de Performance Energétique) label, scale A–G.
 * Affects annual operational energy CO2, not construction savings.
 */
export type DPELabel = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

/**
 * Annual CO2 per m² per year for each DPE label, in kg CO2eq/m²/year.
 * Source: ADEME "DPE - Diagnostic de Performance Energétique" 2021,
 * conversion kWhEP/m²/year → kgCO2eq/m²/year using French energy mix factors.
 */
export const DPE_ANNUAL_CO2_KG_PER_M2: Record<DPELabel, number> = {
  A:   3,
  B:   8,
  C:  15,
  D:  28,
  E:  45,
  F:  68,
  G: 100,
};

// ─── I/O interfaces ───────────────────────────────────────────────────────────

export interface RealEstateInput {
  propertyType: RealEstateType;
  /** Net floor area in square metres */
  surfaceM2: number;
  /** Year of construction */
  yearOfConstruction: number;
  /** DPE energy label (A–G). Affects annual energy CO2, not construction savings. */
  dpeLabel: DPELabel;
}

export interface RealEstateCO2Result {
  /**
   * CO2 saved by buying an existing building rather than triggering new construction,
   * in kg CO2eq. Equal to constructionCO2KgPerM2 × surfaceM2.
   */
  constructionCO2SavedKg: number;

  /** Remaining useful life years */
  remainingLifeYears: number;

  /** Percentage of building life remaining (0–100) */
  percentLifeRemaining: number;

  /** Construction CO2 of an equivalent new building (= constructionCO2SavedKg) */
  newBuildingConstructionCO2Kg: number;

  /**
   * Annual operational energy CO2, in kg CO2eq/year.
   * Calculated as DPE_ANNUAL_CO2_KG_PER_M2[dpeLabel] × surfaceM2.
   * Informational — not subtracted from construction savings.
   */
  annualEnergyCO2Kg: number;

  equivalences: CO2Equivalences;

  /** Impact badge: excellent ≥ 20 000 kg, good ≥ 10 000, moderate ≥ 3 000, low < 3 000 */
  savingsCategory: SavingsCategory;
}
