// Manufacturing CO2, lifespan, and annual electricity consumption
// for large and small home appliances.
// Sources: ADEME Base Carbone 2023, Product Environmental Footprint (PEF) 2022,
//          ADEME "Eco-conception des équipements électroménagers" 2021.

import type { HomeApplianceType } from '../types/item.js';

export interface ItemData {
  /** Manufacturing CO2 in kg CO2eq (raw materials + manufacturing + transport) */
  manufacturingCO2Kg: number;
  /** Average useful lifespan in years */
  averageLifespanYears: number;
  /** Typical annual electricity consumption in kWh */
  annualElectricityKwh: number;
}

export const HOME_APPLIANCE_DATA: Record<HomeApplianceType, ItemData> = {
  washing_machine: { manufacturingCO2Kg: 250, averageLifespanYears: 12, annualElectricityKwh: 175  },
  dishwasher:      { manufacturingCO2Kg: 200, averageLifespanYears: 12, annualElectricityKwh: 250  },
  refrigerator:    { manufacturingCO2Kg: 280, averageLifespanYears: 15, annualElectricityKwh: 220  },
  freezer:         { manufacturingCO2Kg: 200, averageLifespanYears: 15, annualElectricityKwh: 300  },
  clothes_dryer:   { manufacturingCO2Kg: 200, averageLifespanYears: 12, annualElectricityKwh: 400  },
  oven_stove:      { manufacturingCO2Kg: 160, averageLifespanYears: 15, annualElectricityKwh: 100  },
  air_conditioner: { manufacturingCO2Kg: 400, averageLifespanYears: 12, annualElectricityKwh: 800  },
  microwave:       { manufacturingCO2Kg:  80, averageLifespanYears: 10, annualElectricityKwh:  60  },
  water_heater:    { manufacturingCO2Kg: 160, averageLifespanYears: 12, annualElectricityKwh: 1800 },
  vacuum_cleaner:  { manufacturingCO2Kg:  40, averageLifespanYears: 10, annualElectricityKwh:  45  },
};
