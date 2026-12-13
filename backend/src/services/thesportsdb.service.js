const API_BASE_URL = 'https://www.thesportsdb.com/api/v1/json/123';
const MEDIA_PATHS = Object.freeze({
  event: '/images/media/event/',
  player: '/images/media/player/',
  teamBadge: '/images/media/team/badge/',
});

export async function fetchTheSportsDbJson(path) {
  const response = await fetch(`${API_BASE_URL}/${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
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

export function sportsDbImage(candidate, mediaType) {
  if (typeof candidate !== 'string' || !MEDIA_PATHS[mediaType]) return null;
  try {
    const image = new URL(candidate);
    if (
      image.protocol === 'https:'
      && image.hostname === 'r2.thesportsdb.com'
      && image.pathname.startsWith(MEDIA_PATHS[mediaType])
    ) return image.href;
  } catch {
    return null;
  }
  return null;
}
