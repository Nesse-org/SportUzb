import { SPORTS } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';
import { fetchTheSportsDbJson, sportsDbImage } from './thesportsdb.service.js';

const CACHE_DURATION_MS = 15 * 60 * 1000;
const cache = new Map();
const sportAliases = {
  Boxing: ['boxing', 'fighting'],
  MMA: ['mma', 'fighting'],
  Football: ['football', 'soccer'],
  Basketball: ['basketball'],
  Tennis: ['tennis'],
  Wrestling: ['wrestling', 'fighting'],
  Judo: ['judo', 'fighting'],
  Swimming: ['swimming', 'watersports'],
  Athletics: ['athletics'],
  Volleyball: ['volleyball'],
  Gymnastics: ['gymnastics'],
  Weightlifting: ['weightlifting'],
};

function mapFamousAthlete(player) {
  if (!player || typeof player.idPlayer !== 'string' || typeof player.strPlayer !== 'string' || !player.strPlayer.trim()) {
    return null;
  }
  return {
    id: player.idPlayer,
    name: player.strPlayer.trim(),
    sport: typeof player.strSport === 'string' ? player.strSport : '',
    team: typeof player.strTeam === 'string' ? player.strTeam : '',
    country: typeof player.strNationality === 'string' ? player.strNationality : '',
    position: typeof player.strPosition === 'string' ? player.strPosition : '',
    image: sportsDbImage(player.strCutout, 'player')
      || sportsDbImage(player.strThumb, 'player')
      || sportsDbImage(player.strRender, 'player'),
  };
}

function cacheResults(key, results) {
  if (cache.size >= 100) cache.delete(cache.keys().next().value);
  cache.set(key, { expiresAt: Date.now() + CACHE_DURATION_MS, results });
}

export async function searchFamousAthletes(query, sport) {
  const search = query.trim();
  if (sport && !SPORTS.includes(sport)) {
    throw ApiError.badRequest('Sport turi noto‘g‘ri', { code: 'INVALID_SPORT' });
  }

  const key = `${search.toLowerCase()}|${sport || ''}`;
  const cached = cache.get(key);
  if (cached && Date.now() < cached.expiresAt) return cached.results;
  if (cached) cache.delete(key);

  let data;
  try {
    data = await fetchTheSportsDbJson(`searchplayers.php?p=${encodeURIComponent(search)}`);
  } catch (error) {
    logger.warn('Mashhur sportchilar qidiruvi ishlamadi:', error.message);
    throw new ApiError(503, 'Mashhur sportchilarni qidirib bo‘lmadi. Keyinroq urinib ko‘ring.', {
      code: 'FAMOUS_ATHLETES_UNAVAILABLE',
    });
  }
  if (data.player !== null && !Array.isArray(data.player)) {
    logger.warn('TheSportsDB returned an unexpected player search response');
    throw new ApiError(503, 'Mashhur sportchilar ro‘yxatini yuklab bo‘lmadi.', {
      code: 'FAMOUS_ATHLETES_UNAVAILABLE',
    });
  }

  const allowedSports = sport ? sportAliases[sport] : null;
  const results = [...new Map((data.player || [])
    .map(mapFamousAthlete)
    .filter((player) => player && (!allowedSports || allowedSports.includes(player.sport.toLowerCase())))
    .map((player) => [player.id, player])).values()].slice(0, 30);

  cacheResults(key, results);
  return results;
}
