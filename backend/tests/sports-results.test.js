import { afterEach, describe, expect, it, jest } from '@jest/globals';
import {
  getRecentSportsResults,
  getUpcomingSportsEvents,
  normalizeTheSportsDbEvent,
  normalizeUpcomingSportsEvent,
} from '../src/services/sports-results.service.js';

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
      strHomeTeamBadge: 'https://r2.thesportsdb.com/images/media/team/badge/home.png',
      strAwayTeamBadge: 'https://example.com/away.png',
    }, 'Football', '2026-12-13');

    expect(result).toMatchObject({
      id: 'event-1',
      home: 'Team A',
      away: 'Team B',
      homeScore: '3',
      awayScore: '1',
      winner: 'home',
      homeBadge: 'https://r2.thesportsdb.com/images/media/team/badge/home.png',
      awayBadge: null,
    });
  });

  describe('TheSportsDB upcoming-event normalization', () => {
    it('keeps scheduled fixtures and rejects events that have already started', () => {
      const now = new Date('2026-12-13T10:00:00.000Z');
      const event = {
        idEvent: 'fixture-1',
        dateEvent: '2026-12-13',
        strTimestamp: '2026-12-13T14:00:00',
        strTime: '14:00:00',
        strLeague: 'Premier League',
        strEvent: 'Team A vs Team B',
        strHomeTeam: 'Team A',
        strAwayTeam: 'Team B',
        strVenue: 'Stadium',
        strCountry: 'England',
        strHomeTeamBadge: 'https://r2.thesportsdb.com/images/media/team/badge/home.png',
        strThumb: 'https://r2.thesportsdb.com/images/media/event/thumb/event.jpg',
      };

      expect(normalizeUpcomingSportsEvent(event, 'Football', now)).toMatchObject({
        id: 'fixture-1',
        sport: 'Football',
        time: '14:00',
        home: 'Team A',
        away: 'Team B',
        venue: 'Stadium',
        country: 'England',
        homeBadge: 'https://r2.thesportsdb.com/images/media/team/badge/home.png',
        image: 'https://r2.thesportsdb.com/images/media/event/thumb/event.jpg',
      });
      expect(normalizeUpcomingSportsEvent({
        ...event,
        strTimestamp: '2026-12-13T09:00:00',
      }, 'Football', now)).toBeNull();
      expect(normalizeUpcomingSportsEvent({
        ...event,
        strTime: '00:00:00',
      }, 'MMA', now).time).toBeNull();
    });

    it('loads scheduled events across supported leagues and caches them', async () => {
      const fetch = jest.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
        const leagueId = new URL(String(input)).searchParams.get('id');
        const date = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        return {
          ok: true,
          json: async () => ({
            events: [{
              idEvent: `fixture-${leagueId}`,
              dateEvent: date,
              strTimestamp: `${date}T14:00:00`,
              strTime: '14:00:00',
              strLeague: 'League',
              strEvent: 'Home vs Away',
              strHomeTeam: 'Home',
              strAwayTeam: 'Away',
            }],
          }),
        };
      });

      const first = await getUpcomingSportsEvents();
      const second = await getUpcomingSportsEvents();

      expect(first.events).toHaveLength(7);
      expect(first.issues).toEqual([]);
      expect(second).toBe(first);
      expect(fetch).toHaveBeenCalledTimes(7);
    });
  });

  it('cleans provider HTML from narrative results', () => {
    const result = normalizeTheSportsDbEvent({
      idEvent: 'event-2',
      dateEvent: '2026-12-12',
      strEvent: 'Final',
      strResult: 'Winner <b>Team A</b><br>Score: 2-0',
      strFanart: 'https://r2.thesportsdb.com/images/media/event/fanart/example.jpg',
    }, 'Tennis', '2026-12-13');

    expect(result.summary).toBe('Winner Team A\nScore: 2-0');
    expect(result.image).toBe('https://r2.thesportsdb.com/images/media/event/fanart/example.jpg');
    expect(normalizeTheSportsDbEvent({
      idEvent: 'event-3',
      dateEvent: '2026-12-12',
      strResult: 'Final',
      strThumb: 'https://example.com/image.jpg',
    }, 'Tennis', '2026-12-13').image).toBeNull();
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
    const fetch = jest.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      let payload;
      if (url.includes('eventspastleague.php')) {
        const leagueId = new URL(url).searchParams.get('id');
        const individualSport = ['4443', '4464', '5007', '5962'].includes(leagueId);
        payload = {
          events: [{
            idEvent: `event-${leagueId}`,
            dateEvent: new Date().toISOString().slice(0, 10),
            strEvent: 'Home vs Away',
            strHomeTeam: individualSport ? null : 'Home',
            strAwayTeam: individualSport ? null : 'Away',
            intHomeScore: individualSport ? null : 2,
            intAwayScore: individualSport ? null : 1,
            strResult: individualSport ? 'Completed event' : null,
          }],
        };
      } else if (url.includes('eventresults.php')) {
        payload = {
          results: [
            { idPlayer: 'player-1', intPosition: '1', strPlayer: 'Winner', strDetail: 'WIN' },
            { idPlayer: 'player-2', intPosition: '1', strPlayer: 'Opponent', strDetail: 'LOSS' },
          ],
        };
      } else {
        payload = { players: [{ strCutout: 'https://r2.thesportsdb.com/images/media/player/cutout/person.png' }] };
      }
      return { ok: true, json: async () => payload };
    });

    const first = await getRecentSportsResults();
    const second = await getRecentSportsResults();

    expect(first.results).toHaveLength(7);
    expect(first.unavailableSports).toEqual(['Boxing', 'Wrestling', 'Judo', 'Swimming', 'Weightlifting']);
    expect(first.results.find((result) => result.sport === 'MMA').athletes).toEqual([
      { name: 'Winner', result: 'WIN', image: 'https://r2.thesportsdb.com/images/media/player/cutout/person.png' },
      { name: 'Opponent', result: 'LOSS', image: 'https://r2.thesportsdb.com/images/media/player/cutout/person.png' },
    ]);
    expect(first.results.find((result) => result.sport === 'Tennis').athletes).toHaveLength(2);
    expect(first.results.find((result) => result.sport === 'Athletics').athletes).toHaveLength(2);
    expect(second).toBe(first);
    expect(fetch).toHaveBeenCalledTimes(19);
  });
});
