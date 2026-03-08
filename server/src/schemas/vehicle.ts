import { z } from 'zod';

export const vehicleSchema = z.object({
  vehicleCategory: z.enum([
    'city_car',
    'compact_sedan',
    'family_sedan',
    'compact_suv',
    'large_suv',
    'light_van',
    'medium_van',
    'light_motorcycle',
    'medium_motorcycle',
    'heavy_motorcycle',
    'electric_compact',
    'electric_family',
    'electric_suv',
    // ─── Poids lourds & bus ───────────────────────────────────────────────────
    'light_truck',
    'medium_truck',
    'heavy_truck',
    'semi_trailer',
    'minibus',
    'urban_bus',
    'articulated_bus',
    'coach',
    'electric_bus',
  ]),
  fuelType: z.enum(['petrol', 'diesel', 'hybrid', 'electric', 'lpg', 'hydrogen']),
  yearOfManufacture: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  currentMileageKm: z.number().int().min(0),
});
