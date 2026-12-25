import { NextResponse } from 'next/server';
import { getSessionUserId } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/** Un campo vacío se envía como null; undefined o fuera de rango no es válido. */
const enRango = (valor: unknown, min: number, max: number): valor is number | null =>
  valor === null || (typeof valor === 'number' && valor >= min && valor <= max);

function leerMeta(body: Record<string, unknown> | null) {
  const { metaMensual, diasTrabajo, comision, kmDia, porcentajeRecogida } = body ?? {};

  if (!enRango(metaMensual, 0, Number.MAX_SAFE_INTEGER)) return null;
  if (!enRango(diasTrabajo, 1, 31)) return null;
  if (!enRango(comision, 0, 100)) return null;
  if (!enRango(kmDia, 0, Number.MAX_SAFE_INTEGER)) return null;
  if (!enRango(porcentajeRecogida, 0, 100)) return null;

  return { metaMensual, diasTrabajo, comision, kmDia, porcentajeRecogida };
}

/** Meta guardada, o null si todavía no hay. */
export async function GET() {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    return NextResponse.json(await prisma.meta.findUnique({ where: { userId } }));
  } catch (error) {
    console.error('[META_GET]', error);
    return NextResponse.json({ error: 'Error al obtener tu meta.' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const datos = leerMeta(await request.json());

    if (!datos) {
      return NextResponse.json(
        { error: 'Revisa tus datos: los días van de 1 a 31 y los porcentajes de 0 a 100.' },
        { status: 400 }
      );
    }

    const guardada = await prisma.meta.upsert({
      where: { userId },
      create: { ...datos, userId },
      update: datos,
    });

    return NextResponse.json(guardada);
  } catch (error) {
    console.error('[META_PUT]', error);
    return NextResponse.json({ error: 'Error al guardar tu meta.' }, { status: 500 });
  }
}
