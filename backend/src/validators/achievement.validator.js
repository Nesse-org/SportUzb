import { z } from 'zod';
import { MEDALS, SPORTS } from '../config/constants.js';

export const achievementQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createAchievementSchema = z.object({
  competitionName: z.string().trim().min(2).max(150),
  sport: z.enum(SPORTS).nullable().optional(),
  date: z
    .string()
    .date('Sana YYYY-MM-DD formatida bo‘lishi kerak')
    .refine((value) => value <= new Date().toISOString().slice(0, 10), 'Yutuq sanasi kelajakda bo‘lishi mumkin emas')
    .transform((value) => new Date(`${value}T00:00:00.000Z`)),
  place: z.number().int().min(1).max(10000).nullable().optional(),
  medal: z.enum(MEDALS).default('none'),
  description: z.string().trim().max(500).nullable().optional(),
}).strict();

export const achievementIdSchema = z.object({
  id: z.string().uuid(),
});
