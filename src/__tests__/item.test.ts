import { describe, it, expect } from 'vitest';
import { calculateItemCO2Impact, CO2CalculationError } from '../calculators/item.js';
import type { ItemInput } from '../types/item.js';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const WASHING_MACHINE_GOOD: ItemInput = {
  domain: 'home_appliance',
  itemType: 'washing_machine',
  yearOfManufacture: new Date().getFullYear() - 4, // 4 years out of 12 lifespan
  condition: 'good',
};

const AIR_CONDITIONER_NEW: ItemInput = {
  domain: 'home_appliance',
  itemType: 'air_conditioner',
  yearOfManufacture: new Date().getFullYear() - 1,
  condition: 'good',
};

const VACUUM_CLEANER_WORN: ItemInput = {
  domain: 'home_appliance',
  itemType: 'vacuum_cleaner',
  yearOfManufacture: new Date().getFullYear() - 7,
  condition: 'worn',
};

const LAPTOP_FAIR: ItemInput = {
  domain: 'electronics',
  itemType: 'laptop',
  yearOfManufacture: new Date().getFullYear() - 2,
  condition: 'fair',
};

const LARGE_TELEVISION_GOOD: ItemInput = {
  domain: 'electronics',
  itemType: 'large_television',
  yearOfManufacture: new Date().getFullYear() - 3,
  condition: 'good',
};

const SMARTPHONE_GOOD: ItemInput = {
  domain: 'electronics',
  itemType: 'smartphone',
  yearOfManufacture: new Date().getFullYear() - 1,
  condition: 'good',
};

const SOFA_GOOD: ItemInput = {
  domain: 'furniture',
  itemType: 'sofa',
  yearOfManufacture: new Date().getFullYear() - 5,
  condition: 'good',
};

const DINING_SET_WORN: ItemInput = {
  domain: 'furniture',
  itemType: 'dining_set',
  yearOfManufacture: new Date().getFullYear() - 10,
  condition: 'worn',
};

const BICYCLE_GOOD: ItemInput = {
  domain: 'cycle',
  itemType: 'bicycle',
  yearOfManufacture: new Date().getFullYear() - 5,
  condition: 'good',
};

const E_BIKE_GOOD: ItemInput = {
  domain: 'cycle',
  itemType: 'e_bike',
  yearOfManufacture: new Date().getFullYear() - 2,
  condition: 'good',
};

const ELECTRIC_MOPED_GOOD: ItemInput = {
  domain: 'cycle',
  itemType: 'electric_moped',
  yearOfManufacture: new Date().getFullYear() - 1,
};

// ---------------------------------------------------------------------------
// Happy path — one item per domain
// ---------------------------------------------------------------------------

