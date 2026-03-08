import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { calculateItemCO2Impact, CO2CalculationError } from '@co2-impact/vehicle';
import type { ItemInput, ItemType } from '@co2-impact/vehicle';
import { itemSchema } from '../schemas/item.js';
import { getItemManufacturingOverride } from '../services/ademe-cache.js';

const item = new Hono();

item.post(
  '/',
  zValidator('json', itemSchema, (result, c) => {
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
    const input: ItemInput = {
      domain: raw.domain,
      itemType: raw.itemType as ItemType,
      yearOfManufacture: raw.yearOfManufacture,
      ...(raw.condition != null ? { condition: raw.condition } : {}),
    };
    try {
      const mfgOverride = getItemManufacturingOverride(input.domain, input.itemType as ItemType);
      const result = calculateItemCO2Impact(
        input,
        mfgOverride != null ? { manufacturingCO2KgOverride: mfgOverride } : undefined,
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

export default item;
