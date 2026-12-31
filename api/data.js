function mergeById(currentList = [], incomingList = []) {
  const map = new Map();
  for (const item of currentList) {
    if (item?.id) map.set(item.id, item);
  }
  for (const item of incomingList) {
    if (item?.id) map.set(item.id, item);
  }
  return Array.from(map.values());
}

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
      const incoming = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;

      // Đọc bản hiện tại trên Redis để gộp (merge), tránh 2 người ghi đè mất dữ liệu của nhau
      const getRes = await fetch(`${url}/get/${key}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const getJson = await getRes.json();
      let current = null;
      if (getJson.result) {
        current = typeof getJson.result === 'string' ? JSON.parse(getJson.result) : getJson.result;
        if (typeof current === 'string') current = JSON.parse(current);
      }

      const merged = current
        ? {
            babies: mergeById(current.babies, incoming.babies),
            activeBabyId: incoming.activeBabyId || current.activeBabyId,
            activities: mergeById(current.activities, incoming.activities).sort(
              (a, b) => (b.startTime || 0) - (a.startTime || 0)
            ),
            growth: mergeById(current.growth, incoming.growth),
            reminders: mergeById(current.reminders, incoming.reminders),
          }
        : incoming;

      const r = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(['SET', key, JSON.stringify(merged)]),
      });
      const result = await r.json();
      return res.status(200).json({ ok: true, data: merged, result });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
