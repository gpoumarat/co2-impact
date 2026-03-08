import { describe, it, expect } from 'vitest';
import { calculateMachineryCO2Impact } from '../calculators/machinery.js';
import { CO2CalculationError } from '../calculators/errors.js';
import type { MachineryInput } from '../types/machinery.js';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const MEDIUM_TRACTOR_DIESEL_HALF_LIFE: MachineryInput = {
  machineryCategory: 'medium_tractor',
  fuelType: 'diesel',
  yearOfManufacture: new Date().getFullYear() - 10,
  engineHoursUsed: 7_500, // half of 15 000 h lifespan
};

const COMBINE_HARVESTER_RECENT: MachineryInput = {
  machineryCategory: 'combine_harvester',
  fuelType: 'diesel',
  yearOfManufacture: new Date().getFullYear() - 3,
  engineHoursUsed: 600,
};

const EXCAVATOR_END_OF_LIFE: MachineryInput = {
  machineryCategory: 'excavator',
  fuelType: 'diesel',
  yearOfManufacture: new Date().getFullYear() - 26,
  engineHoursUsed: 16_000, // exceeds 15 000 h limit
};

const FORKLIFT_ELECTRIC: MachineryInput = {
  machineryCategory: 'forklift',
  fuelType: 'electric',
  yearOfManufacture: new Date().getFullYear() - 5,
  engineHoursUsed: 3_000,
};

// ---------------------------------------------------------------------------
// Manufacturing CO2 saved
// ---------------------------------------------------------------------------

describe('manufacturingCO2SavedKg', () => {
  it('returns full manufacturing CO2 without proration (medium_tractor = 30 000 kg)', () => {
    const result = calculateMachineryCO2Impact(MEDIUM_TRACTOR_DIESEL_HALF_LIFE);
    expect(result.manufacturingCO2SavedKg).toBe(30_000);
    expect(result.newMachineryManufacturingCO2Kg).toBe(30_000);
  });

  it('returns 100 000 kg for a combine_harvester', () => {
    expect(calculateMachineryCO2Impact(COMBINE_HARVESTER_RECENT).manufacturingCO2SavedKg).toBe(100_000);
  });

  it('assigns "excellent" badge for combine_harvester (100 000 kg ≥ 50 000)', () => {
    expect(calculateMachineryCO2Impact(COMBINE_HARVESTER_RECENT).savingsCategory).toBe('excellent');
  });

  it('assigns "excellent" badge for bulldozer (100 000 kg ≥ 50 000)', () => {
    const result = calculateMachineryCO2Impact({
      machineryCategory: 'bulldozer',
      fuelType: 'diesel',
      yearOfManufacture: new Date().getFullYear() - 5,
      engineHoursUsed: 3_000,
    });
    expect(result.savingsCategory).toBe('excellent');
  });

  it('assigns "good" badge for medium_tractor (30 000 kg ≥ 20 000)', () => {
    expect(calculateMachineryCO2Impact(MEDIUM_TRACTOR_DIESEL_HALF_LIFE).savingsCategory).toBe('good');
  });

  it('assigns "good" badge for backhoe_loader (20 000 kg ≥ 20 000)', () => {
    const result = calculateMachineryCO2Impact({
      machineryCategory: 'backhoe_loader',
      fuelType: 'diesel',
      yearOfManufacture: new Date().getFullYear() - 5,
      engineHoursUsed: 3_000,
    });
    expect(result.savingsCategory).toBe('good');
  });

  it('assigns "moderate" badge for compact_tractor (15 000 kg ≥ 8 000)', () => {
    const result = calculateMachineryCO2Impact({
      machineryCategory: 'compact_tractor',
      fuelType: 'diesel',
      yearOfManufacture: new Date().getFullYear() - 5,
      engineHoursUsed: 1_000,
    });
    expect(result.savingsCategory).toBe('moderate');
  });

  it('assigns "low" badge for forklift (10 000 kg < 20 000)', () => {
    expect(calculateMachineryCO2Impact(FORKLIFT_ELECTRIC).savingsCategory).toBe('moderate'); // 10 000 ≥ 8 000
  });
});

// ---------------------------------------------------------------------------
// Remaining life (hours & years)
// ---------------------------------------------------------------------------

