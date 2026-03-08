// Manufacturing CO2 and lifespan for common furniture.
// Furniture has no electricity consumption → annualElectricityKwh = 0.
// Sources: ADEME PEF (Product Environmental Footprint) 2021,
//          LCA studies for wood/fabric/metal furniture, FCBA Institut 2020.

import type { FurnitureType } from '../types/item.js';
import type { ItemData } from './home-appliances.js';

export { type ItemData };

export const FURNITURE_DATA: Record<FurnitureType, ItemData> = {
  sofa:         { manufacturingCO2Kg: 300, averageLifespanYears: 15, annualElectricityKwh: 0 },
  dining_set:   { manufacturingCO2Kg: 150, averageLifespanYears: 25, annualElectricityKwh: 0 },
  bed_mattress: { manufacturingCO2Kg: 350, averageLifespanYears: 12, annualElectricityKwh: 0 },
  wardrobe:     { manufacturingCO2Kg: 200, averageLifespanYears: 25, annualElectricityKwh: 0 },
  desk:         { manufacturingCO2Kg: 120, averageLifespanYears: 20, annualElectricityKwh: 0 },
  office_chair: { manufacturingCO2Kg:  70, averageLifespanYears: 12, annualElectricityKwh: 0 },
};
