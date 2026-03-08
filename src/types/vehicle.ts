// Input types for the vehicle CO2 calculator.
// Uses string-literal unions rather than const enums for
// compatibility with tsup/esbuild in consumer projects.

export type VehicleCategory =
  | 'city_car'
  | 'compact_sedan'
  | 'family_sedan'
  | 'compact_suv'
  | 'large_suv'
  | 'light_van'
  | 'medium_van'
  | 'light_motorcycle'
  | 'medium_motorcycle'
  | 'heavy_motorcycle'
  | 'electric_compact'
  | 'electric_family'
  | 'electric_suv'
  // ─── Poids lourds & bus ───────────────────────────────────────────────────
  | 'light_truck'        // Porteur léger 3,5–7,5 t (ex: Master > 3,5t)
  | 'medium_truck'       // Porteur 7,5–19 t
  | 'heavy_truck'        // Porteur lourd > 19 t (porteur 8x4)
  | 'semi_trailer'       // Tracteur routier semi-remorque
  | 'minibus'            // Minibus 9–16 places
  | 'urban_bus'          // Autobus urbain (ex: Citaro)
  | 'articulated_bus'    // Bus articulé
  | 'coach'              // Autocar longue distance
  | 'electric_bus';      // Bus urbain électrique (ex: BYD)

// Companion object for iterating over categories in UIs (dropdowns).
export const VEHICLE_CATEGORIES: Record<VehicleCategory, VehicleCategory> = {
  city_car:           'city_car',
  compact_sedan:      'compact_sedan',
  family_sedan:       'family_sedan',
  compact_suv:        'compact_suv',
  large_suv:          'large_suv',
  light_van:          'light_van',
  medium_van:         'medium_van',
  light_motorcycle:   'light_motorcycle',
  medium_motorcycle:  'medium_motorcycle',
  heavy_motorcycle:   'heavy_motorcycle',
  electric_compact:   'electric_compact',
  electric_family:    'electric_family',
  electric_suv:       'electric_suv',
  light_truck:        'light_truck',
  medium_truck:       'medium_truck',
  heavy_truck:        'heavy_truck',
  semi_trailer:       'semi_trailer',
  minibus:            'minibus',
  urban_bus:          'urban_bus',
  articulated_bus:    'articulated_bus',
  coach:              'coach',
  electric_bus:       'electric_bus',
};

export type FuelType =
  | 'petrol'
  | 'diesel'
  | 'hybrid'
  | 'electric'
  | 'lpg'
  | 'hydrogen';

export const FUEL_TYPES: Record<FuelType, FuelType> = {
  petrol:   'petrol',
  diesel:   'diesel',
  hybrid:   'hybrid',
  electric: 'electric',
  lpg:      'lpg',
  hydrogen: 'hydrogen',
};

export interface VehicleInput {
  vehicleCategory: VehicleCategory;
  fuelType: FuelType;
  yearOfManufacture: number;
  currentMileageKm: number;
  /** Engine displacement in cc, optional — reserved for future data refinement */
  engineDisplacementCc?: number;
  /** Power in kW, optional — reserved for future data refinement */
  powerKw?: number;
}
