import { z } from 'zod';
import { EXPERIENCE_LEVELS, SPORTS } from '../config/constants.js';

const optionalText = (max, label) =>
  z.string().trim().max(max, `${label} ${max} belgidan oshmasin`).nullable().optional();

export const athleteSearchSchema = z
  .object({
    q: z.string().trim().max(100, 'Qidiruv so‘rovi juda uzun').default(''),
    sport: z.enum(SPORTS).optional(),
    location: z.string().trim().max(80, 'Joylashuv 80 belgidan oshmasin').optional(),
    country: z.string().trim().max(80, 'Davlat 80 belgidan oshmasin').optional(),
    city: z.string().trim().max(80, 'Shahar 80 belgidan oshmasin').optional(),
    weightCategory: z.string().trim().max(40, 'Vazn toifasi 40 belgidan oshmasin').optional(),
    experienceLevel: z.enum(EXPERIENCE_LEVELS).optional(),
    ageMin: z.coerce.number().int().min(0).max(120).optional(),
    ageMax: z.coerce.number().int().min(0).max(120).optional(),
    sort: z.enum(['recent', 'name', 'youngest']).default('recent'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .strict()
  .refine((value) => value.ageMin === undefined || value.ageMax === undefined || value.ageMin <= value.ageMax, {
    message: 'Minimal yosh maksimal yoshdan katta bo‘lishi mumkin emas',
    path: ['ageMax'],
  });

const profileSchema = z
  .object({
    sport: z.enum(SPORTS).optional(),
    birthDate: z
      .string()
      .date('Tug‘ilgan sana YYYY-MM-DD formatida bo‘lishi kerak')
      .refine((value) => value <= new Date().toISOString().slice(0, 10), 'Tug‘ilgan sana kelajakda bo‘lishi mumkin emas')
      .transform((value) => new Date(`${value}T00:00:00.000Z`))
      .nullable()
      .optional(),
    country: optionalText(80, 'Davlat'),
    city: optionalText(80, 'Shahar'),
    weightCategory: optionalText(40, 'Vazn toifasi'),
    heightCm: z.number().int().min(80).max(260).nullable().optional(),
    experienceYears: z.number().int().min(0).max(60).optional(),
    experienceLevel: z.enum(EXPERIENCE_LEVELS).optional(),
    bio: optionalText(1000, 'Biografiya'),
    teamName: optionalText(100, 'Jamoa nomi'),
  })
  .strict();

export const updateAthleteProfileSchema = profileSchema.refine((value) => Object.keys(value).length > 0, {
  message: 'Kamida bitta profil maydonini yuboring',
});

export const athleteIdSchema = z.object({
  id: z.string().uuid(),
});
