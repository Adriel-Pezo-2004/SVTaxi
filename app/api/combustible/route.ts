import { NextResponse } from 'next/server';
import { getSessionUserId } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { UNIDADES_CONSUMO, UNIDADES_PRECIO } from '@/lib/tarifa';

const esNumero = (valor: unknown): valor is number => typeof valor === 'number' && Number.isFinite(valor);

const esUnaDe = <T extends string>(opciones: readonly T[], valor: unknown): valor is T =>
  opciones.includes(valor as T);

function leerValores(body: Record<string, unknown> | null) {
  const { fecha, precio, unidadPrecio, consumo, unidadConsumo, ganancia } = body ?? {};

  // YYYY-MM-DD: el día se guarda como medianoche UTC, igual que en los ingresos
  if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
  const dia = new Date(`${fecha}T00:00:00.000Z`);
  // new Date() puede convertir el 31 de febrero en 3 de marzo
  if (isNaN(dia.getTime()) || dia.toISOString().slice(0, 10) !== fecha) return null;

  if (!esNumero(precio) || precio <= 0 || !esUnaDe(UNIDADES_PRECIO, unidadPrecio)) return null;
  if (!esNumero(consumo) || consumo <= 0 || !esUnaDe(UNIDADES_CONSUMO, unidadConsumo)) return null;
  if (ganancia !== undefined && (!esNumero(ganancia) || ganancia < 0)) return null;

  return { dia, ganancia, datos: { precio, unidadPrecio, consumo, unidadConsumo } };
}

const ultimoGuardado = (userId: string) =>
  prisma.combustible.findFirst({ where: { userId }, orderBy: { fecha: 'desc' } });

/** Últimos valores guardados, o null si todavía no hay. */
export async function GET() {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    return NextResponse.json(await ultimoGuardado(userId));
  } catch (error) {
    console.error('[COMBUSTIBLE_GET]', error);
    return NextResponse.json({ error: 'Error al obtener los valores del día.' }, { status: 500 });
  }
}

/** Guarda los valores de un día. Si ese día ya tenía valores, los reemplaza. */
export async function PUT(request: Request) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const valores = leerValores(await request.json());

    if (!valores) {
      return NextResponse.json(
        { error: 'Escribe un precio y un consumo mayores a 0, y una ganancia de 0% o más.' },
        { status: 400 }
      );
    }

    const { dia, datos, ganancia } = valores;

    // Sin ganancia en la petición se conserva la última que se guardó
    const gananciaInicial = ganancia ?? (await ultimoGuardado(userId))?.ganancia ?? null;

    const guardado = await prisma.combustible.upsert({
      where: { userId_fecha: { userId, fecha: dia } },
      create: { ...datos, ganancia: gananciaInicial, fecha: dia, userId },
      update: { ...datos, ganancia },
    });

    return NextResponse.json(guardado);
  } catch (error) {
    console.error('[COMBUSTIBLE_PUT]', error);
    return NextResponse.json({ error: 'Error al guardar los valores del día.' }, { status: 500 });
  }
}
