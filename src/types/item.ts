// Input and output types for the item CO2 calculator (non-vehicle goods).

import type { CO2Equivalences, SavingsCategory } from './result.js';

// ─── Domains ─────────────────────────────────────────────────────────────────

export type ItemDomain = 'home_appliance' | 'electronics' | 'furniture' | 'cycle';

export const ITEM_DOMAINS: Record<ItemDomain, ItemDomain> = {
  home_appliance: 'home_appliance',
  electronics:    'electronics',
  furniture:      'furniture',
  cycle:          'cycle',
};

// ─── Item types by domain ────────────────────────────────────────────────────

export type HomeApplianceType =
  | 'washing_machine'
  | 'dishwasher'
  | 'refrigerator'
  | 'freezer'
  | 'clothes_dryer'
  | 'oven_stove'
  | 'air_conditioner'
  | 'microwave'
  | 'water_heater'
  | 'vacuum_cleaner';

export type ElectronicsType =
  | 'smartphone'
  | 'laptop'
  | 'desktop_computer'
  | 'tablet'
  | 'small_television'
  | 'large_television'
  | 'game_console'
  | 'imprimante';

export type FurnitureType =
  | 'sofa'
  | 'dining_set'
  | 'bed_mattress'
  | 'wardrobe'
  | 'desk'
  | 'office_chair';

export type CycleType =
  | 'bicycle'
  | 'e_bike'
  | 'electric_scooter'
  | 'electric_moped';

export type ItemType = HomeApplianceType | ElectronicsType | FurnitureType | CycleType;

// Companion objects for populating dropdowns in UI
export const HOME_APPLIANCE_TYPES: Record<HomeApplianceType, HomeApplianceType> = {
  washing_machine: 'washing_machine',
  dishwasher:      'dishwasher',
  refrigerator:    'refrigerator',
  freezer:         'freezer',
  clothes_dryer:   'clothes_dryer',
  oven_stove:      'oven_stove',
  air_conditioner: 'air_conditioner',
  microwave:       'microwave',
  water_heater:    'water_heater',
  vacuum_cleaner:  'vacuum_cleaner',
};

export const ELECTRONICS_TYPES: Record<ElectronicsType, ElectronicsType> = {
  smartphone:        'smartphone',
  laptop:            'laptop',
  desktop_computer:  'desktop_computer',
  tablet:            'tablet',
  small_television:  'small_television',
  large_television:  'large_television',
  game_console:      'game_console',
  imprimante:        'imprimante',
};

export const FURNITURE_TYPES: Record<FurnitureType, FurnitureType> = {
  sofa:         'sofa',
  dining_set:   'dining_set',
  bed_mattress: 'bed_mattress',
  wardrobe:     'wardrobe',
  desk:         'desk',
  office_chair: 'office_chair',
};

export const CYCLE_TYPES: Record<CycleType, CycleType> = {
  bicycle:         'bicycle',
  e_bike:          'e_bike',
  electric_scooter: 'electric_scooter',
  electric_moped:  'electric_moped',
};

// ─── Item condition ───────────────────────────────────────────────────────────

export type ItemCondition = 'good' | 'fair' | 'worn';

/** Factor applied to remaining life based on declared condition. */
export const CONDITION_FACTOR: Record<ItemCondition, number> = {
  good: 1.0,
  fair: 0.7,
  worn: 0.4,
};

// ─── I/O interfaces ───────────────────────────────────────────────────────────

export interface ItemInput {
  domain: ItemDomain;
  itemType: ItemType;
  yearOfManufacture: number;
  /** Item condition. Defaults to 'good' if omitted. */
  condition?: ItemCondition;
}

export interface ItemCO2Result {
  /** CO2 saved by buying second-hand rather than new, in kg CO2eq */
  manufacturingCO2SavedKg: number;

  /** Remaining useful life years (adjusted by condition) */
  remainingLifeYears: number;

  /** Percentage of life remaining (0–100, adjusted by condition) */
  percentLifeRemaining: number;

  /** Manufacturing CO2 of an equivalent new item (= manufacturingCO2SavedKg) */
  newItemManufacturingCO2Kg: number;

  /** Estimated electrical usage CO2 over remaining life, in kg */
  remainingUsageCO2Kg: number;

  equivalences: CO2Equivalences;

  /** Impact badge: excellent ≥ 300 kg, good ≥ 150, moderate ≥ 50, low < 50 */
  savingsCategory: SavingsCategory;
}
