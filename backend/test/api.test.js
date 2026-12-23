import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

let server;
let base;

beforeEach(async () => {
  server = createApp().listen(0);
  await new Promise((ok) => server.once('listening', ok));
  base = `http://localhost:${server.address().port}/api`;
});
afterEach(() => server.close());

async function api(path, user, body) {
  const res = await fetch(base + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', ...(user && { 'x-user-id': user }) },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

const valide = { membre: 'Awa Diallo', montant: 2000, referenceRecu: 'REC-2026-100' };
const solde = async () => (await api('/tableau-de-bord', 'mariama')).data.soldeGlobal;

test('201 : la trésorière enregistre, le solde et l’audit sont mis à jour', async () => {
  assert.equal((await api('/epargnes', 'mariama', valide)).status, 201);
  assert.equal(await solde(), 32000);
  const entree = (await api('/audit', 'aminata')).data.at(-1);
  assert.equal(entree.qui, 'Mariama Sow');
  assert.equal(entree.pourQui, 'Awa Diallo');
  assert.equal(entree.montant, 2000);
  assert.equal(entree.referenceRecu, 'REC-2026-100');
  assert.ok(Date.parse(entree.date));
});

test('RM-01 : 400 pour montant ou champs invalides, sans effet sur le solde', async () => {
  const invalides = [
    ...[0, -5, 1.5, '1000', 5_000_001, null].map((montant) => ({ ...valide, montant })),
    { ...valide, membre: '' },
    { ...valide, membre: 'Inconnue' },
    { ...valide, referenceRecu: '   ' },
    '{json cassé',
  ];
  for (const body of invalides) {
    assert.equal((await api('/epargnes', 'mariama', body)).status, 400, JSON.stringify(body));
  }
  assert.equal(await solde(), 30000);
});

test('RM-01 : les bornes 1 et 5 000 000 sont acceptées', async () => {
  for (const [montant, referenceRecu] of [[1, 'A'], [5_000_000, 'B']]) {
    const res = await api('/epargnes', 'mariama', { ...valide, montant, referenceRecu });
    assert.equal(res.status, 201);
  }
});

test('RM-02 : 403 pour la présidente et la membre', async () => {
  for (const user of ['aminata', 'awa']) {
    assert.equal((await api('/epargnes', user, valide)).status, 403);
  }
  assert.equal(await solde(), 30000);
});

test('RM-03 : 409 sur doublon (casse et espaces ignorés), un seul crédit', async () => {
  await api('/epargnes', 'mariama', valide);
  const doublon = { ...valide, referenceRecu: ' rec-2026-100 ' };
  assert.equal((await api('/epargnes', 'mariama', doublon)).status, 409);
  assert.equal(await solde(), 32000);
});

test('RM-03 : deux envois simultanés donnent un 201 et un 409', async () => {
  const res = await Promise.all([1, 2].map(() => api('/epargnes', 'mariama', valide)));
  assert.deepEqual(res.map((r) => r.status).sort(), [201, 409]);
  assert.equal(await solde(), 32000);
});

test('RM-04 : la membre ne voit que ses données', async () => {
  const liste = (await api('/epargnes', 'awa')).data;
  assert.equal(liste.length, 2);
  assert.ok(liste.every((e) => e.membre === 'Awa Diallo'));
  assert.equal((await api('/epargnes?membre=Fatou%20Ndiaye', 'awa')).status, 403);
  assert.equal((await api('/audit', 'awa')).status, 403);
  const tdb = (await api('/tableau-de-bord', 'awa')).data;
  assert.equal(tdb.soldePersonnel, 15000);
  assert.equal(tdb.soldeGlobal, 30000);
});

test('401 sans utilisatrice connue', async () => {
  assert.equal((await api('/epargnes')).status, 401);
  assert.equal((await api('/epargnes', 'pirate')).status, 401);
});
