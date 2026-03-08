import { describe, it, expect } from 'vitest';
import { calculateVehicleCO2Impact, CO2CalculationError } from '../calculators/vehicle.js';
import type { VehicleInput } from '../types/vehicle.js';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const CITY_CAR_PETROL_HALF_LIFE: VehicleInput = {
  vehicleCategory: 'city_car',
  fuelType: 'petrol',
  yearOfManufacture: new Date().getFullYear() - 10,
  currentMileageKm: 100_000, // exactly half of the 200 000 km lifespan
};

const LARGE_SUV_DIESEL_RECENT: VehicleInput = {
  vehicleCategory: 'large_suv',
  fuelType: 'diesel',
  yearOfManufacture: new Date().getFullYear() - 3,
  currentMileageKm: 45_000,
};

const LIGHT_MOTORCYCLE_PETROL_WORN: VehicleInput = {
  vehicleCategory: 'light_motorcycle',
  fuelType: 'petrol',
  yearOfManufacture: new Date().getFullYear() - 12,
  currentMileageKm: 95_000, // 95% of the 100 000 km lifespan
};

const ELECTRIC_SUV_NEW: VehicleInput = {
  vehicleCategory: 'electric_suv',
  fuelType: 'electric',
  yearOfManufacture: new Date().getFullYear() - 1,
  currentMileageKm: 5_000,
};

const LIGHT_VAN_PAST_KM_LIMIT: VehicleInput = {
  vehicleCategory: 'light_van',
  fuelType: 'diesel',
  yearOfManufacture: new Date().getFullYear() - 18,
  currentMileageKm: 280_000, // exceeds the 250 000 km limit
};

// ---------------------------------------------------------------------------
// Manufacturing CO2 saved
// ---------------------------------------------------------------------------

describe('manufacturingCO2SavedKg', () => {
  it('returns the full manufacturing CO2 without proration, regardless of mileage', () => {
    const result = calculateVehicleCO2Impact(CITY_CAR_PETROL_HALF_LIFE);
    expect(result.manufacturingCO2SavedKg).toBe(6_000);
    expect(result.newVehicleManufacturingCO2Kg).toBe(6_000);
  });

  it('returns 20 000 kg for an electric SUV', () => {
    const result = calculateVehicleCO2Impact(ELECTRIC_SUV_NEW);
    expect(result.manufacturingCO2SavedKg).toBe(20_000);
  });

  it('assigns "excellent" badge for electric_suv (20 000 kg ≥ 12 000)', () => {
    expect(calculateVehicleCO2Impact(ELECTRIC_SUV_NEW).savingsCategory).toBe('excellent');
  });

  it('assigns "excellent" badge for large_suv (16 000 kg ≥ 12 000)', () => {
    expect(calculateVehicleCO2Impact(LARGE_SUV_DIESEL_RECENT).savingsCategory).toBe('excellent');
  });

  it('assigns "excellent" badge for family_sedan (12 000 kg ≥ 12 000)', () => {
    const input: VehicleInput = {
      vehicleCategory: 'family_sedan',
      fuelType: 'petrol',
      yearOfManufacture: new Date().getFullYear() - 5,
      currentMileageKm: 60_000,
    };
    expect(calculateVehicleCO2Impact(input).savingsCategory).toBe('excellent'); // 12 000 ≥ 12 000
  });

  it('assigns "moderate" badge for city_car (6 000 kg ≥ 4 000)', () => {
    expect(calculateVehicleCO2Impact(CITY_CAR_PETROL_HALF_LIFE).savingsCategory).toBe('moderate');
  });

  it('assigns "low" badge for light_motorcycle (2 000 kg < 4 000)', () => {
    expect(calculateVehicleCO2Impact(LIGHT_MOTORCYCLE_PETROL_WORN).savingsCategory).toBe('low');
  });
});

// ---------------------------------------------------------------------------
// Remaining life
// ---------------------------------------------------------------------------

