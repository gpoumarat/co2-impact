import { describe, it, expect } from 'vitest';
import { calculateRealEstateCO2Impact, CO2CalculationError } from '../calculators/real-estate.js';
import type { RealEstateInput } from '../types/real-estate.js';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const CURRENT_YEAR = new Date().getFullYear();

const APARTMENT_100M2: RealEstateInput = {
  propertyType:       'apartment',
  surfaceM2:          100,
  yearOfConstruction: CURRENT_YEAR - 20, // 20 years out of 80 lifespan
  dpeLabel:           'D',
};

const HOUSE_80M2: RealEstateInput = {
  propertyType:       'house',
  surfaceM2:          80,
  yearOfConstruction: CURRENT_YEAR - 5,
  dpeLabel:           'C',
};

const OFFICE_200M2: RealEstateInput = {
  propertyType:       'office',
  surfaceM2:          200,
  yearOfConstruction: CURRENT_YEAR - 10,
  dpeLabel:           'B',
};

const COMMERCIAL_5M2_NEW: RealEstateInput = {
  propertyType:       'commercial',
  surfaceM2:          5,
  yearOfConstruction: CURRENT_YEAR - 1,
  dpeLabel:           'A',
};

const COMMERCIAL_EOL: RealEstateInput = {
  // commercial lifespan is 40 years — this building is past end-of-life
  propertyType:       'commercial',
  surfaceM2:          100,
  yearOfConstruction: CURRENT_YEAR - 50,
  dpeLabel:           'G',
};

// ─── Happy path — one property type per domain ───────────────────────────────

describe('happy path per property type', () => {
  it('calculates an apartment correctly', () => {
    const result = calculateRealEstateCO2Impact(APARTMENT_100M2);
    // 450 kgCO2/m² × 100 m² = 45 000 kg
    expect(result.constructionCO2SavedKg).toBe(45_000);
    expect(result.newBuildingConstructionCO2Kg).toBe(45_000);
    expect(result.savingsCategory).toBe('excellent');
  });

  it('calculates a house correctly', () => {
    const result = calculateRealEstateCO2Impact(HOUSE_80M2);
    // 500 × 80 = 40 000 kg
    expect(result.constructionCO2SavedKg).toBe(40_000);
    expect(result.savingsCategory).toBe('excellent');
  });

  it('calculates an office correctly', () => {
    const result = calculateRealEstateCO2Impact(OFFICE_200M2);
    // 550 × 200 = 110 000 kg
    expect(result.constructionCO2SavedKg).toBe(110_000);
    expect(result.savingsCategory).toBe('excellent');
  });

  it('calculates a small commercial property as "low" savings', () => {
    const result = calculateRealEstateCO2Impact(COMMERCIAL_5M2_NEW);
    // 400 × 5 = 2 000 kg → below 3 000 threshold
    expect(result.constructionCO2SavedKg).toBe(2_000);
    expect(result.savingsCategory).toBe('low');
  });
});

// ─── DPE — annual energy CO2 ─────────────────────────────────────────────────

describe('DPE annual energy CO2', () => {
  it('DPE D on 100 m² = 28 × 100 = 2 800 kg/year', () => {
    expect(calculateRealEstateCO2Impact(APARTMENT_100M2).annualEnergyCO2Kg).toBe(2_800);
  });

  it('DPE A gives the lowest annual energy CO2', () => {
    const resultA = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, dpeLabel: 'A' });
    const resultG = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, dpeLabel: 'G' });
    // A: 3 × 100 = 300 kg/year, G: 100 × 100 = 10 000 kg/year
    expect(resultA.annualEnergyCO2Kg).toBe(300);
    expect(resultG.annualEnergyCO2Kg).toBe(10_000);
    expect(resultA.annualEnergyCO2Kg).toBeLessThan(resultG.annualEnergyCO2Kg);
  });

  it('DPE label only affects annualEnergyCO2Kg, not constructionCO2SavedKg', () => {
    const resultA = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, dpeLabel: 'A' });
    const resultG = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, dpeLabel: 'G' });
    expect(resultA.constructionCO2SavedKg).toBe(resultG.constructionCO2SavedKg);
  });

  it('all DPE labels A–G are accepted without throwing', () => {
    const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;
    for (const dpeLabel of labels) {
      expect(() =>
        calculateRealEstateCO2Impact({ ...APARTMENT_100M2, dpeLabel }),
      ).not.toThrow();
    }
  });
});

// ─── Construction CO2 saved ───────────────────────────────────────────────────

describe('constructionCO2SavedKg', () => {
  it('construction CO2 saved is independent of building age', () => {
    const young = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, yearOfConstruction: CURRENT_YEAR - 2 });
    const old   = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, yearOfConstruction: CURRENT_YEAR - 70 });
    expect(young.constructionCO2SavedKg).toBe(old.constructionCO2SavedKg);
  });

  it('savings scale linearly with surface area', () => {
    const r50  = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, surfaceM2: 50 });
    const r100 = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, surfaceM2: 100 });
    expect(r100.constructionCO2SavedKg).toBe(r50.constructionCO2SavedKg * 2);
  });

  it('"excellent" badge at ≥ 20 000 kg', () => {
    // 450 × 45 = 20 250 kg → excellent
    const result = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, surfaceM2: 45 });
    expect(result.savingsCategory).toBe('excellent');
  });

  it('"good" badge between 10 000 and 19 999 kg', () => {
    // 450 × 23 = 10 350 → good
    const result = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, surfaceM2: 23 });
    expect(result.savingsCategory).toBe('good');
  });

  it('"moderate" badge between 3 000 and 9 999 kg', () => {
    // 450 × 10 = 4 500 → moderate
    const result = calculateRealEstateCO2Impact({ ...APARTMENT_100M2, surfaceM2: 10 });
    expect(result.savingsCategory).toBe('moderate');
  });
});

