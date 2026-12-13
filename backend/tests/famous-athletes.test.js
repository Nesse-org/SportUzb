import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { searchFamousAthletes } from '../src/services/famous-athletes.service.js';
import { famousAthleteSearchSchema } from '../src/validators/famous-athlete.validator.js';

afterEach(() => jest.restoreAllMocks());

describe('Famous athlete search', () => {
  it('requires a usable search term and known sport', () => {
    expect(() => famousAthleteSearchSchema.parse({ q: 'a' })).toThrow();
    expect(() => famousAthleteSearchSchema.parse({ q: 'Messi', sport: 'Chess' })).toThrow();
    expect(famousAthleteSearchSchema.parse({ q: ' Messi ', sport: 'Football' })).toEqual({
      q: 'Messi',
      sport: 'Football',
    });
  });

  it('filters by sport, returns safe profile photos, and caches searches', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        player: [
          {
            idPlayer: 'messi',
            strPlayer: 'Lionel Messi',
            strSport: 'Soccer',
            strTeam: 'Inter Miami',
            strNationality: 'Argentina',
            strPosition: 'Forward',
            strCutout: 'https://r2.thesportsdb.com/images/media/player/cutout/messi.png',
          },
          {
            idPlayer: 'tennis-messi',
            strPlayer: 'A. Messi',
            strSport: 'Tennis',
            strTeam: '',
            strNationality: '',
            strPosition: '',
            strThumb: 'https://example.com/not-allowed.jpg',
          },
        ],
      }),
    });

    const first = await searchFamousAthletes(' Lionel Messi ', 'Football');
    const second = await searchFamousAthletes('Lionel Messi', 'Football');

    expect(first).toEqual([{
      id: 'messi',
      name: 'Lionel Messi',
      sport: 'Soccer',
      team: 'Inter Miami',
      country: 'Argentina',
      position: 'Forward',
      image: 'https://r2.thesportsdb.com/images/media/player/cutout/messi.png',
    }]);
    expect(second).toBe(first);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(String(fetch.mock.calls[0][0])).toContain('searchplayers.php?p=Lionel%20Messi');
  });
});
