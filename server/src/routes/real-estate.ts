import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { calculateRealEstateCO2Impact, CO2CalculationError } from '@co2-impact/vehicle';
import type { RealEstateInput, RealEstateType, DPELabel } from '@co2-impact/vehicle';
import { realEstateSchema } from '../schemas/real-estate.js';
import { getRealEstateConstructionOverride } from '../services/ademe-cache.js';

const realEstate = new Hono();

realEstate.post(
  '/',
  zValidator('json', realEstateSchema, (result, c) => {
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
    const input: RealEstateInput = {
      propertyType:       raw.propertyType as RealEstateType,
      surfaceM2:          raw.surfaceM2,
      yearOfConstruction: raw.yearOfConstruction,
      dpeLabel:           raw.dpeLabel as DPELabel,
    };
    try {
      const constructionOverride = getRealEstateConstructionOverride(input.propertyType);
      const result = calculateRealEstateCO2Impact(
        input,
        constructionOverride != null ? { constructionCO2KgPerM2Override: constructionOverride } : undefined,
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

export default realEstate;
