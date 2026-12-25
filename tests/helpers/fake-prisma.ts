import type { Prisma } from '@prisma/client';

export type Row = Record<string, unknown> & { id: string };
type Where = Record<string, unknown>;
type Select = Record<string, boolean>;

let sequence = 0;
export const newObjectId = () => (++sequence).toString(16).padStart(24, '0');

// Igual que Prisma: un filtro `undefined` se ignora, así que un userId ausente
// en el `where` dejaría ver los datos de todos.
const matches = (row: Row, where: Where = {}) =>
  Object.entries(where).every(([key, value]) => value === undefined || isSame(row[key], value));

const isSame = (a: unknown, b: unknown) =>
  a instanceof Date && b instanceof Date ? a.getTime() === b.getTime() : a === b;

const withoutUndefined = (data: Where) =>
  Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));

class FakeModel {
  rows: Row[] = [];

  constructor(private readonly notFound: () => Error) {}

  private require(where: Where) {
    const row = this.rows.find((candidate) => matches(candidate, where));
    if (!row) throw this.notFound();
    return row;
  }

  async findUnique({ where }: { where: Where }) {
    const row = this.rows.find((candidate) => matches(candidate, where));
    return row ? { ...row } : null;
  }

  async findFirst({ where, orderBy }: { where?: Where; orderBy?: Record<string, 'asc' | 'desc'> } = {}) {
    const rows = await this.findMany({ where });
    const [key, direction] = Object.entries(orderBy ?? {})[0] ?? [];
    if (key) rows.sort((a, b) => (Number(a[key]) - Number(b[key])) * (direction === 'desc' ? -1 : 1));
    return rows[0] ?? null;
  }

  async findMany({ where }: { where?: Where } = {}) {
    return this.rows.filter((row) => matches(row, where)).map((row) => ({ ...row }));
  }

  async create({ data, select }: { data: Where; select?: Select }) {
    const row: Row = { id: newObjectId(), ...data };
    this.rows.push(row);
    return select
      ? Object.fromEntries(Object.entries(row).filter(([key]) => select[key]))
      : { ...row };
  }

  async update({ where, data }: { where: Where; data: Where }) {
    return { ...Object.assign(this.require(where), withoutUndefined(data)) };
  }

  /** `where` es una clave única: { userId } o compuesta, { userId_fecha: { userId, fecha } }. */
  async upsert({ where, create, update }: { where: Where; create: Where; update: Where }) {
    const [value] = Object.values(where);
    const key = typeof value === 'object' ? (value as Where) : where;
    return (await this.findUnique({ where: key }))
      ? this.update({ where: key, data: update })
      : this.create({ data: create });
  }

  async delete({ where }: { where: Where }) {
    const row = this.require(where);
    this.rows = this.rows.filter((candidate) => candidate !== row);
    return { ...row };
  }

  async aggregate({ where, _sum }: { where?: Where; _sum: Select }) {
    const rows = this.rows.filter((row) => matches(row, where));
    return {
      _sum: Object.fromEntries(
        Object.keys(_sum).map((key) => [key, rows.reduce((sum, row) => sum + Number(row[key]), 0)])
      ),
    };
  }
}

export function createFakeDb(prisma: typeof Prisma) {
  const notFound = () =>
    new prisma.PrismaClientKnownRequestError('No record was found', {
      code: 'P2025',
      clientVersion: 'test',
    });

  return {
    user: new FakeModel(notFound),
    savings: new FakeModel(notFound),
    taximetro: new FakeModel(notFound),
    combustible: new FakeModel(notFound),
    meta: new FakeModel(notFound),
  };
}