describe('happy path per domain', () => {
  it('calculates a washing machine in good condition correctly', () => {
    const result = calculateItemCO2Impact(WASHING_MACHINE_GOOD);
    expect(result.manufacturingCO2SavedKg).toBe(250);
    expect(result.newItemManufacturingCO2Kg).toBe(250);
    expect(result.remainingLifeYears).toBeGreaterThan(0);
    expect(result.percentLifeRemaining).toBeGreaterThan(0);
  });

  it('calculates a laptop in fair condition correctly', () => {
    const result = calculateItemCO2Impact(LAPTOP_FAIR);
    expect(result.manufacturingCO2SavedKg).toBe(350);
    expect(result.savingsCategory).toBe('excellent'); // 350 ≥ 300
  });

  it('calculates a sofa correctly (furniture, 0 kWh/year)', () => {
    const result = calculateItemCO2Impact(SOFA_GOOD);
    expect(result.manufacturingCO2SavedKg).toBe(300);
    expect(result.remainingUsageCO2Kg).toBe(0);
  });

  it('calculates a bicycle correctly (cycle, 0 kWh/year)', () => {
    const result = calculateItemCO2Impact(BICYCLE_GOOD);
    expect(result.manufacturingCO2SavedKg).toBe(80);
    expect(result.remainingUsageCO2Kg).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Manufacturing CO2 saved (no proration)
// ---------------------------------------------------------------------------

describe('manufacturingCO2SavedKg', () => {
  it('returns the full manufacturing CO2 regardless of age', () => {
    const result = calculateItemCO2Impact(WASHING_MACHINE_GOOD);
    expect(result.manufacturingCO2SavedKg).toBe(250);
    expect(result.newItemManufacturingCO2Kg).toBe(250);
  });

  it('"excellent" badge for air conditioner (400 kg ≥ 300)', () => {
    expect(calculateItemCO2Impact(AIR_CONDITIONER_NEW).savingsCategory).toBe('excellent');
  });

  it('"excellent" badge for large television (500 kg ≥ 300)', () => {
    expect(calculateItemCO2Impact(LARGE_TELEVISION_GOOD).savingsCategory).toBe('excellent');
  });

  it('"excellent" badge for laptop (350 kg ≥ 300)', () => {
    expect(calculateItemCO2Impact(LAPTOP_FAIR).savingsCategory).toBe('excellent');
  });

  it('"good" badge for small television (250 kg ≥ 150)', () => {
    const input: ItemInput = {
      domain: 'electronics',
      itemType: 'small_television',
      yearOfManufacture: new Date().getFullYear() - 2,
    };
    expect(calculateItemCO2Impact(input).savingsCategory).toBe('good');
  });

  it('"excellent" badge for sofa (300 kg ≥ 300)', () => {
    expect(calculateItemCO2Impact(SOFA_GOOD).savingsCategory).toBe('excellent'); // 300 ≥ 300
  });

  it('"moderate" badge for smartphone (80 kg ≥ 50)', () => {
    expect(calculateItemCO2Impact(SMARTPHONE_GOOD).savingsCategory).toBe('moderate');
  });

  it('"low" badge for vacuum cleaner (40 kg < 50)', () => {
    expect(calculateItemCO2Impact(VACUUM_CLEANER_WORN).savingsCategory).toBe('low');
  });
});

// ---------------------------------------------------------------------------
// Remaining life and condition
// ---------------------------------------------------------------------------

describe('remaining life and condition', () => {
  it('"worn" condition reduces percentLifeRemaining compared to "good"', () => {
    const good = calculateItemCO2Impact({ ...WASHING_MACHINE_GOOD, condition: 'good' });
    const worn = calculateItemCO2Impact({ ...WASHING_MACHINE_GOOD, condition: 'worn' });
    expect(worn.percentLifeRemaining).toBeLessThan(good.percentLifeRemaining);
    expect(worn.remainingLifeYears).toBeLessThan(good.remainingLifeYears);
  });

  it('"fair" condition gives intermediate life between "good" and "worn"', () => {
    const good = calculateItemCO2Impact({ ...WASHING_MACHINE_GOOD, condition: 'good' });
    const fair = calculateItemCO2Impact({ ...WASHING_MACHINE_GOOD, condition: 'fair' });
    const worn = calculateItemCO2Impact({ ...WASHING_MACHINE_GOOD, condition: 'worn' });
    expect(fair.remainingLifeYears).toBeLessThan(good.remainingLifeYears);
    expect(fair.remainingLifeYears).toBeGreaterThan(worn.remainingLifeYears);
  });

  it('default condition (omitted) is equivalent to "good"', () => {
    const { condition: _, ...base } = WASHING_MACHINE_GOOD;
    const withGood       = calculateItemCO2Impact({ ...base, condition: 'good' });
    const withoutCondition = calculateItemCO2Impact(base);
    expect(withoutCondition.remainingLifeYears).toBe(withGood.remainingLifeYears);
    expect(withoutCondition.percentLifeRemaining).toBe(withGood.percentLifeRemaining);
  });

  it('returns 0% life remaining for an end-of-life item', () => {
    const input: ItemInput = {
      domain: 'electronics',
      itemType: 'smartphone',
      yearOfManufacture: new Date().getFullYear() - 10, // 10 years, lifespan = 4 years
    };
    const result = calculateItemCO2Impact(input);
    expect(result.remainingLifeYears).toBe(0);
    expect(result.percentLifeRemaining).toBe(0);
  });

  it('percentLifeRemaining is between 0 and 100', () => {
    const result = calculateItemCO2Impact(SOFA_GOOD);
    expect(result.percentLifeRemaining).toBeGreaterThanOrEqual(0);
    expect(result.percentLifeRemaining).toBeLessThanOrEqual(100);
  });
});

// ---------------------------------------------------------------------------
// Remaining electrical usage CO2
// ---------------------------------------------------------------------------

describe('remainingUsageCO2Kg', () => {
  it('furniture: usage CO2 = 0 (no electricity consumption)', () => {
    expect(calculateItemCO2Impact(SOFA_GOOD).remainingUsageCO2Kg).toBe(0);
    expect(calculateItemCO2Impact(DINING_SET_WORN).remainingUsageCO2Kg).toBe(0);
  });

  it('bicycle: usage CO2 = 0', () => {
    expect(calculateItemCO2Impact(BICYCLE_GOOD).remainingUsageCO2Kg).toBe(0);
  });

  it('e-bike: usage CO2 > 0', () => {
    expect(calculateItemCO2Impact(E_BIKE_GOOD).remainingUsageCO2Kg).toBeGreaterThan(0);
  });

  it('washing machine: usage CO2 is positive and consistent with data (175 kWh/year × 0.052)', () => {
    // 4 years old, lifespan 12, condition good → 8 years remaining
    // usage = 175 × 0.052 × 8 = 72.8 kg
    const result = calculateItemCO2Impact(WASHING_MACHINE_GOOD);
    expect(result.remainingUsageCO2Kg).toBeCloseTo(72.8, 0);
  });

  it('"worn" condition reduces remaining usage CO2 (via reduced life)', () => {
    const good = calculateItemCO2Impact({ ...E_BIKE_GOOD, condition: 'good' });
    const worn = calculateItemCO2Impact({ ...E_BIKE_GOOD, condition: 'worn' });
    expect(worn.remainingUsageCO2Kg).toBeLessThan(good.remainingUsageCO2Kg);
  });

  it('end-of-life item: usage CO2 = 0', () => {
    const input: ItemInput = {
      domain: 'electronics',
      itemType: 'smartphone',
      yearOfManufacture: new Date().getFullYear() - 10,
    };
    expect(calculateItemCO2Impact(input).remainingUsageCO2Kg).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Equivalences
// ---------------------------------------------------------------------------

describe('educational equivalences', () => {
  it('all equivalences are non-negative', () => {
    const { equivalences } = calculateItemCO2Impact(AIR_CONDITIONER_NEW);
    expect(equivalences.treesPlantedForYear).toBeGreaterThanOrEqual(0);
    expect(equivalences.carKmEquivalent).toBeGreaterThanOrEqual(0);
    expect(equivalences.parisNycFlights).toBeGreaterThanOrEqual(0);
    expect(equivalences.beefKgEquivalent).toBeGreaterThanOrEqual(0);
  });

  it('air conditioner (400 kg): ~18 trees planted for 1 year', () => {
    // 400 / 22 = 18.18 → 18
    expect(calculateItemCO2Impact(AIR_CONDITIONER_NEW).equivalences.treesPlantedForYear).toBe(18);
  });
});

// ---------------------------------------------------------------------------
// Input validation
// ---------------------------------------------------------------------------

describe('input validation', () => {
  it('throws CO2CalculationError for an unknown item type in a domain', () => {
    const input = {
      domain: 'home_appliance' as const,
      itemType: 'iron' as never,
      yearOfManufacture: new Date().getFullYear() - 3,
    };
    try {
      calculateItemCO2Impact(input);
      expect.fail('Should have thrown an error');
    } catch (e) {
      expect(e).toBeInstanceOf(CO2CalculationError);
      expect((e as CO2CalculationError).code).toBe('UNKNOWN_ITEM_TYPE');
    }
  });

  it('throws CO2CalculationError for a year before 1900', () => {
    const input: ItemInput = { ...WASHING_MACHINE_GOOD, yearOfManufacture: 1899 };
    try {
      calculateItemCO2Impact(input);
      expect.fail('Should have thrown an error');
    } catch (e) {
      expect(e).toBeInstanceOf(CO2CalculationError);
      expect((e as CO2CalculationError).code).toBe('INVALID_YEAR');
    }
  });

  it('throws CO2CalculationError for a year too far in the future', () => {
    const input: ItemInput = {
      ...WASHING_MACHINE_GOOD,
      yearOfManufacture: new Date().getFullYear() + 5,
    };
    expect(() => calculateItemCO2Impact(input)).toThrow(CO2CalculationError);
  });

  it('does not throw for yearOfManufacture = currentYear + 1', () => {
    const input: ItemInput = {
      ...WASHING_MACHINE_GOOD,
      yearOfManufacture: new Date().getFullYear() + 1,
    };
    expect(() => calculateItemCO2Impact(input)).not.toThrow();
  });

  it('does not throw for an electric moped without a specified condition', () => {
    expect(() => calculateItemCO2Impact(ELECTRIC_MOPED_GOOD)).not.toThrow();
  });
});
