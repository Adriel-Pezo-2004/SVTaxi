import { randomBytes, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { NextRequest } from 'next/server';
import { encode } from 'next-auth/jwt';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { createFakeDb, Row } from './helpers/fake-prisma';

// Solo se simulan la base de datos y el contexto de petición de Next.
// NextAuth (cifrado y verificación de la sesión) y bcrypt son los reales.
const state = vi.hoisted(() => ({ db: null as unknown }));

vi.mock('@prisma/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@prisma/client')>();
  const { createFakeDb } = await import('./helpers/fake-prisma');
  const db = createFakeDb(actual.Prisma);
  state.db = db;
  return {
    ...actual,
    PrismaClient: class {
      user = db.user;
      savings = db.savings;
      taximetro = db.taximetro;
      combustible = db.combustible;
      meta = db.meta;
    },
  };
});

type Handler = (request: NextRequest, context: never) => Promise<Response>;
type CallOptions = {
  method?: string;
  cookie?: string;
  headers?: Record<string, string>;
  body?: unknown;
  params?: Record<string, unknown>;
};
type Account = { id: string; email: string; password: string; cookie: string };

const ORIGIN = 'http://localhost:3000';
const SESSION_COOKIE = 'next-auth.session-token';
const secret = randomBytes(32).toString('hex');

const nextHeaders = createRequire(import.meta.url)('next/headers');
let activeRequest: NextRequest;

let db: ReturnType<typeof createFakeDb>;
let routes: Record<
  'auth' | 'home' | 'ingresos' | 'ingreso' | 'taximetros' | 'taximetro' | 'combustible' | 'meta' | 'register' | 'logout',
  Record<string, Handler>
>;
let alice: Account;
let bob: Account;
let aliceSaving: Row;
let aliceTaximetro: Row;

