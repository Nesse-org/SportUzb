import { SPORTS } from '../config/constants.js';
import { logger } from '../utils/logger.js';

const CACHE_DURATION_MS = 15 * 60 * 1000;
const ERROR_CACHE_DURATION_MS = 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;
const API_BASE_URL = 'https://www.thesportsdb.com/api/v1/json/123';

const leagues = [
  { sport: 'MMA', id: '4443' },
  { sport: 'Football', id: '4328' },
  { sport: 'Basketball', id: '4387' },
  { sport: 'Tennis', id: '4464' },
  { sport: 'Athletics', id: '5007' },
  { sport: 'Volleyball', id: '5617' },
  { sport: 'Gymnastics', id: '5962' },
];

let cachedResults;
let cacheExpiresAt = 0;
let pendingRequest;

const scoreValue = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'string' && value.trim()) return value.trim();
  return null;
};

function cleanSummary(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p\s*>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim()
    .slice(0, 4000);
}

function eventImage(event) {
  const candidates = [event.strFanart, event.strThumb, event.strPoster, event.strBanner];
  for (const candidate of candidates) {
    if (typeof candidate !== 'string') continue;
    try {
      const image = new URL(candidate);
      if (
        image.protocol === 'https:'
        && image.hostname === 'r2.thesportsdb.com'
        && image.pathname.startsWith('/images/media/event/')
      ) return image.href;
    } catch {
      continue;
    }
  }
  return null;
}

function safeMediaImage(candidate, mediaType) {
  if (typeof candidate !== 'string') return null;
  try {
    const image = new URL(candidate);
    if (
      image.protocol === 'https:'
      && image.hostname === 'r2.thesportsdb.com'
      && image.pathname.startsWith(`/images/media/${mediaType}/`)
    ) return image.href;
  } catch {
    return null;
  }
  return null;
}

function playerImage(player) {
  return safeMediaImage(player.strCutout, 'player')
    || safeMediaImage(player.strThumb, 'player')
    || safeMediaImage(player.strRender, 'player');
}

