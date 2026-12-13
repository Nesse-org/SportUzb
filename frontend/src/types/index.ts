export type Locale = "uz" | "ru" | "en";
export type Role = "athlete" | "coach" | "organization" | "admin";
export interface User {
  _id?: string;
  id?: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  username: string;
  email: string;
  role: Role;
  avatar?: { url?: string; publicId?: string };
  isVerifiedAccount?: boolean;
  createdAt?: string;
}

export interface AthleteProfile {
  id: string;
  userId: string;
  sport: string;
  birthDate: string | null;
  country: string | null;
  city: string | null;
  weightCategory: string | null;
  heightCm: number | null;
  experienceYears: number;
  experienceLevel: string;
  bio: string | null;
  teamName: string | null;
}

export interface Athlete {
  id: string;
  name: string;
  username: string;
  sport: string;
  location: string;
  age?: number | null;
  weight?: number | null;
  weightCategory?: string | null;
  experience?: string;
  experienceLevel?: string;
  experienceYears?: number;
  rating?: number;
  initials: string;
  verified?: boolean;
}

export interface SportsResult {
  id: string;
  sport: string;
  league: string;
  event: string;
  date: string;
  home: string | null;
  away: string | null;
  homeScore: string | null;
  awayScore: string | null;
  homeBadge: string | null;
  awayBadge: string | null;
  winner: "home" | "away" | "draw" | null;
  image: string | null;
  athletes: Array<{ name: string; result: string; image: string | null }>;
  summary: string;
}

export interface SportsFixture {
  id: string;
  sport: string;
  league: string;
  event: string;
  date: string;
  time: string | null;
  home: string | null;
  away: string | null;
  homeBadge: string | null;
  awayBadge: string | null;
  image: string | null;
  venue: string | null;
  city: string | null;
  country: string | null;
}

export interface FamousAthlete {
  id: string;
  name: string;
  sport: string;
  team: string;
  country: string;
  position: string;
  image: string | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}
