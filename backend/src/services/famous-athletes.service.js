import { SPORTS } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';
import { fetchTheSportsDbJson, sportsDbImage } from './thesportsdb.service.js';

const CACHE_DURATION_MS = 15 * 60 * 1000;
const PARTIAL_CACHE_DURATION_MS = 60 * 1000;
const cache = new Map();
let featuredCache;
let featuredCacheExpiresAt = 0;
let featuredPendingRequest;
const sportAliases = {
  Boxing: ['boxing'],
  MMA: ['mma', 'fighting'],
  Football: ['football', 'soccer'],
  Basketball: ['basketball'],
  Tennis: ['tennis'],
  Wrestling: ['wrestling'],
  Judo: ['judo'],
  Swimming: ['swimming', 'watersports'],
  Athletics: ['athletics'],
  Volleyball: ['volleyball'],
  Gymnastics: ['gymnastics'],
  Weightlifting: ['weightlifting'],
};
const featuredSearches = [
  { query: 'Lionel Messi', sport: 'Football' },
  { query: 'Cristiano Ronaldo', sport: 'Football' },
  { query: 'Kylian Mbappé', sport: 'Football' },
  { query: 'LeBron James', sport: 'Basketball' },
  { query: 'Stephen Curry', sport: 'Basketball' },
  { query: 'Novak Djokovic', sport: 'Tennis' },
  { query: 'Serena Williams', sport: 'Tennis' },
  { query: 'Conor McGregor', sport: 'MMA' },
  { query: 'Khabib Nurmagomedov', sport: 'MMA' },
  { query: 'Mike Tyson', sport: 'Boxing' },
  { query: 'Usain Bolt', sport: 'Athletics' },
  { query: 'Michael Phelps', sport: 'Swimming' },
  { query: 'Simone Biles', sport: 'Gymnastics' },
  { query: 'Teddy Riner', sport: 'Judo' },
  { query: 'Lasha Talakhadze', sport: 'Weightlifting' },
  { query: 'John Cena', sport: 'Wrestling' },
];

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

function normalizePlayerName(name) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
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

async function loadFeaturedAthletes() {
  const responses = await Promise.all(featuredSearches.map(async ({ query, sport }) => {
    try {
      const data = await fetchTheSportsDbJson(`searchplayers.php?p=${encodeURIComponent(query)}`);
      if (data.player !== null && !Array.isArray(data.player)) {
        throw new Error('TheSportsDB returned an unexpected player search response');
      }

      const allowedSports = sportAliases[sport];
      const players = (data.player || [])
        .map(mapFamousAthlete)
        .filter((player) => player
          && normalizePlayerName(player.name) === normalizePlayerName(query)
          && allowedSports.includes(player.sport.toLowerCase()));
      return { players: players.slice(0, 1), failed: false };
    } catch (error) {
      logger.warn(`Tavsiya etilgan sportchi yuklanmadi (${query}):`, error.message);
      return { players: [], failed: true };
    }
  }));

  const failed = responses.filter((response) => response.failed).length;
  if (failed === featuredSearches.length) {
    throw new ApiError(503, 'Mashhur sportchilar ro‘yxatini yuklab bo‘lmadi. Keyinroq urinib ko‘ring.', {
      code: 'FAMOUS_ATHLETES_UNAVAILABLE',
    });
  }

  const athletes = [...new Map(responses
    .flatMap((response) => response.players)
    .map((player) => [player.id, player])).values()];
  return { athletes, partial: failed > 0 };
}

export async function listFeaturedFamousAthletes(sport) {
  if (sport && !SPORTS.includes(sport)) {
    throw ApiError.badRequest('Sport turi noto‘g‘ri', { code: 'INVALID_SPORT' });
  }

  let response;
  if (featuredCache && Date.now() < featuredCacheExpiresAt) {
    response = featuredCache;
  } else if (featuredPendingRequest) {
    response = await featuredPendingRequest;
  } else {
    featuredPendingRequest = loadFeaturedAthletes()
      .then((data) => {
        featuredCache = data;
        featuredCacheExpiresAt = Date.now() + (data.partial ? PARTIAL_CACHE_DURATION_MS : CACHE_DURATION_MS);
        return data;
      })
      .finally(() => {
        featuredPendingRequest = undefined;
      });

    response = await featuredPendingRequest;
  }

  if (!sport) return response;
  const allowedSports = sportAliases[sport];
  return {
    ...response,
    athletes: response.athletes.filter((athlete) => allowedSports.includes(athlete.sport.toLowerCase())),
  };
}
