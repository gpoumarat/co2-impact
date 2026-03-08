import { z } from 'zod';

export const machinerySchema = z.object({
  machineryCategory: z.enum([
    'compact_tractor',
    'medium_tractor',
    'large_tractor',
    'combine_harvester',
    'forage_harvester',
    'sprayer',
    'round_baler',
    'forklift',
    'excavator',
    'wheel_loader',
    'bulldozer',
    'backhoe_loader',
    'motor_grader',
  ]),
  fuelType: z.enum(['diesel', 'electric']),
  yearOfManufacture: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  engineHoursUsed: z.number().int().min(0),
});
