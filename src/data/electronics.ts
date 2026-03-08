// Manufacturing CO2, lifespan, and annual electricity consumption
// for consumer electronics and computing equipment.
// Sources: ADEME iNUM "Empreinte carbone du numérique" 2022,
//          ARCEP "Pour un numérique soutenable" 2023,
//          ADEME Base Carbone 2023.

import type { ElectronicsType } from '../types/item.js';
import type { ItemData } from './home-appliances.js';

export { type ItemData };

export const ELECTRONICS_DATA: Record<ElectronicsType, ItemData> = {
  // Manufacturing-dominant (> 80% of lifecycle CO2 for digital devices)
  smartphone:       { manufacturingCO2Kg:  80, averageLifespanYears:  4, annualElectricityKwh:   5 },
  laptop:           { manufacturingCO2Kg: 350, averageLifespanYears:  6, annualElectricityKwh:  25 },
  desktop_computer: { manufacturingCO2Kg: 500, averageLifespanYears:  6, annualElectricityKwh: 200 },
  tablet:           { manufacturingCO2Kg: 120, averageLifespanYears:  5, annualElectricityKwh:   8 },
  small_television: { manufacturingCO2Kg: 250, averageLifespanYears: 12, annualElectricityKwh:  80 }, // 40–50"
  large_television: { manufacturingCO2Kg: 500, averageLifespanYears: 12, annualElectricityKwh: 150 }, // 55–75"
  game_console:     { manufacturingCO2Kg: 100, averageLifespanYears:  6, annualElectricityKwh: 100 },
  imprimante:       { manufacturingCO2Kg: 120, averageLifespanYears:  7, annualElectricityKwh:  40 },
};