async function call(handler: Handler, path: string, options: CallOptions = {}) {
  const { method = 'GET', cookie, headers = {}, body, params = {} } = options;
  const request = new NextRequest(ORIGIN + path, {
    method,
    headers: {
      ...headers,
      ...(cookie ? { cookie } : {}),
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  activeRequest = request;
  return handler(request, { params: Promise.resolve(params) } as never);
}

const cookiePairs = (response: Response) =>
  response.headers.getSetCookie().map((cookie) => cookie.split(';')[0]);

const findSetCookie = (response: Response, name: string) =>
  response.headers.getSetCookie().find((cookie) => cookie.startsWith(`${name}=`));

/** El mismo flujo que ejecuta signIn('credentials') en el navegador. */
async function login(email: string, password: string) {
  const csrf = await call(routes.auth.GET, '/api/auth/csrf', { params: { nextauth: ['csrf'] } });
  const { csrfToken } = await csrf.json();
  return call(routes.auth.POST, '/api/auth/callback/credentials', {
    method: 'POST',
    cookie: cookiePairs(csrf).join('; '),
    body: { email, password, csrfToken, json: 'true' },
    params: { nextauth: ['callback', 'credentials'] },
  });
}

async function createAccount(name: string): Promise<Account> {
  const email = `${name}@example.test`;
  const password = randomUUID();
  const registered = await call(routes.register.POST, '/api/register', {
    method: 'POST',
    body: { email, password },
  });
  const { user } = await registered.json();
  const session = findSetCookie(await login(email, password), SESSION_COOKIE);
  return { id: user.id, email, password, cookie: session!.split(';')[0] };
}

const ingreso = { fecha: '2025-01-15', IngresoTotal: 100, gastoGaso: 20, gastoComision: 10 };
const valoresDia = {
  fecha: '2025-01-15',
  precio: 14.75,
  unidadPrecio: 'galon',
  consumo: 12,
  unidadConsumo: 'litros',
  ganancia: 200,
};
const meta = { metaMensual: 3000, diasTrabajo: 20, comision: 15, kmDia: 150, porcentajeRecogida: 30 };

/** Todos los endpoints privados; los que llevan id apuntan a registros de Alice. */
const endpoints: [string, () => Parameters<typeof call>][] = [
  ['GET /api/home', () => [routes.home.GET, '/api/home']],
  ['POST /api/ingresos', () => [routes.ingresos.POST, '/api/ingresos', { method: 'POST', body: ingreso }]],
  ...(['GET', 'PUT', 'DELETE'] as const).map((method): [string, () => Parameters<typeof call>] => [
    `${method} /api/ingresos/[id]`,
    () => [
      routes.ingreso[method],
      `/api/ingresos/${aliceSaving.id}`,
      { method, params: { id: aliceSaving.id }, body: method === 'PUT' ? ingreso : undefined },
    ],
  ]),
  ['GET /api/taximetro', () => [routes.taximetros.GET, '/api/taximetro']],
  ['POST /api/taximetro', () => [routes.taximetros.POST, '/api/taximetro', { method: 'POST', body: { kmrecord: 5 } }]],
  ...(['PUT', 'DELETE'] as const).map((method): [string, () => Parameters<typeof call>] => [
    `${method} /api/taximetro/[id]`,
    () => [
      routes.taximetro[method],
      `/api/taximetro/${aliceTaximetro.id}`,
      { method, params: { id: aliceTaximetro.id }, body: method === 'PUT' ? { kmrecord: 1 } : undefined },
    ],
  ]),
  ['GET /api/combustible', () => [routes.combustible.GET, '/api/combustible']],
  ['PUT /api/combustible', () => [routes.combustible.PUT, '/api/combustible', { method: 'PUT', body: valoresDia }]],
  ['GET /api/meta', () => [routes.meta.GET, '/api/meta']],
  ['PUT /api/meta', () => [routes.meta.PUT, '/api/meta', { method: 'PUT', body: meta }]],
];
const recordEndpoints = endpoints.filter(([name]) => name.includes('[id]'));

const snapshot = () => JSON.stringify([db.savings.rows, db.taximetro.rows, db.combustible.rows, db.meta.rows]);

const request = (endpoint: () => Parameters<typeof call>, extra: CallOptions) => {
  const [handler, path, options] = endpoint();
  return call(handler, path, { ...options, ...extra });
};

beforeAll(async () => {
  vi.stubEnv('NEXTAUTH_SECRET', secret);
  vi.stubEnv('NEXTAUTH_URL', ORIGIN);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(nextHeaders, 'headers').mockImplementation(async () => activeRequest.headers);
  vi.spyOn(nextHeaders, 'cookies').mockImplementation(async () => activeRequest.cookies);

  routes = {
    auth: await import('@/app/api/auth/[...nextauth]/route'),
    home: await import('@/app/api/home/route'),
    ingresos: await import('@/app/api/ingresos/route'),
    ingreso: await import('@/app/api/ingresos/[id]/route'),
    taximetros: await import('@/app/api/taximetro/route'),
    taximetro: await import('@/app/api/taximetro/[id]/route'),
    combustible: await import('@/app/api/combustible/route'),
    meta: await import('@/app/api/meta/route'),
    register: await import('@/app/api/register/route'),
    logout: await import('@/app/api/logout/route'),
  } as unknown as typeof routes;
  db = state.db as typeof db;

  alice = await createAccount('alice');
  bob = await createAccount('bob');
});

beforeEach(async () => {
  db.savings.rows = [];
  db.taximetro.rows = [];
  db.combustible.rows = [];
  db.meta.rows = [];
  const fecha = new Date('2025-01-10');
  const saving = { fecha, IngresoTotal: 500, gastoGaso: 50, gastoComision: 50, IngresoNeto: 400 };
  aliceSaving = (await db.savings.create({ data: { ...saving, userId: alice.id } })) as Row;
  aliceTaximetro = (await db.taximetro.create({ data: { fecha, kmrecord: 321, userId: alice.id } })) as Row;
});

describe.each(endpoints)('%s sin una sesión válida', (_name, endpoint) => {
  const expectUnauthorized = async (extra: CallOptions) => {
    const before = snapshot();
    const response = await request(endpoint, extra);
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'No autorizado' });
    expect(snapshot()).toBe(before);
  };

  it('rechaza peticiones sin autenticar', () => expectUnauthorized({}));

  it('rechaza la antigua cookie userId con el id de otro usuario', () =>
    expectUnauthorized({ cookie: `userId=${alice.id}` }));

  it('rechaza cabeceras de identidad manipuladas', () =>
    expectUnauthorized({
      headers: { 'x-user-id': alice.id, userid: alice.id, authorization: `Bearer ${alice.id}` },
    }));

  it('rechaza cookies de sesión falsificadas, alteradas o caducadas', async () => {
    const token = { id: alice.id, sub: alice.id, email: alice.email };
    const base64 = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const valid = alice.cookie.slice(SESSION_COOKIE.length + 1);
    const parts = valid.split('.');
    parts[3] = (parts[3][0] === 'A' ? 'B' : 'A') + parts[3].slice(1);

    const forged = {
      'id en claro': alice.id,
      'JWT sin firma': `${base64({ alg: 'none', typ: 'JWT' })}.${base64(token)}.`,
      'otro secreto': await encode({ token, secret: randomBytes(32).toString('hex') }),
      alterada: parts.join('.'),
      caducada: await encode({ token, secret, maxAge: -3600 }),
    };
    for (const value of Object.values(forged)) {
      await expectUnauthorized({ cookie: `${SESSION_COOKIE}=${value}` });
    }
  });
});

describe('aislamiento entre usuarios autenticados', () => {
  it.each(recordEndpoints)('%s devuelve 403 para un registro ajeno', async (_name, endpoint) => {
    const before = snapshot();
    const foreign = await request(endpoint, { cookie: bob.cookie });
    expect(foreign.status).toBe(403);
    expect(snapshot()).toBe(before);

    // Un registro inexistente responde igual: no se revela qué ids existen
    const missing = await request(endpoint, { cookie: bob.cookie, params: { id: 'f'.repeat(24) } });
    expect(missing.status).toBe(403);
    expect(await missing.json()).toEqual(await foreign.json());
  });

  it('las cookies, cabeceras y parámetros no cambian la identidad de la sesión', async () => {
    const spoofed = {
      cookie: `userId=${alice.id}; ${bob.cookie}`,
      headers: { 'x-user-id': alice.id, authorization: `Bearer ${alice.id}` },
    };
    const home = await call(routes.home.GET, `/api/home?userId=${alice.id}`, spoofed);
    expect(home.status).toBe(200);
    expect(await home.json()).toEqual({
      savings: [],
      taximetroRecords: [],
      totals: { kilometers: 0, earnings: 0 },
    });

    const list = await call(routes.taximetros.GET, `/api/taximetro?userId=${alice.id}`, spoofed);
    expect(await list.json()).toEqual([]);

    for (const [, endpoint] of recordEndpoints) {
      expect((await request(endpoint, spoofed)).status).toBe(403);
    }
  });

  it('ignora un userId enviado en el body al crear o editar', async () => {
    const options = { method: 'POST', cookie: bob.cookie };
    await call(routes.ingresos.POST, '/api/ingresos', { ...options, body: { ...ingreso, userId: alice.id } });
    await call(routes.taximetros.POST, '/api/taximetro', { ...options, body: { kmrecord: 7, userId: alice.id } });
    expect(db.savings.rows.at(-1)).toMatchObject({ IngresoTotal: 100, userId: bob.id });
    expect(db.taximetro.rows.at(-1)).toMatchObject({ kmrecord: 7, userId: bob.id });

    const response = await call(routes.ingreso.PUT, `/api/ingresos/${aliceSaving.id}`, {
      method: 'PUT',
      cookie: alice.cookie,
      params: { id: aliceSaving.id },
      body: { ...ingreso, userId: bob.id },
    });
    expect(response.status).toBe(200);
    expect(db.savings.rows[0]).toMatchObject({ IngresoTotal: 100, userId: alice.id });
  });
});

describe('uso normal', () => {
  it('el login crea una sesión de NextAuth y ninguna cookie userId', async () => {
    const response = await login(alice.email, alice.password);
    expect(response.status).toBe(200);
    expect(findSetCookie(response, SESSION_COOKIE)).toMatch(/HttpOnly/i);
    expect(findSetCookie(response, 'userId')).toBeUndefined();

    const session = await call(routes.auth.GET, '/api/auth/session', {
      cookie: cookiePairs(response).join('; '),
      params: { nextauth: ['session'] },
    });
    expect((await session.json()).user).toMatchObject({ id: alice.id, email: alice.email });
  });

  it('contraseña incorrecta y usuario inexistente reciben la misma respuesta', async () => {
    const wrongPassword = await login(alice.email, 'incorrecta');
    const unknownUser = await login('nadie@example.test', 'incorrecta');
    for (const response of [wrongPassword, unknownUser]) {
      expect(response.status).toBe(401);
      expect(findSetCookie(response, SESSION_COOKIE)).toBeUndefined();
    }
    expect(await wrongPassword.json()).toEqual(await unknownUser.json());
  });

  it('un fallo interno durante el login no revela detalles', async () => {
    const failure = vi.spyOn(db.user, 'findUnique').mockRejectedValueOnce(new Error('db-host.internal'));
    const response = await login(alice.email, alice.password);
    expect(failure).toHaveBeenCalled();
    expect(response.status).toBe(401);
    expect(await response.text()).not.toContain('db-host.internal');
    failure.mockRestore();
  });

  it('el registro no devuelve el hash de la contraseña', async () => {
    const response = await call(routes.register.POST, '/api/register', {
      method: 'POST',
      body: { email: 'carol@example.test', password: randomUUID() },
    });
    expect(response.status).toBe(201);
    expect((await response.json()).user).not.toHaveProperty('password');
  });

  it('el propietario puede leer, editar y borrar sus registros', async () => {
    const home = await call(routes.home.GET, '/api/home', { cookie: alice.cookie });
    expect((await home.json()).totals).toEqual({ kilometers: 321, earnings: 400 });

    for (const [, endpoint] of endpoints) {
      expect((await request(endpoint, { cookie: alice.cookie })).ok).toBe(true);
    }
    expect(db.savings.rows.some((row) => row.id === aliceSaving.id)).toBe(false);
    expect(db.taximetro.rows.some((row) => row.id === aliceTaximetro.id)).toBe(false);
  });

  it('el logout elimina la cookie de sesión y la antigua cookie userId', async () => {
    const response = await call(routes.logout.POST, '/api/logout', {
      method: 'POST',
      cookie: `${alice.cookie}; userId=${alice.id}; theme=dark`,
    });
    expect(findSetCookie(response, SESSION_COOKIE)).toMatch(/Max-Age=0/i);
    expect(findSetCookie(response, 'userId')).toMatch(/Max-Age=0/i);
    expect(findSetCookie(response, 'theme')).toBeUndefined();
  });
});

describe('valores del día', () => {
  const guardar = (cuenta: Account, body: object) =>
    call(routes.combustible.PUT, '/api/combustible', { method: 'PUT', cookie: cuenta.cookie, body });
  const leer = async (cuenta: Account) =>
    (await call(routes.combustible.GET, '/api/combustible', { cookie: cuenta.cookie })).json();

  it('cada usuario ve solo los suyos, aunque envíe el userId de otro', async () => {
    await guardar(alice, valoresDia);
    expect(await leer(bob)).toBeNull();

    await guardar(bob, { ...valoresDia, precio: 99, userId: alice.id });
    expect(await leer(alice)).toMatchObject({ precio: 14.75, userId: alice.id });
    expect(await leer(bob)).toMatchObject({ precio: 99, userId: bob.id });
  });

  it('guarda un registro por día y devuelve el más reciente', async () => {
    await guardar(alice, valoresDia);
    await guardar(alice, { ...valoresDia, precio: 15.2 });
    expect(db.combustible.rows).toHaveLength(1);

    await guardar(alice, { ...valoresDia, fecha: '2025-01-16', precio: 16 });
    await guardar(alice, { ...valoresDia, fecha: '2025-01-10', precio: 13 });
    expect(db.combustible.rows).toHaveLength(3);
    expect(await leer(alice)).toMatchObject({ precio: 16, fecha: '2025-01-16T00:00:00.000Z' });
  });

  it('conserva la última ganancia si no se envía', async () => {
    const { ganancia: _ganancia, ...sinGanancia } = valoresDia;
    await guardar(alice, valoresDia);
    await guardar(alice, sinGanancia);
    expect(await leer(alice)).toMatchObject({ ganancia: 200 });

    await guardar(alice, { ...sinGanancia, fecha: '2025-01-16' });
    expect(await leer(alice)).toMatchObject({ fecha: '2025-01-16T00:00:00.000Z', ganancia: 200 });
  });

  it.each([
    ['precio cero', { precio: 0 }],
    ['consumo negativo', { consumo: -1 }],
    ['precio en texto', { precio: '14.75' }],
    ['unidad desconocida', { unidadPrecio: 'barril' }],
    ['ganancia negativa', { ganancia: -10 }],
    ['fecha imposible', { fecha: '2025-02-31' }],
  ])('rechaza datos inválidos: %s', async (_caso, cambios) => {
    const response = await guardar(alice, { ...valoresDia, ...cambios });
    expect(response.status).toBe(400);
    expect(db.combustible.rows).toHaveLength(0);
  });
});

describe('meta y kilómetros', () => {
  const guardar = (cuenta: Account, body: object) =>
    call(routes.meta.PUT, '/api/meta', { method: 'PUT', cookie: cuenta.cookie, body });
  const leer = async (cuenta: Account) =>
    (await call(routes.meta.GET, '/api/meta', { cookie: cuenta.cookie })).json();

  it('cada usuario ve solo la suya, aunque envíe el userId de otro', async () => {
    await guardar(alice, meta);
    expect(await leer(bob)).toBeNull();

    await guardar(bob, { ...meta, metaMensual: 1, userId: alice.id });
    expect(await leer(alice)).toMatchObject({ ...meta, userId: alice.id });
    expect(await leer(bob)).toMatchObject({ metaMensual: 1, userId: bob.id });
  });

  it('hay una sola por usuario y se pueden dejar campos vacíos', async () => {
    await guardar(alice, meta);
    await guardar(alice, { ...meta, metaMensual: 4000, comision: null });
    expect(db.meta.rows).toHaveLength(1);
    expect(await leer(alice)).toMatchObject({ metaMensual: 4000, comision: null, kmDia: 150 });
  });

  it.each([
    ['meta negativa', { metaMensual: -1 }],
    ['cero días', { diasTrabajo: 0 }],
    ['más de 31 días', { diasTrabajo: 32 }],
    ['comisión de más de 100%', { comision: 101 }],
    ['recogida de más de 100%', { porcentajeRecogida: 170 }],
    ['km en texto', { kmDia: '150' }],
    ['un campo que falta', { kmDia: undefined }],
  ])('rechaza datos inválidos: %s', async (_caso, cambios) => {
    const response = await guardar(alice, { ...meta, ...cambios });
    expect(response.status).toBe(400);
    expect(db.meta.rows).toHaveLength(0);
  });
});
