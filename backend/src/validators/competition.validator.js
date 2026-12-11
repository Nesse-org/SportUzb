import { z } from 'zod';
import { COMPETITION_STATUS, SPORTS } from '../config/constants.js';

export const competitionQuerySchema = z.object({
  sport: z.enum(SPORTS).optional(),
  status: z.enum(COMPETITION_STATUS).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const competitionIdSchema = z.object({
  id: z.string().uuid(),
});

export const competitionRegistrationSchema = z.object({
  weightCategory: z.string().trim().max(40).nullable().optional(),
  note: z.string().trim().max(300).nullable().optional(),
}).strict();
