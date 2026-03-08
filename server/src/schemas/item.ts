import { z } from 'zod';

export const itemSchema = z.object({
  domain: z.enum(['home_appliance', 'electronics', 'furniture', 'cycle']),
  itemType: z.string().min(1),
  yearOfManufacture: z.number().int().max(new Date().getFullYear() + 1),
  condition: z.enum(['good', 'fair', 'worn']).optional(),
});
