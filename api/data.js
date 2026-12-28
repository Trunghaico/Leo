export default async function handler(req, res) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return res.status(200).json({ configured: false, data: null });
  }

  const key = 'leo_un_sua_db_v1';

  try {
    if (req.method === 'GET') {
      const r = await fetch(`${url}/get/${key}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const json = await r.json();
      let data = null;
      if (json.result) {
        data = typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
        if (typeof data === 'string') {
          data = JSON.parse(data);
        }
      }
      return res.status(200).json({ configured: true, data });
    }

    if (req.method === 'POST') {
      const payload = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      const r = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(['SET', key, payload]),
      });
      const result = await r.json();
      return res.status(200).json({ ok: true, result });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
