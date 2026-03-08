// Manufacturing CO2 per vehicle category, in kg CO2eq.
// Sources: ADEME "Analyse du cycle de vie d'un véhicule électrique" 2016,
//          JRC Well-to-Wheel v5 2020, ADEME Base Carbone 2023.
//
// Electric categories have higher values because battery production
// represents a significant share of total lifecycle CO2.
// Thermal values include: raw material extraction, manufacturing,
// assembly, and painting.

import type { VehicleCategory } from '../types/vehicle.js';

export const MANUFACTURING_CO2_KG: Record<VehicleCategory, number> = {
  city_car:         6_000,   // ~6 t CO2eq  (small city car < 1.4L)
  compact_sedan:    9_000,   // ~9 t CO2eq  (e.g. Golf, 308)
  family_sedan:     12_000,  // ~12 t CO2eq (e.g. Passat, 508)
  compact_suv:      11_000,  // ~11 t CO2eq (e.g. 2008, Captur)
  large_suv:        16_000,  // ~16 t CO2eq (e.g. Peugeot 5008, Touareg)
  light_van:        10_000,  // ~10 t CO2eq (e.g. Berlingo, Transit Connect)
  medium_van:       14_000,  // ~14 t CO2eq (e.g. Transit, Sprinter)
  light_motorcycle: 2_000,   // ~2 t CO2eq  (< 250 cc)
  medium_motorcycle: 3_000,  // ~3 t CO2eq  (250–600 cc)
  heavy_motorcycle: 4_000,   // ~4 t CO2eq  (> 600 cc)
  electric_compact: 10_000,  // ~10 t CO2eq (e.g. Zoe, e-208) — ~30 kWh battery
  electric_family:  15_000,  // ~15 t CO2eq (e.g. Model 3, e-308) — ~60 kWh battery
  electric_suv:     20_000,  // ~20 t CO2eq (e.g. Model Y, e-2008) — ~75 kWh battery
  // ─── Poids lourds & bus ── source: ADEME ACV véhicules lourds 2021 ─────────
  light_truck:      30_000,  // ~30 t CO2eq (porteur léger 3,5–7,5 t)
  medium_truck:     60_000,  // ~60 t CO2eq (porteur 7,5–19 t)
  heavy_truck:      80_000,  // ~80 t CO2eq (porteur lourd > 19 t)
  semi_trailer:     75_000,  // ~75 t CO2eq (tracteur routier)
  minibus:          30_000,  // ~30 t CO2eq (minibus 9–16 places)
  urban_bus:       100_000,  // ~100 t CO2eq (autobus urbain) — source: ADEME Bus 2022
  articulated_bus: 150_000,  // ~150 t CO2eq (bus articulé)
  coach:           120_000,  // ~120 t CO2eq (autocar longue distance)
  electric_bus:    200_000,  // ~200 t CO2eq (bus électrique, batterie ~300 kWh)
};
