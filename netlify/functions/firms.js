const SOURCE = 'VIIRS_NOAA21_NRT';
const REQUIRED = ['latitude','longitude','frp','acq_date','acq_time'];

exports.handler = async function(event) {
  const reply = (statusCode, body) => ({
    statusCode, headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': statusCode === 200 ? 'public, max-age=300' : 'no-store'
    }, body
  });
  if (event.httpMethod !== 'GET') return reply(405, 'Method not allowed');
  const key = process.env.FIRMS_MAP_KEY?.trim();
  if (!key) return reply(503, 'Live data unavailable');
  try {
    const endpoint = 'https://firms.modaps.eosdis.nasa.gov/api/country/csv/' +
      encodeURIComponent(key) + '/' + SOURCE + '/NPL/7';
    const res = await fetch(endpoint, {signal: AbortSignal.timeout(8000)});
    if (!res.ok) return reply(502, 'Live data unavailable');
    const csv = await res.text();
    const fields = csv.trim().split(/\r?\n/, 1)[0].split(',')
      .map(s => s.trim().replace(/^"|"$/g,''));
    if (!REQUIRED.every(field => fields.includes(field))) {
      return reply(502, 'Live data unavailable');
    }
    return reply(200, csv);
  } catch {
    return reply(502, 'Live data unavailable');
  }
};
