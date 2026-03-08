// Usage CO2 per category × fuel type, in g CO2eq/km.
// Well-To-Wheel (WTW) method: includes fuel production + tailpipe emissions.
// Source: ADEME Base Carbone 2023, French electricity mix 2023.
//
// null = category/fuel combination not applicable.
// Example: an electric city car must be entered with vehicleCategory='electric_compact'.

import type { VehicleCategory, FuelType } from '../types/vehicle.js';

type UsageMatrix = Partial<Record<VehicleCategory, Partial<Record<FuelType, number | null>>>>;

export const USAGE_CO2_G_PER_KM: UsageMatrix = {
  city_car: {
    petrol:  180,
    diesel:  170,
    hybrid:  110,
    lpg:     190,
    electric: null, // use electric_compact instead
  },
  compact_sedan: {
    petrol:  210,
    diesel:  200,
    hybrid:  140,
    lpg:     190,
  },
  family_sedan: {
    petrol:  260,
    diesel:  240,
    hybrid:  140,
    lpg:     190,
  },
  compact_suv: {
    petrol:  210,
    diesel:  200,
    hybrid:  140,
  },
  large_suv: {
    petrol:  260,
    diesel:  240,
    hybrid:  140,
  },
  light_van: {
    petrol:  210,
    diesel:  200,
    lpg:     190,
  },
  medium_van: {
    petrol:  260,
    diesel:  240,
    lpg:     190,
  },
  // ADEME Base Carbone ID 43779 (Valide générique, 2023 data): 87 gCO2e/km — used as live override and fallback
  light_motorcycle: {
    petrol:  87,
  },
  medium_motorcycle: {
    petrol:  110,
  },
  heavy_motorcycle: {
    petrol:  140,
  },
  // Electric vehicles: French electricity mix 2023 ≈ 20 gCO2eq/km (ADEME)
  electric_compact: {
    electric: 20,
  },
  electric_family: {
    electric: 20,
  },
  electric_suv: {
    electric: 20,
  },
  // ─── Poids lourds & bus ── source: ADEME Base Carbone 2023, JRC WTW v5 ──────
  light_truck: {
    diesel:   300,
    petrol:   320,
    electric:  50,
    hydrogen:  50,
  },
  medium_truck: {
    diesel: 500,
    lpg:    450,
  },
  heavy_truck: {
    diesel:   900,
    hydrogen: 200,
  },
  semi_trailer: {
    diesel:   800,
    hydrogen: 180,
  },
  minibus: {
    diesel:   250,
    petrol:   280,
    electric:  60,
  },
  urban_bus: {
    diesel:   800,
    electric: 100,
    hybrid:   500,
    hydrogen: 150,
  },
  articulated_bus: {
    diesel:   1000,
    electric:  120,
  },
  coach: {
    diesel:   600,
    hydrogen: 130,
  },
  electric_bus: {
    electric: 100,
  },
};

/**
 * Fallback value for unknown combinations (e.g. hydrogen, or future vehicle types).
 * Conservative estimate of 150 gCO2eq/km.
 */
export const USAGE_CO2_FALLBACK_G_PER_KM = 150;
