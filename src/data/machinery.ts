// CO2 data for agricultural and construction machinery.
// Manufacturing CO2 is expressed per machine unit (kg CO2eq).
// Usage CO2 is expressed per engine hour (kg CO2eq/h).
//
// Diesel usage formula: L/h × 2.65 kgCO2/L (ADEME Base Carbone diesel, WTW)
// Electric usage estimated from motor power × typical load factor × French grid mix (0.052 kgCO2/kWh)
//
// Sources:
//   ADEME "Machines agricoles — ACV" 2021
//   ADEME Base Carbone diesel 2023 (2.65 kgCO2/L WTW)
//   RTE Bilan électrique 2023 (0.052 kgCO2/kWh mix France)

import type { MachineryCategory, MachineryFuelType } from '../types/machinery.js';

export interface MachineryData {
  /** Manufacturing CO2 in kg CO2eq */
  manufacturingCO2Kg: number;
  /** Total engine-hour lifespan */
  maxHours: number;
  /** Maximum age in years before end of useful life */
  maxYears: number;
  /** Average annual engine hours */
  avgAnnualHours: number;
}

export const MACHINERY_DATA: Record<MachineryCategory, MachineryData> = {
  // ─── Agricultural machinery ─────────────────────────────────────────────────
  compact_tractor:   { manufacturingCO2Kg:  15_000, maxHours: 10_000, maxYears: 30, avgAnnualHours: 300 },
  medium_tractor:    { manufacturingCO2Kg:  30_000, maxHours: 15_000, maxYears: 30, avgAnnualHours: 500 },
  large_tractor:     { manufacturingCO2Kg:  60_000, maxHours: 20_000, maxYears: 30, avgAnnualHours: 600 },
  combine_harvester: { manufacturingCO2Kg: 100_000, maxHours:  5_000, maxYears: 25, avgAnnualHours: 200 },
  forage_harvester:  { manufacturingCO2Kg:  80_000, maxHours:  6_000, maxYears: 25, avgAnnualHours: 250 },
  sprayer:           { manufacturingCO2Kg:  30_000, maxHours:  8_000, maxYears: 25, avgAnnualHours: 300 },
  round_baler:       { manufacturingCO2Kg:  10_000, maxHours:  8_000, maxYears: 25, avgAnnualHours: 200 },
  // ─── Construction machinery ──────────────────────────────────────────────────
  forklift:          { manufacturingCO2Kg:  10_000, maxHours: 15_000, maxYears: 20, avgAnnualHours: 750 },
  excavator:         { manufacturingCO2Kg:  50_000, maxHours: 15_000, maxYears: 25, avgAnnualHours: 600 },
  wheel_loader:      { manufacturingCO2Kg:  80_000, maxHours: 15_000, maxYears: 25, avgAnnualHours: 600 },
  bulldozer:         { manufacturingCO2Kg: 100_000, maxHours: 15_000, maxYears: 25, avgAnnualHours: 600 },
  backhoe_loader:    { manufacturingCO2Kg:  20_000, maxHours: 12_000, maxYears: 25, avgAnnualHours: 500 },
  motor_grader:      { manufacturingCO2Kg:  80_000, maxHours: 15_000, maxYears: 25, avgAnnualHours: 600 },
};

/**
 * Usage CO2 per engine hour, in kg CO2eq/h.
 * null = combination not applicable for this machine type.
 */
export const MACHINERY_USAGE_CO2_KG_PER_HOUR: Partial<Record<MachineryCategory, Partial<Record<MachineryFuelType, number | null>>>> = {
  compact_tractor:   { diesel: 13.25, electric:  2.0  },
  medium_tractor:    { diesel: 31.80, electric: null  },
  large_tractor:     { diesel: 66.25, electric: null  },
  combine_harvester: { diesel: 79.50, electric: null  },
  forage_harvester:  { diesel: 66.25, electric: null  },
  sprayer:           { diesel: 26.50, electric: null  },
  round_baler:       { diesel: 13.25, electric: null  },
  forklift:          { diesel:  7.95, electric:  1.5  },
  excavator:         { diesel: 39.75, electric: null  },
  wheel_loader:      { diesel: 53.00, electric: null  },
  bulldozer:         { diesel: 66.25, electric: null  },
  backhoe_loader:    { diesel: 19.90, electric: null  },
  motor_grader:      { diesel: 53.00, electric: null  },
};

/** Fallback usage CO2 (kg/h) for unlisted combinations — diesel average of small machinery */
export const MACHINERY_USAGE_FALLBACK_KG_PER_HOUR = 20;
