// Input and output types for the machinery CO2 calculator.
// Covers agricultural and construction machinery, which use engine hours
// rather than kilometre mileage as the wear metric.

import type { CO2Equivalences, SavingsCategory } from './result.js';

// ─── Machinery categories ─────────────────────────────────────────────────────

export type MachineryCategory =
  // Agricultural machinery
  | 'compact_tractor'    // Tracteur compact < 80 ch
  | 'medium_tractor'     // Tracteur 80–200 ch
  | 'large_tractor'      // Tracteur > 200 ch
  | 'combine_harvester'  // Moissonneuse-batteuse
  | 'forage_harvester'   // Ensileuse automotrice
  | 'sprayer'            // Pulvérisateur automoteur
  | 'round_baler'        // Presse à balles rondes automotrice
  // Construction machinery
  | 'forklift'           // Chariot élévateur
  | 'excavator'          // Pelle mécanique / excavatrice
  | 'wheel_loader'       // Chargeur sur pneus
  | 'bulldozer'          // Bouteur
  | 'backhoe_loader'     // Tractopelle
  | 'motor_grader';      // Niveleuse

export const MACHINERY_CATEGORIES: Record<MachineryCategory, MachineryCategory> = {
  compact_tractor:   'compact_tractor',
  medium_tractor:    'medium_tractor',
  large_tractor:     'large_tractor',
  combine_harvester: 'combine_harvester',
  forage_harvester:  'forage_harvester',
  sprayer:           'sprayer',
  round_baler:       'round_baler',
  forklift:          'forklift',
  excavator:         'excavator',
  wheel_loader:      'wheel_loader',
  bulldozer:         'bulldozer',
  backhoe_loader:    'backhoe_loader',
  motor_grader:      'motor_grader',
};

export type MachineryFuelType = 'diesel' | 'electric';

export const MACHINERY_FUEL_TYPES: Record<MachineryFuelType, MachineryFuelType> = {
  diesel:   'diesel',
  electric: 'electric',
};

// ─── I/O interfaces ───────────────────────────────────────────────────────────

export interface MachineryInput {
  machineryCategory: MachineryCategory;
  fuelType: MachineryFuelType;
  yearOfManufacture: number;
  /** Current engine hours on the hour meter */
  engineHoursUsed: number;
}

export interface MachineryCO2Result {
  /** CO2 saved by buying second-hand rather than triggering new manufacture, in kg CO2eq */
  manufacturingCO2SavedKg: number;

  /** Remaining engine hours before end of useful life */
  remainingLifeHours: number;

  /** Remaining useful life in years (based on average annual hours) */
  remainingLifeYears: number;

  /** Percentage of machine life remaining (0–100) */
  percentLifeRemaining: number;

  /** Manufacturing CO2 of an equivalent new machine (= manufacturingCO2SavedKg) */
  newMachineryManufacturingCO2Kg: number;

  /** Estimated usage CO2 over remaining life, in kg CO2eq */
  remainingUsageCO2Kg: number;

  equivalences: CO2Equivalences;

  /** Impact badge: excellent ≥ 50 000 kg, good ≥ 20 000, moderate ≥ 8 000, low < 8 000 */
  savingsCategory: SavingsCategory;
}
