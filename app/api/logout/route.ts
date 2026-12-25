// app/api/auth/logout/route.ts o route.js
import { NextRequest, NextResponse } from 'next/server';

// Cookie de sesión de NextAuth (con prefijo __Secure- en HTTPS) y la antigua cookie userId
const SESSION_COOKIES = /^(userId|(__Secure-)?next-auth\.session-token(\.\d+)?)$/;

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ message: 'Sesión cerrada correctamente' });

  // Eliminar cookies
  for (const { name } of request.cookies.getAll()) {
    if (!SESSION_COOKIES.test(name)) continue;

    response.cookies.set(name, '', {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      maxAge: 0, // Expira inmediatamente
      secure: name.startsWith('__Secure-') || process.env.NODE_ENV === 'production',
    });
  }

  return response;
}