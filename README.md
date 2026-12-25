This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Configuración

La app necesita estas variables de entorno. En local, ponlas en un archivo `.env`, que git ya ignora:

| Variable | Obligatoria | Uso |
|---|---|---|
| `DATABASE_URL` | Sí | Cadena de conexión de MongoDB |
| `NEXTAUTH_SECRET` | Sí | Cifra y verifica las sesiones. Sin ella nadie puede iniciar sesión |
| `NEXTAUTH_URL` | Fuera de Vercel | URL pública de la app, por ejemplo `http://localhost:3000` |

Para generar un valor de `NEXTAUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Usa un secreto distinto en cada entorno y no lo subas al repositorio. Si lo cambias, se cierran todas las sesiones abiertas.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Autenticación y permisos

El inicio de sesión usa NextAuth con correo y contraseña. La sesión se guarda en una cookie cifrada que dura 30 días, y el servidor obtiene de ella el usuario en cada petición. La antigua cookie `userId` ya no se usa, y `/api/login` se eliminó.

Cada usuario solo puede ver, editar y borrar sus propios registros. Las rutas privadas de la API responden:

| Código | Cuándo |
|---|---|
| 401 | No hay sesión, o la cookie es falsa, está alterada o caducó |
| 403 | El registro no existe o es de otro usuario. La respuesta es la misma en ambos casos para no revelar qué registros existen |

## Pruebas y lint

```bash
npx prisma generate   # solo la primera vez o si cambia el esquema
npm test
npm run lint
```

Las pruebas comprueban el inicio de sesión, el rechazo de cookies y cabeceras manipuladas y el aislamiento entre usuarios. No necesitan base de datos ni variables de entorno.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
