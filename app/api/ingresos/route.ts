import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getSessionUserId } from '@/lib/auth';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    // Obtener userId de la sesión verificada
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { fecha, IngresoTotal, gastoGaso, gastoComision } = await request.json();

    let IngresoNeto = Number(IngresoTotal) - Number(gastoGaso) - Number(gastoComision);
    IngresoNeto = Math.round(IngresoNeto * 100) / 100;

    const saving = await prisma.savings.create({
      data: {
        fecha: new Date(fecha),
        IngresoTotal: Number(IngresoTotal),
        gastoGaso: Number(gastoGaso),
        gastoComision: Number(gastoComision),
        IngresoNeto,
        userId,
      },
    });

    return NextResponse.json({ message: 'Registro guardado correctamente.', IngresoNeto, saving });
  } catch (error) {
    return NextResponse.json({ error: 'Error al registrar ingreso.' }, { status: 500 });
  }
}