// ─── Remaining life calculations ─────────────────────────────────────────────

describe('remaining life', () => {
  it('apartment 20 years old: 60 years remaining, 75% life remaining', () => {
    const result = calculateRealEstateCO2Impact(APARTMENT_100M2);
    // 80 - 20 = 60 years, (1 - 20/80) * 100 = 75%
    expect(result.remainingLifeYears).toBe(60);
    expect(result.percentLifeRemaining).toBe(75);
  });

  it('end-of-life building: 0 years and 0% remaining', () => {
    // commercial lifespan 40 years, age 50 years → past end-of-life
    const result = calculateRealEstateCO2Impact(COMMERCIAL_EOL);
    expect(result.remainingLifeYears).toBe(0);
    expect(result.percentLifeRemaining).toBe(0);
  });

  it('percentLifeRemaining is between 0 and 100', () => {
    const result = calculateRealEstateCO2Impact(HOUSE_80M2);
    expect(result.percentLifeRemaining).toBeGreaterThanOrEqual(0);
    expect(result.percentLifeRemaining).toBeLessThanOrEqual(100);
  });
});

// ─── Override option (ADEME integration) ─────────────────────────────────────

describe('constructionCO2KgPerM2Override', () => {
  it('uses the override value instead of the default', () => {
    const result = calculateRealEstateCO2Impact(
      APARTMENT_100M2,
      { constructionCO2KgPerM2Override: 600 },
    );
    // 600 × 100 = 60 000 kg (default would be 450 × 100 = 45 000)
    expect(result.constructionCO2SavedKg).toBe(60_000);
    expect(result.newBuildingConstructionCO2Kg).toBe(60_000);
  });

  it('result without override matches hardcoded data', () => {
    const withoutOverride = calculateRealEstateCO2Impact(APARTMENT_100M2);
    const withDefault     = calculateRealEstateCO2Impact(
      APARTMENT_100M2,
      { constructionCO2KgPerM2Override: 450 },
    );
    expect(withoutOverride.constructionCO2SavedKg).toBe(withDefault.constructionCO2SavedKg);
  });
});

// ─── Input validation ─────────────────────────────────────────────────────────

describe('input validation', () => {
  it('throws CO2CalculationError with UNKNOWN_PROPERTY_TYPE for an unknown type', () => {
    const input = {
      propertyType:       'castle' as never,
      surfaceM2:          100,
      yearOfConstruction: CURRENT_YEAR - 10,
      dpeLabel:           'C' as const,
    };
    try {
      calculateRealEstateCO2Impact(input);
      expect.fail('Should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(CO2CalculationError);
      expect((e as CO2CalculationError).code).toBe('UNKNOWN_PROPERTY_TYPE');
    }
  });

  it('throws CO2CalculationError with INVALID_YEAR for year before 1800', () => {
    const input: RealEstateInput = { ...APARTMENT_100M2, yearOfConstruction: 1799 };
    try {
      calculateRealEstateCO2Impact(input);
      expect.fail('Should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(CO2CalculationError);
      expect((e as CO2CalculationError).code).toBe('INVALID_YEAR');
    }
  });

  it('throws CO2CalculationError for a year too far in the future', () => {
    const input: RealEstateInput = {
      ...APARTMENT_100M2,
      yearOfConstruction: CURRENT_YEAR + 5,
    };
    expect(() => calculateRealEstateCO2Impact(input)).toThrow(CO2CalculationError);
  });

  it('does not throw for yearOfConstruction = currentYear + 1', () => {
    const input: RealEstateInput = {
      ...APARTMENT_100M2,
      yearOfConstruction: CURRENT_YEAR + 1,
    };
    expect(() => calculateRealEstateCO2Impact(input)).not.toThrow();
  });

  it('does not throw for a very old building (year 1850)', () => {
    const input: RealEstateInput = { ...APARTMENT_100M2, yearOfConstruction: 1850 };
    expect(() => calculateRealEstateCO2Impact(input)).not.toThrow();
  });
});

// ─── Educational equivalences ─────────────────────────────────────────────────

describe('educational equivalences', () => {
  it('all equivalences are non-negative', () => {
    const { equivalences } = calculateRealEstateCO2Impact(APARTMENT_100M2);
    expect(equivalences.treesPlantedForYear).toBeGreaterThanOrEqual(0);
    expect(equivalences.carKmEquivalent).toBeGreaterThanOrEqual(0);
    expect(equivalences.parisNycFlights).toBeGreaterThanOrEqual(0);
    expect(equivalences.beefKgEquivalent).toBeGreaterThanOrEqual(0);
  });

  it('apartment 100m² (45 000 kg): ~2045 trees planted for 1 year', () => {
    // Math.round(45 000 / 22) = Math.round(2045.45) = 2045
    const result = calculateRealEstateCO2Impact(APARTMENT_100M2);
    expect(result.equivalences.treesPlantedForYear).toBe(2045);
  });
});
