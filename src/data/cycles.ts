// Manufacturing CO2, lifespan, and annual electricity consumption
// for cycles and light mobility vehicles.
// Sources: ADEME "Vélo à assistance électrique" 2022,
//          LCA studies for electric scooters Ademe/Transport & Environnement 2021,
//          ADEME Base Carbone bicycle 2023.

import type { CycleType } from '../types/item.js';
import type { ItemData } from './home-appliances.js';

export { type ItemData };

export const CYCLES_DATA: Record<CycleType, ItemData> = {
  bicycle:          { manufacturingCO2Kg:  80, averageLifespanYears: 15, annualElectricityKwh:   0 },
  // ADEME Base Carbone ID 28328 (Valide générique): 261 kgCO2e/unité — used as live override and fallback
  e_bike:           { manufacturingCO2Kg: 261, averageLifespanYears: 10, annualElectricityKwh:  30 },
  electric_scooter: { manufacturingCO2Kg: 120, averageLifespanYears:  4, annualElectricityKwh:  25 },
  electric_moped:   { manufacturingCO2Kg: 500, averageLifespanYears: 10, annualElectricityKwh: 150 },
};