async function fetchProviderJson(path) {
  const response = await fetch(`${API_BASE_URL}/${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`TheSportsDB returned HTTP ${response.status}`);

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('TheSportsDB returned invalid JSON');
  }
  if (!data || typeof data !== 'object') throw new Error('TheSportsDB returned an unexpected response');
  return data;
}

export function normalizeTheSportsDbEvent(event, sport, today = new Date().toISOString().slice(0, 10)) {
  if (!event || typeof event !== 'object' || typeof event.idEvent !== 'string') return null;
  if (typeof event.dateEvent !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(event.dateEvent) || event.dateEvent > today) return null;

  const home = typeof event.strHomeTeam === 'string' ? event.strHomeTeam.trim() : '';
  const away = typeof event.strAwayTeam === 'string' ? event.strAwayTeam.trim() : '';
  const homeScore = scoreValue(event.intHomeScore);
  const awayScore = scoreValue(event.intAwayScore);
  const summary = cleanSummary(event.strResult);
  if (!(homeScore !== null && awayScore !== null) && !summary) return null;

  const numericHomeScore = homeScore === null ? null : Number(homeScore);
  const numericAwayScore = awayScore === null ? null : Number(awayScore);
  const winner = Number.isFinite(numericHomeScore) && Number.isFinite(numericAwayScore)
    ? numericHomeScore === numericAwayScore
      ? 'draw'
      : numericHomeScore > numericAwayScore
        ? 'home'
        : 'away'
    : null;

  return {
    id: event.idEvent,
    sport,
    league: typeof event.strLeague === 'string' ? event.strLeague : sport,
    event: typeof event.strEvent === 'string' ? event.strEvent : '',
    date: event.dateEvent,
    home: home || null,
    away: away || null,
    homeScore,
    awayScore,
    homeBadge: safeMediaImage(event.strHomeTeamBadge, 'team/badge'),
    awayBadge: safeMediaImage(event.strAwayTeamBadge, 'team/badge'),
    winner,
    image: eventImage(event),
    athletes: [],
    summary,
  };
}

async function fetchLeagueResults(league) {
  const data = await fetchProviderJson(`eventspastleague.php?id=${league.id}`);
  if (data.events !== null && !Array.isArray(data.events)) throw new Error('TheSportsDB returned an unexpected response');

  return (data.events || [])
    .slice(0, 5)
    .map((event) => normalizeTheSportsDbEvent(event, league.sport))
    .filter(Boolean)
    .slice(0, 2);
}

async function fetchEventAthletes(eventId, sport) {
  const data = await fetchProviderJson(`eventresults.php?id=${encodeURIComponent(eventId)}`);
  if (data.results !== null && !Array.isArray(data.results)) throw new Error('TheSportsDB returned unexpected event results');

  const groups = new Map();
  for (const result of data.results || []) {
    if (typeof result.idPlayer !== 'string') continue;
    if (!['MMA', 'Tennis'].includes(sport)) {
      const group = groups.get('participants') || [];
      group.push(result);
      groups.set('participants', group);
      continue;
    }
    if (typeof result.intPosition !== 'string') continue;
    const group = groups.get(result.intPosition) || [];
    group.push(result);
    groups.set(result.intPosition, group);
  }
  const pair = [...groups.values()].find((group) => group.length >= 2)?.slice(0, 2);
  if (!pair) return [];

  return Promise.all(pair.map(async (result) => {
    let image = null;
    try {
      const playerData = await fetchProviderJson(`lookupplayer.php?id=${encodeURIComponent(result.idPlayer)}`);
      const player = Array.isArray(playerData.players) ? playerData.players[0] : null;
      image = player ? playerImage(player) : null;
    } catch (error) {
      logger.warn(`Sportchi rasmi topilmadi (${result.idPlayer}):`, error.message);
    }
    return {
      name: typeof result.strPlayer === 'string' ? result.strPlayer : '',
      result: typeof result.strDetail === 'string' ? result.strDetail : '',
      image,
    };
  }));
}

async function loadRecentSportsResults() {
  const results = [];
  const issues = [];

  for (let index = 0; index < leagues.length; index += 2) {
    const batch = leagues.slice(index, index + 2);
    const responses = await Promise.all(batch.map(async (league) => {
      try {
        return { sport: league.sport, events: await fetchLeagueResults(league) };
      } catch (error) {
        logger.warn(`Sport natijalari yuklanmadi (${league.sport}):`, error.message);
        return { sport: league.sport, events: [], issue: true };
      }
    }));

    for (const response of responses) {
      const individualEvent = response.events.find((event) => !event.home && !event.away);
      if (individualEvent) {
        try {
          individualEvent.athletes = await fetchEventAthletes(individualEvent.id, response.sport);
        } catch (error) {
          logger.warn(`Sportchi rasmlari yuklanmadi (${response.sport}):`, error.message);
        }
      }
      results.push(...response.events);
      if (response.issue) issues.push(response.sport);
    }
  }

  results.sort((a, b) => b.date.localeCompare(a.date));
  const recent = results.slice(0, 12);
  const coveredSports = new Set(recent.map((result) => result.sport));

  return {
    results: recent,
    unavailableSports: SPORTS.filter((sport) => !coveredSports.has(sport)),
    issues,
    source: 'TheSportsDB',
  };
}

export async function getRecentSportsResults() {
  if (cachedResults && Date.now() < cacheExpiresAt) return cachedResults;
  if (pendingRequest) return pendingRequest;

  pendingRequest = loadRecentSportsResults()
    .then((response) => {
      cachedResults = response;
      cacheExpiresAt = Date.now() + (response.issues.length ? ERROR_CACHE_DURATION_MS : CACHE_DURATION_MS);
      return response;
    })
    .finally(() => {
      pendingRequest = undefined;
    });

  return pendingRequest;
}
