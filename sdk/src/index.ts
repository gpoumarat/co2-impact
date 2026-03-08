// Public API for @co2-impact/sdk

export { Co2ImpactClient } from './client.js';
export { Co2ImpactApiError } from './errors.js';

export type {
  Co2ImpactClientOptions,
  HealthResponse,
  AdemeStatusResponse,
  CatalogResponse,
} from './client.js';

// Re-export input/result types from the lib for consumer convenience
export type {
  VehicleInput,
  VehicleCO2Result,
  VehicleCategory,
  FuelType,
  ItemInput,
  ItemCO2Result,
  ItemDomain,
  ItemType,
  ItemCondition,
  RealEstateInput,
  RealEstateCO2Result,
  RealEstateType,
  DPELabel,
  MachineryInput,
  MachineryCO2Result,
  MachineryCategory,
  MachineryFuelType,
  CO2Equivalences,
  SavingsCategory,
} from '@co2-impact/vehicle';
