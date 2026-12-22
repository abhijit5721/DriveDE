// No invented data: when nothing real is available the API answers with an empty list.
const EMPTY = { hotspots: [], count: 0 };

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return res.status(200).json(EMPTY);
  }

  const { lat, lng, radius, limit, types } = req.query;
  const radiusKm = Math.min(Math.max(Number(radius) || 10, 1), 50);
  const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 100);

  let query = supabaseUrl + '/rest/v1/mistake_hotspots?select=*';

  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (lat && lng && Number.isFinite(latNum) && Number.isFinite(lngNum)) {
    // km to degrees: 1 degree of latitude is about 111 km, longitude shrinks with cos(lat)
    const dLat = radiusKm / 111;
    const dLng = radiusKm / (111 * Math.max(Math.cos((latNum * Math.PI) / 180), 0.01));
    query += `&lat=gte.${latNum - dLat}&lat=lte.${latNum + dLat}&lng=gte.${lngNum - dLng}&lng=lte.${lngNum + dLng}`;
  }

  if (types) {
    const typeList = types.split(',');
    query += `&mistake_type=in.(${typeList.map((t: string) => encodeURIComponent(t)).join(',')})`;
  }

  query += `&order=risk_score.desc&limit=${limitNum}`;

  try {
    const response = await fetch(query, {
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('[HotspotsAPI] Supabase error:', response.status);
      return res.status(200).json(EMPTY);
    }

    const hotspots = await response.json();
    const result = Array.isArray(hotspots) ? hotspots : [];
    return res.status(200).json({ hotspots: result, count: result.length });
  } catch (error) {
    console.error('[HotspotsAPI] Error:', error);
    return res.status(200).json(EMPTY);
  }
}