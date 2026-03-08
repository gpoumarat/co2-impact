import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { calculateVehicleCO2Impact, CO2CalculationError } from '@co2-impact/vehicle';
import type { VehicleInput } from '@co2-impact/vehicle';
import { vehicleSchema } from '../schemas/vehicle.js';
import { getVehicleUsageOverride } from '../services/ademe-cache.js';

const vehicle = new Hono();

vehicle.post(
  '/',
  zValidator('json', vehicleSchema, (result, c) => {
    if (!result.success) {
      return c.json(
        {
          error: 'VALIDATION_ERROR',
          details: result.error.issues.map(i => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
        400,
      );
    }
  }),
  (c) => {
    const raw = c.req.valid('json');
    const input: VehicleInput = {
      vehicleCategory: raw.vehicleCategory,
      fuelType: raw.fuelType,
      yearOfManufacture: raw.yearOfManufacture,
      currentMileageKm: raw.currentMileageKm,
    };
    try {
      const usageOverride = getVehicleUsageOverride(input.vehicleCategory);
      const result = calculateVehicleCO2Impact(
        input,
        usageOverride != null ? { usageCO2GPerKmOverride: usageOverride } : undefined,
      );
      return c.json(result);
    } catch (e) {
      if (e instanceof CO2CalculationError) {
        return c.json({ error: e.code, message: e.message }, 400);
      }
      throw e;
    }
  },
);

export default vehicle;
