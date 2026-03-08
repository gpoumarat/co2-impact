import { z } from 'zod';

export const realEstateSchema = z.object({
  propertyType:       z.enum(['apartment', 'house', 'office', 'commercial']),
  surfaceM2:          z.number().positive(),
  yearOfConstruction: z.number().int().min(1800).max(new Date().getFullYear() + 1),
  dpeLabel:           z.enum(['A', 'B', 'C', 'D', 'E', 'F', 'G']),
});
