import { z } from 'zod';
import { SPORTS } from '../config/constants.js';

export const famousAthleteSearchSchema = z.object({
  q: z.string().trim().min(2, 'Kamida 2 ta harf kiriting').max(80, 'Qidiruv so‘rovi juda uzun'),
  sport: z.enum(SPORTS).optional(),
}).strict();

export const famousAthleteFeaturedSchema = z.object({
  sport: z.enum(SPORTS).optional(),
}).strict();