describe('remaining life', () => {
  it('calculates remaining mileage correctly at half-life', () => {
    expect(calculateVehicleCO2Impact(CITY_CAR_PETROL_HALF_LIFE).remainingLifeKm).toBe(100_000);
  });

  it('returns 0 remaining km when mileage exceeds the limit', () => {
    expect(calculateVehicleCO2Impact(LIGHT_VAN_PAST_KM_LIMIT).remainingLifeKm).toBe(0);
  });

  it('clamps percentLifeRemaining to 0 for an end-of-life vehicle', () => {
    expect(calculateVehicleCO2Impact(LIGHT_VAN_PAST_KM_LIMIT).percentLifeRemaining).toBe(0);
  });

  it('returns percentLifeRemaining between 0 and 100', () => {
    const result = calculateVehicleCO2Impact(CITY_CAR_PETROL_HALF_LIFE);
    expect(result.percentLifeRemaining).toBeGreaterThanOrEqual(0);
    expect(result.percentLifeRemaining).toBeLessThanOrEqual(100);
  });

  it('uses the age ratio when it is more constraining than mileage', () => {
    // 19 years out of 20 = 95% age used, but only 25% of mileage
    const input: VehicleInput = {
      vehicleCategory: 'city_car',
      fuelType: 'petrol',
      yearOfManufacture: new Date().getFullYear() - 19,
      currentMileageKm: 50_000,
    };
    // lifeUsedRatio = max(0.25, 0.95) = 0.95 → 5% remaining
    expect(calculateVehicleCO2Impact(input).percentLifeRemaining).toBeCloseTo(5, 0);
  });

  it('returns positive remaining years for a recent vehicle', () => {
    expect(calculateVehicleCO2Impact(ELECTRIC_SUV_NEW).remainingLifeYears).toBeGreaterThan(0);
  });

  it('returns 0 remaining years for an end-of-life vehicle', () => {
    expect(calculateVehicleCO2Impact(LIGHT_VAN_PAST_KM_LIMIT).remainingLifeYears).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Remaining usage CO2
// ---------------------------------------------------------------------------

describe('remainingUsageCO2Kg', () => {
  it('calculates usage CO2 with the correct g/km factor (city_car petrol = 180)', () => {
    // 100 000 km remaining × 180 g/km ÷ 1000 = 18 000 kg
    expect(calculateVehicleCO2Impact(CITY_CAR_PETROL_HALF_LIFE).remainingUsageCO2Kg).toBe(18_000);
  });

  it('returns 0 usage CO2 for an end-of-life vehicle', () => {
    expect(calculateVehicleCO2Impact(LIGHT_VAN_PAST_KM_LIMIT).remainingUsageCO2Kg).toBe(0);
  });

  it('uses the electric factor (20 g/km) for EVs', () => {
    // electric_suv: 200 000 - 5 000 = 195 000 km remaining × 20 g/km ÷ 1000 = 3 900 kg
    expect(calculateVehicleCO2Impact(ELECTRIC_SUV_NEW).remainingUsageCO2Kg).toBe(3_900);
  });
});

// ---------------------------------------------------------------------------
// Equivalences
// ---------------------------------------------------------------------------

describe('educational equivalences', () => {
  it('calculates treesPlantedForYear correctly', () => {
    // 6 000 kg ÷ 22 kg/tree/year = 272.7 → 273 trees
    expect(calculateVehicleCO2Impact(CITY_CAR_PETROL_HALF_LIFE).equivalences.treesPlantedForYear).toBe(273);
  });

  it('calculates parisNycFlights as a decimal', () => {
    // 6 000 ÷ 1 800 = 3.33
    expect(calculateVehicleCO2Impact(CITY_CAR_PETROL_HALF_LIFE).equivalences.parisNycFlights).toBeCloseTo(3.33, 1);
  });

  it('calculates carKmEquivalent correctly', () => {
    // 6 000 ÷ 0.193 ≈ 31 088
    const result = calculateVehicleCO2Impact(CITY_CAR_PETROL_HALF_LIFE);
    expect(result.equivalences.carKmEquivalent).toBeCloseTo(31_088, -2);
  });

  it('all equivalences are non-negative', () => {
    const { equivalences } = calculateVehicleCO2Impact(LIGHT_MOTORCYCLE_PETROL_WORN);
    expect(equivalences.treesPlantedForYear).toBeGreaterThanOrEqual(0);
    expect(equivalences.carKmEquivalent).toBeGreaterThanOrEqual(0);
    expect(equivalences.parisNycFlights).toBeGreaterThanOrEqual(0);
    expect(equivalences.beefKgEquivalent).toBeGreaterThanOrEqual(0);
  });
});

// ---------------------------------------------------------------------------
// Input validation
// ---------------------------------------------------------------------------

describe('input validation', () => {
  it('throws CO2CalculationError for negative mileage', () => {
    const input: VehicleInput = { ...CITY_CAR_PETROL_HALF_LIFE, currentMileageKm: -1 };
    try {
      calculateVehicleCO2Impact(input);
      expect.fail('Should have thrown an error');
    } catch (e) {
      expect(e).toBeInstanceOf(CO2CalculationError);
      expect((e as CO2CalculationError).code).toBe('INVALID_MILEAGE');
    }
  });

  it('throws CO2CalculationError for a year before 1900', () => {
    const input: VehicleInput = { ...CITY_CAR_PETROL_HALF_LIFE, yearOfManufacture: 1899 };
    try {
      calculateVehicleCO2Impact(input);
      expect.fail('Should have thrown an error');
    } catch (e) {
      expect(e).toBeInstanceOf(CO2CalculationError);
      expect((e as CO2CalculationError).code).toBe('INVALID_YEAR');
    }
  });

  it('throws CO2CalculationError for a year too far in the future', () => {
    const input: VehicleInput = {
      ...CITY_CAR_PETROL_HALF_LIFE,
      yearOfManufacture: new Date().getFullYear() + 5,
    };
    expect(() => calculateVehicleCO2Impact(input)).toThrow(CO2CalculationError);
  });

  it('does not throw for mileage = 0 (new vehicle on listing)', () => {
    const input: VehicleInput = { ...CITY_CAR_PETROL_HALF_LIFE, currentMileageKm: 0 };
    expect(() => calculateVehicleCO2Impact(input)).not.toThrow();
  });

  it('does not throw for yearOfManufacture = currentYear + 1 (pre-order vehicle)', () => {
    const input: VehicleInput = {
      ...CITY_CAR_PETROL_HALF_LIFE,
      yearOfManufacture: new Date().getFullYear() + 1,
    };
    expect(() => calculateVehicleCO2Impact(input)).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// Graceful degradation (invalid combinations / unknown fuel)
// ---------------------------------------------------------------------------

describe('graceful degradation', () => {
  it('uses the fallback factor (150 g/km) for hydrogen fuel type', () => {
    const input: VehicleInput = {
      vehicleCategory: 'compact_sedan',
      fuelType: 'hydrogen',
      yearOfManufacture: new Date().getFullYear() - 2,
      currentMileageKm: 20_000,
    };
    // 200 000 - 20 000 = 180 000 km × 150 g/km ÷ 1000 = 27 000 kg
    const result = calculateVehicleCO2Impact(input);
    expect(result.remainingUsageCO2Kg).toBe(27_000);
  });

  it('still returns a valid result for an unlisted category/fuel combination', () => {
    // heavy_motorcycle + diesel is not in the matrix → fallback
    const input: VehicleInput = {
      vehicleCategory: 'heavy_motorcycle',
      fuelType: 'diesel',
      yearOfManufacture: new Date().getFullYear() - 5,
      currentMileageKm: 30_000,
    };
    expect(() => calculateVehicleCO2Impact(input)).not.toThrow();
    const result = calculateVehicleCO2Impact(input);
    expect(result.manufacturingCO2SavedKg).toBe(4_000);
  });
});

// ---------------------------------------------------------------------------
// Poids lourds & bus
// ---------------------------------------------------------------------------

describe('poids lourds & bus', () => {
  it('semi_trailer diesel: manufacturing CO2 = 75 000 kg, savingsCategory = excellent', () => {
    const result = calculateVehicleCO2Impact({
      vehicleCategory: 'semi_trailer',
      fuelType: 'diesel',
      yearOfManufacture: new Date().getFullYear() - 5,
      currentMileageKm: 400_000,
    });
    expect(result.manufacturingCO2SavedKg).toBe(75_000);
    expect(result.savingsCategory).toBe('excellent');
  });

  it('semi_trailer diesel: remaining life km = 1 200 000 - 400 000 = 800 000', () => {
    const result = calculateVehicleCO2Impact({
      vehicleCategory: 'semi_trailer',
      fuelType: 'diesel',
      yearOfManufacture: new Date().getFullYear() - 5,
      currentMileageKm: 400_000,
    });
    expect(result.remainingLifeKm).toBe(800_000);
    // remaining usage CO2: 800 000 km × 800 g/km ÷ 1000 = 640 000 kg
    expect(result.remainingUsageCO2Kg).toBe(640_000);
  });

  it('urban_bus electric: manufacturing = 100 000 kg, usage = 100 g/km', () => {
    const result = calculateVehicleCO2Impact({
      vehicleCategory: 'urban_bus',
      fuelType: 'electric',
      yearOfManufacture: new Date().getFullYear() - 3,
      currentMileageKm: 100_000,
    });
    expect(result.manufacturingCO2SavedKg).toBe(100_000);
    // remaining km: 600 000 - 100 000 = 500 000 × 100 g/km ÷ 1000 = 50 000 kg
    expect(result.remainingUsageCO2Kg).toBe(50_000);
  });

  it('light_truck diesel: correct remaining usage CO2 at half-life', () => {
    // 400 000 km lifespan, at 200 000: remaining = 200 000 km × 300 g/km ÷ 1000 = 60 000 kg
    const result = calculateVehicleCO2Impact({
      vehicleCategory: 'light_truck',
      fuelType: 'diesel',
      yearOfManufacture: new Date().getFullYear() - 7,
      currentMileageKm: 200_000,
    });
    expect(result.manufacturingCO2SavedKg).toBe(30_000);
    expect(result.remainingLifeKm).toBe(200_000);
    expect(result.remainingUsageCO2Kg).toBe(60_000);
  });

  it('electric_bus: manufacturing = 200 000 kg, usage = 100 g/km', () => {
    const result = calculateVehicleCO2Impact({
      vehicleCategory: 'electric_bus',
      fuelType: 'electric',
      yearOfManufacture: new Date().getFullYear() - 2,
      currentMileageKm: 50_000,
    });
    expect(result.manufacturingCO2SavedKg).toBe(200_000);
    // remaining: 600 000 - 50 000 = 550 000 × 100 ÷ 1000 = 55 000 kg
    expect(result.remainingUsageCO2Kg).toBe(55_000);
    expect(result.savingsCategory).toBe('excellent');
  });

  it('heavy_truck at end of life: remainingLifeKm = 0, remainingUsageCO2Kg = 0', () => {
    const result = calculateVehicleCO2Impact({
      vehicleCategory: 'heavy_truck',
      fuelType: 'diesel',
      yearOfManufacture: new Date().getFullYear() - 31,
      currentMileageKm: 1_100_000,
    });
    expect(result.remainingLifeKm).toBe(0);
    expect(result.remainingUsageCO2Kg).toBe(0);
    expect(result.percentLifeRemaining).toBe(0);
  });
});
