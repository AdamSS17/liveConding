const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function api(path, userId, body) {
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Serveur injoignable. Le backend est-il démarré sur le port 3001 ?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const erreur = new Error(data.erreur || 'Erreur inattendue.');
    erreur.status = res.status;
    throw erreur;
  }
  return data;
}
