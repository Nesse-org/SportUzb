import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { getRecentSportsResults, normalizeTheSportsDbEvent } from '../src/services/sports-results.service.js';

afterEach(() => jest.restoreAllMocks());

describe('TheSportsDB result normalization', () => {
  it('keeps completed score events and identifies the winner', () => {
    const result = normalizeTheSportsDbEvent({
      idEvent: 'event-1',
      dateEvent: '2026-12-12',
      strLeague: 'Premier League',
      strEvent: 'Team A vs Team B',
      strHomeTeam: 'Team A',
      strAwayTeam: 'Team B',
      intHomeScore: '3',
      intAwayScore: '1',
    }, 'Football', '2026-12-13');

    expect(result).toMatchObject({
      id: 'event-1',
      home: 'Team A',
      away: 'Team B',
      homeScore: '3',
      awayScore: '1',
      winner: 'home',
    });
  });

  it('cleans provider HTML from narrative results', () => {
    const result = normalizeTheSportsDbEvent({
      idEvent: 'event-2',
      dateEvent: '2026-12-12',
      strEvent: 'Final',
      strResult: 'Winner <b>Team A</b><br>Score: 2-0',
    }, 'Tennis', '2026-12-13');

    expect(result.summary).toBe('Winner Team A\nScore: 2-0');
  });

  it('omits future events and events without a result', () => {
    expect(normalizeTheSportsDbEvent({
      idEvent: 'future',
      dateEvent: '2026-12-14',
      intHomeScore: null,
      intAwayScore: null,
    }, 'Football', '2026-12-13')).toBeNull();
    expect(normalizeTheSportsDbEvent({
      idEvent: 'scheduled',
      dateEvent: '2026-12-12',
      intHomeScore: null,
      intAwayScore: null,
    }, 'Football', '2026-12-13')).toBeNull();
  });

  it('loads the supported leagues and reuses the cached response', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch').mockImplementation(async () => ({
      ok: true,
      json: async () => ({
        events: [{
          idEvent: 'mock-event',
          dateEvent: new Date().toISOString().slice(0, 10),
          strEvent: 'Home vs Away',
          strHomeTeam: 'Home',
          strAwayTeam: 'Away',
          intHomeScore: 2,
          intAwayScore: 1,
        }],
      }),
    }));

    const first = await getRecentSportsResults();
    const second = await getRecentSportsResults();

    expect(first.results).toHaveLength(7);
    expect(first.unavailableSports).toEqual(['Boxing', 'Wrestling', 'Judo', 'Swimming', 'Weightlifting']);
    expect(second).toBe(first);
    expect(fetch).toHaveBeenCalledTimes(7);
  });
});