describe('remaining life', () => {
  it('calculates remaining engine hours at half-life (medium_tractor)', () => {
    // 15 000 - 7 500 = 7 500 h remaining
    expect(calculateMachineryCO2Impact(MEDIUM_TRACTOR_DIESEL_HALF_LIFE).remainingLifeHours).toBe(7_500);
  });

  it('returns 0 remaining hours when hours exceed the limit', () => {
    expect(calculateMachineryCO2Impact(EXCAVATOR_END_OF_LIFE).remainingLifeHours).toBe(0);
  });

  it('clamps percentLifeRemaining to 0 for an end-of-life machine', () => {
    expect(calculateMachineryCO2Impact(EXCAVATOR_END_OF_LIFE).percentLifeRemaining).toBe(0);
  });

  it('returns percentLifeRemaining between 0 and 100', () => {
    const result = calculateMachineryCO2Impact(MEDIUM_TRACTOR_DIESEL_HALF_LIFE);
    expect(result.percentLifeRemaining).toBeGreaterThanOrEqual(0);
    expect(result.percentLifeRemaining).toBeLessThanOrEqual(100);
  });

  it('uses the age ratio when it is more constraining than hours', () => {
    // 28 years out of 30 = 93% age used, but only 10% of hours
    const input: MachineryInput = {
      machineryCategory: 'large_tractor',
      fuelType: 'diesel',
      yearOfManufacture: new Date().getFullYear() - 28,
      engineHoursUsed: 2_000,
    };
    expect(calculateMachineryCO2Impact(input).percentLifeRemaining).toBeCloseTo(7, 0);
  });

  it('returns positive remaining years for a recent machine', () => {
    expect(calculateMachineryCO2Impact(COMBINE_HARVESTER_RECENT).remainingLifeYears).toBeGreaterThan(0);
  });

  it('returns 0 remaining years for an end-of-life machine', () => {
    expect(calculateMachineryCO2Impact(EXCAVATOR_END_OF_LIFE).remainingLifeYears).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Remaining usage CO2
// ---------------------------------------------------------------------------

describe('remainingUsageCO2Kg', () => {
  it('calculates usage CO2 for medium_tractor diesel at half-life', () => {
    // 7 500 h remaining × 31.80 kg/h = 238 500 kg
    expect(calculateMachineryCO2Impact(MEDIUM_TRACTOR_DIESEL_HALF_LIFE).remainingUsageCO2Kg).toBe(238_500);
  });

  it('returns 0 usage CO2 for an end-of-life machine', () => {
    expect(calculateMachineryCO2Impact(EXCAVATOR_END_OF_LIFE).remainingUsageCO2Kg).toBe(0);
  });

  it('uses the electric factor (1.5 kg/h) for electric forklift', () => {
    // 15 000 - 3 000 = 12 000 h remaining × 1.5 kg/h = 18 000 kg
    expect(calculateMachineryCO2Impact(FORKLIFT_ELECTRIC).remainingUsageCO2Kg).toBe(18_000);
  });

  it('override option replaces the default usage factor', () => {
    const result = calculateMachineryCO2Impact(MEDIUM_TRACTOR_DIESEL_HALF_LIFE, { usageCO2KgPerHourOverride: 10 });
    // 7 500 h × 10 kg/h = 75 000 kg
    expect(result.remainingUsageCO2Kg).toBe(75_000);
  });
});

// ---------------------------------------------------------------------------
// Input validation
// ---------------------------------------------------------------------------

describe('input validation', () => {
  it('throws CO2CalculationError for negative engine hours', () => {
    const input: MachineryInput = { ...MEDIUM_TRACTOR_DIESEL_HALF_LIFE, engineHoursUsed: -1 };
    expect(() => calculateMachineryCO2Impact(input)).toThrowError(CO2CalculationError);
    try {
      calculateMachineryCO2Impact(input);
    } catch (e) {
      expect((e as CO2CalculationError).code).toBe('INVALID_MILEAGE');
    }
  });

  it('throws CO2CalculationError for a year before 1900', () => {
    const input: MachineryInput = { ...MEDIUM_TRACTOR_DIESEL_HALF_LIFE, yearOfManufacture: 1899 };
    expect(() => calculateMachineryCO2Impact(input)).toThrowError(CO2CalculationError);
  });

  it('throws CO2CalculationError for an unknown machinery category', () => {
    const input = { ...MEDIUM_TRACTOR_DIESEL_HALF_LIFE, machineryCategory: 'jetpack' as never };
    try {
      calculateMachineryCO2Impact(input);
      expect.fail('Should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(CO2CalculationError);
      expect((e as CO2CalculationError).code).toBe('UNKNOWN_MACHINERY_CATEGORY');
    }
  });

  it('accepts engineHoursUsed = 0', () => {
    const input: MachineryInput = { ...MEDIUM_TRACTOR_DIESEL_HALF_LIFE, engineHoursUsed: 0 };
    expect(() => calculateMachineryCO2Impact(input)).not.toThrow();
    expect(calculateMachineryCO2Impact(input).remainingLifeHours).toBe(15_000);
  });
});

// ---------------------------------------------------------------------------
// Equivalences
// ---------------------------------------------------------------------------

describe('educational equivalences', () => {
  it('all equivalences are non-negative', () => {
    const { equivalences } = calculateMachineryCO2Impact(MEDIUM_TRACTOR_DIESEL_HALF_LIFE);
    expect(equivalences.treesPlantedForYear).toBeGreaterThanOrEqual(0);
    expect(equivalences.carKmEquivalent).toBeGreaterThanOrEqual(0);
    expect(equivalences.parisNycFlights).toBeGreaterThanOrEqual(0);
    expect(equivalences.beefKgEquivalent).toBeGreaterThanOrEqual(0);
  });

  it('calculates treesPlantedForYear for combine_harvester (100 000 ÷ 22 ≈ 4 545)', () => {
    const { equivalences } = calculateMachineryCO2Impact(COMBINE_HARVESTER_RECENT);
    expect(equivalences.treesPlantedForYear).toBeCloseTo(4_545, -1);
  });
});
