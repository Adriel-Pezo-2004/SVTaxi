import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getSessionUserId } from '@/lib/auth';
import { isRecordNotFound } from '@/lib/prisma';

const prisma = new PrismaClient();

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { kmrecord } = await request.json();
    const { id } = await params;

    const updatedRecord = await prisma.taximetro.update({
      where: { id, userId },
      data: { kmrecord: Number(kmrecord) }
    });

    return NextResponse.json({
      message: 'Registro actualizado',
      record: updatedRecord
    });
  } catch (error) {
    if (isRecordNotFound(error)) {
      return NextResponse.json(
        { error: 'Registro no encontrado o no tienes permisos para editarlo' },
        { status: 403 }
      );
    }

    console.error('[TAXIMETRO_PUT]', error);
    return NextResponse.json(
      { error: 'Error al actualizar registro.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }){
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { id } = await params;

    await prisma.taximetro.delete({
      where: { id, userId }
    });

    return NextResponse.json({ message: 'Registro eliminado' });
  } catch (error) {
    if (isRecordNotFound(error)) {
      return NextResponse.json(
        { error: 'Registro no encontrado o no tienes permisos para eliminarlo' },
        { status: 403 }
      );
    }

    console.error('[TAXIMETRO_DELETE]', error);
    return NextResponse.json(
      { error: 'Error al eliminar registro.' },
      { status: 500 }
    );
  }
}