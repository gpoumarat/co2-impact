// Public API for @co2-impact
// Only export what consumer projects need.

// ─── Vehicles ────────────────────────────────────────────────────────────────

export { calculateVehicleCO2Impact, CO2CalculationError } from './calculators/vehicle.js';

export type { VehicleInput, VehicleCategory, FuelType } from './types/vehicle.js';
export type { VehicleCO2Result, CO2Equivalences, SavingsCategory } from './types/result.js';

export { VEHICLE_CATEGORIES, FUEL_TYPES } from './types/vehicle.js';
export { MANUFACTURING_CO2_KG } from './data/manufacturing.js';
export { VEHICLE_LIFESPAN } from './data/lifespan.js';

// ─── Items (home appliances, electronics, furniture, cycles) ─────────────────

export { calculateItemCO2Impact } from './calculators/item.js';

export type {
  ItemInput,
  ItemCO2Result,
  ItemDomain,
  ItemType,
  ItemCondition,
  HomeApplianceType,
  ElectronicsType,
  FurnitureType,
  CycleType,
} from './types/item.js';

export {
  ITEM_DOMAINS,
  HOME_APPLIANCE_TYPES,
  ELECTRONICS_TYPES,
  FURNITURE_TYPES,
  CYCLE_TYPES,
  CONDITION_FACTOR,
} from './types/item.js';

export { HOME_APPLIANCE_DATA } from './data/home-appliances.js';
export { ELECTRONICS_DATA }    from './data/electronics.js';
export { FURNITURE_DATA }      from './data/furniture.js';
export { CYCLES_DATA }         from './data/cycles.js';

// ─── Real estate ─────────────────────────────────────────────────────────────

export { calculateRealEstateCO2Impact } from './calculators/real-estate.js';

export type {
  RealEstateInput,
  RealEstateCO2Result,
  RealEstateType,
  DPELabel,
} from './types/real-estate.js';

export {
  REAL_ESTATE_TYPES,
  DPE_ANNUAL_CO2_KG_PER_M2,
} from './types/real-estate.js';

export { REAL_ESTATE_DATA } from './data/real-estate.js';

// ─── Equivalences (shared, all categories) ───────────────────────────────────

export {
  KG_CO2_PER_TREE_PER_YEAR,
  KG_CO2_PER_CAR_KM,
  KG_CO2_PER_PARIS_NYC_RETURN,
  KG_CO2_PER_KG_BEEF,
} from './utils/equivalences.js';

// ─── Agricultural & construction machinery ───────────────────────────────────

export { calculateMachineryCO2Impact } from './calculators/machinery.js';

export type {
  MachineryInput,
  MachineryCO2Result,
  MachineryCategory,
  MachineryFuelType,
} from './types/machinery.js';

export { MACHINERY_CATEGORIES, MACHINERY_FUEL_TYPES } from './types/machinery.js';
export { MACHINERY_DATA } from './data/machinery.js';
