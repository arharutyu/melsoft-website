import { unlock, sessionCookie, privateHeaders, referencePath } from '../../utils/reference-vault';

export default async function handler(req, res) {
  privateHeaders(res);
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  // Only accept forms from this origin (including local development).
  if (req.headers.origin) {
    try {
      if (new URL(req.headers.origin).host !== req.headers.host) return res.status(403).end();
    } catch { return res.status(403).end(); }
  }
  const body = req.body || {};
  if (body.action === 'logout') {
    res.setHeader('Set-Cookie', sessionCookie(null));
    return res.redirect(303, '/reference/');
  }
  const destination = referencePath(body.next);
  const token = await unlock(body.password);
  if (!token) return res.redirect(303, destination + '?failed=1');
  res.setHeader('Set-Cookie', sessionCookie(token));
  return res.redirect(303, destination);
}

