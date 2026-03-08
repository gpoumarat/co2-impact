import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { calculateMachineryCO2Impact, CO2CalculationError } from '@co2-impact/vehicle';
import type { MachineryInput } from '@co2-impact/vehicle';
import { machinerySchema } from '../schemas/machinery.js';

const machinery = new Hono();

machinery.post(
  '/',
  zValidator('json', machinerySchema, (result, c) => {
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
    const input: MachineryInput = {
      machineryCategory: raw.machineryCategory,
      fuelType: raw.fuelType,
      yearOfManufacture: raw.yearOfManufacture,
      engineHoursUsed: raw.engineHoursUsed,
    };
    try {
      const result = calculateMachineryCO2Impact(input);
      return c.json(result);
    } catch (e) {
      if (e instanceof CO2CalculationError) {
        return c.json({ error: e.code, message: e.message }, 400);
      }
      throw e;
    }
  },
);

export default machinery;
