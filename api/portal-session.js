const BASE = 'https://api.core4xapp.com/wp-json';
const COOKIE = '__Host-core4x-portal';
const cookie = (value, age) => COOKIE + '=' + value + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + age;
const tokenFrom = req => {
  const entry = String(req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='));
  const value = entry ? entry.slice(COOKIE.length + 1) : '';
  return /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value) ? value : '';
};
const str = value => typeof value === 'string' ? value : '';
const license = row => ({
  plan: str(row.plan),
  type: str(row.license_type),
  status: str(row.license_status),
  expires: str(row.license_expires),
});
export function projectAccount(user) {
  if (!Number.isSafeInteger(Number(user?.id)) || Number(user.id) <= 0) throw new Error('Invalid account');
  const organizations = (Array.isArray(user.organizations) ? user.organizations : [])
    .filter(row => row && row.membership_status === 'active' && row.membership_role && row.membership_role !== 'superadmin')
    .map(row => ({
      id: Number(row.id),
      name: str(row.name),
      ...license(row),
    }));
  const activeId = Number(user.activeOrganizationId);
  const activeLicense = user.active_organization_license;
  const active = organizations.find(row => row.id === activeId);
  if (active && activeLicense && Number(activeLicense.organization_id) === activeId) {
    Object.assign(active, license(activeLicense));
  }
  // Platform admins receive a synthetic list of all organizations from /me.
  // Never expose those rows or the synthetic active organization's license here.
  const personalLicense = !activeId && user.is_platform_admin !== true
    ? license(user) : null;
  return {
    name: str(user.display_name),
    username: str(user.user_login || user.username),
    email: str(user.user_email || user.email),
    organizations,
    personalLicense,
    isPlatformAdmin: user.is_platform_admin === true,
  };
}
async function upstream(path, init = {}) {
  const response = await fetch(BASE + path, {
    ...init, redirect: 'error', cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  const data = await response.json().catch(() => null);
  return { status: response.status, ok: response.ok, data };
}
async function getAccount(token) {
  return upstream('/core4x/v1/me', {
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
  });
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Vary', 'Cookie');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const send = (status, data) => res.status(status).json(data);
  const clear = () => res.setHeader('Set-Cookie', cookie('', 0));
  if (!['GET', 'POST', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, DELETE');
    return send(405, { error: 'Methode nicht erlaubt.' });
  }
  if (req.method !== 'GET') {
    const origin = req.headers.origin;
    if (origin !== 'https://' + req.headers.host || req.headers['sec-fetch-site'] === 'cross-site') {
      return send(403, { error: 'Anfrage nicht erlaubt.' });
    }
  }
  if (req.method === 'DELETE') {
    clear();
    return send(200, { ok: true });
  }
  try {
    let token = tokenFrom(req);
    if (req.method === 'POST') {
      if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
        return send(415, { error: 'Ungültige Anfrage.' });
      }
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const username = str(body?.username).trim(), password = str(body?.password);
      if (!username || !password || username.length > 254 || password.length > 1024) {
        return send(400, { error: 'Bitte Zugangsdaten eingeben.' });
      }
      const login = await upstream('/jwt-auth/v1/token', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!login.ok) {
        if (login.status === 429) return send(429, { error: 'Zu viele Versuche. Bitte später erneut versuchen.' });
        if (login.status >= 500) return send(502, { error: 'Core4X ist derzeit nicht erreichbar.' });
        return send(401, { error: 'Anmeldung fehlgeschlagen. Bitte Zugangsdaten prüfen.' });
      }
      token = str(login.data?.token);
      if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token) || token.length > 3500) {
        return send(502, { error: 'Ungültige Antwort des Anmeldedienstes.' });
      }
    }
    if (!token) return send(401, { error: 'Nicht angemeldet.' });
    const me = await getAccount(token);
    if (!me.ok) {
      if (me.status === 401 || me.status === 403) {
        clear();
        return send(401, { error: 'Anmeldung nicht möglich oder abgelaufen. Bitte Konto und E-Mail-Bestätigung prüfen.' });
      }
      return send(502, { error: 'Kontodaten sind derzeit nicht verfügbar.' });
    }
    const account = projectAccount(me.data);
    if (req.method === 'GET' && req.query?.view === 'admin') {
      if (!account.isPlatformAdmin) return send(403, { error: 'Kein Zugriff auf die Plattformadministration.' });
      // Revalidate the platform role on every request; never trust a browser flag.
      let counts = null;
      try {
        const overview = await upstream('/core4x/v1/operator/overview', {
          headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
        });
        if (overview.ok && overview.data?.success && overview.data?.counts) {
          const keys = ['organizations_total', 'organizations_active', 'organizations_basic', 'organizations_pro', 'organizations_business', 'licenses_expired', 'licenses_expiring', 'prereg_pending'];
          counts = Object.fromEntries(keys.filter(key => Number.isSafeInteger(overview.data.counts[key]) && overview.data.counts[key] >= 0).map(key => [key, overview.data.counts[key]]));
        }
      } catch { /* Keep secure navigation available if the statistics service is down. */ }
      return send(200, { admin: { counts, links: {
        scc: 'https://monitor.core4xapp.com',
        operator: 'https://operator.core4xapp.com',
        orders: 'https://operator.core4xapp.com/?tab=orders',
        tickets: 'https://operator.core4xapp.com/?tab=tickets',
      } } });
    }
    if (req.method === 'POST') res.setHeader('Set-Cookie', cookie(token, 3600));
    return send(200, { account });
  } catch {
    return send(502, { error: 'Core4X ist derzeit nicht erreichbar.' });
  }
}
