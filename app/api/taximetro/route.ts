import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getSessionUserId } from '@/lib/auth';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const records = await prisma.taximetro.findMany({
      where: { userId },
      orderBy: { fecha: 'desc' },
      include: {
        usuario: {
          select: {
            email: true
          }
        }
      }
    });

    return NextResponse.json(records);
  } catch (error) {
    console.error('[TAXIMETRO_GET]', error);
    return NextResponse.json(
      { error: 'Error al obtener registros.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { kmrecord, fecha } = await request.json();

    // Convierte la fecha recibida (YYYY-MM-DD) a Date
    const fechaDate = fecha ? new Date(fecha) : new Date();

    const newRecord = await prisma.taximetro.create({
      data: {
        kmrecord: Number(kmrecord),
        fecha: fechaDate,
        userId
      }
    });

    return NextResponse.json(
      { 
        message: 'Registro guardado',
        record: newRecord 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[TAXIMETRO_POST]', error);
    return NextResponse.json(
      { error: 'Error al registrar' },
      { status: 500 }
    );
  }
}