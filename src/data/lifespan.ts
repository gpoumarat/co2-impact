// Lifespan and average annual mileage per vehicle category.
// Source: ADEME, INSEE survey on vehicle retention duration 2022.

import type { VehicleCategory } from '../types/vehicle.js';

export interface VehicleLifespan {
  /** Total mileage before end of useful life */
  maxKm: number;
  /** Maximum age in years before end of useful life */
  maxYears: number;
}

export const VEHICLE_LIFESPAN: Record<VehicleCategory, VehicleLifespan> = {
  city_car:          { maxKm: 200_000,    maxYears: 20 },
  compact_sedan:     { maxKm: 200_000,    maxYears: 20 },
  family_sedan:      { maxKm: 200_000,    maxYears: 20 },
  compact_suv:       { maxKm: 200_000,    maxYears: 20 },
  large_suv:         { maxKm: 200_000,    maxYears: 20 },
  light_van:         { maxKm: 250_000,    maxYears: 20 },
  medium_van:        { maxKm: 250_000,    maxYears: 20 },
  light_motorcycle:  { maxKm: 100_000,    maxYears: 15 },
  medium_motorcycle: { maxKm: 100_000,    maxYears: 15 },
  heavy_motorcycle:  { maxKm: 100_000,    maxYears: 15 },
  electric_compact:  { maxKm: 200_000,    maxYears: 20 },
  electric_family:   { maxKm: 200_000,    maxYears: 20 },
  electric_suv:      { maxKm: 200_000,    maxYears: 20 },
  // ─── Poids lourds & bus ───────────────────────────────────────────────────
  light_truck:       { maxKm:   400_000,  maxYears: 20 },
  medium_truck:      { maxKm:   600_000,  maxYears: 25 },
  heavy_truck:       { maxKm: 1_000_000,  maxYears: 30 },
  semi_trailer:      { maxKm: 1_200_000,  maxYears: 30 },
  minibus:           { maxKm:   500_000,  maxYears: 20 },
  urban_bus:         { maxKm:   600_000,  maxYears: 15 },
  articulated_bus:   { maxKm:   600_000,  maxYears: 15 },
  coach:             { maxKm:   800_000,  maxYears: 20 },
  electric_bus:      { maxKm:   600_000,  maxYears: 15 },
};

/**
 * Average annual mileage per category (ADEME 2022).
 * Used to convert remaining mileage into remaining years of life.
 */
export const AVERAGE_ANNUAL_KM: Record<VehicleCategory, number> = {
  city_car:          12_000,
  compact_sedan:     14_000,
  family_sedan:      15_000,
  compact_suv:       14_000,
  large_suv:         15_000,
  light_van:         25_000,
  medium_van:        30_000,
  light_motorcycle:  5_000,
  medium_motorcycle: 7_000,
  heavy_motorcycle:  8_000,
  electric_compact:  12_000,
  electric_family:   14_000,
  electric_suv:      14_000,
  // ─── Poids lourds & bus ───────────────────────────────────────────────────
  light_truck:        30_000,
  medium_truck:       50_000,
  heavy_truck:       100_000,
  semi_trailer:      120_000,
  minibus:            40_000,
  urban_bus:          60_000,
  articulated_bus:    60_000,
  coach:              60_000,
  electric_bus:       60_000,
};
