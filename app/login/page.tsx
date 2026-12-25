"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';

import { useFieldErrors } from "@/lib/use-field-errors";
import { AuthScreen, PasswordField } from "@/components/auth-screen";
import { Action } from "@/components/kit/action";
import { Field } from "@/components/kit/field";
import { Notice } from "@/components/kit/notice";

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { errors, validate, clear } = useFieldErrors();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!validate(e.currentTarget)) return;
    setLoading(true);

    try {
      const result = await signIn('credentials', { email, password, redirect: false });

      if (result?.ok) {
        // Redirige al home después de login exitoso
        router.push('/home');
      } else if (result?.error === 'CredentialsSignin') {
        setError('El correo o la contraseña no coinciden. Revísalos e intenta de nuevo.');
      } else {
        setError('No pudimos iniciar tu sesión. Intenta de nuevo en un momento.');
      }
    } catch (err) {
      setError('No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.');
      console.error('Client-side login fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen title="Inicia sesión" lead="Entra con tu correo y tu contraseña.">
      <form onSubmit={handleSubmit} onInput={clear} noValidate className="space-y-5">
        {error && <Notice tone="error">{error}</Notice>}

        <Field
          label="Correo"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nombre@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          required
        />
        <PasswordField
          value={password}
          onChange={setPassword}
          error={errors.password}
          autoComplete="current-password"
        />

        <Action type="submit" busy={loading} busyLabel="Ingresando…" className="w-full">
          Iniciar sesión
        </Action>
      </form>

      <p className="mt-6 border-t border-line pt-5">
        ¿No tienes una cuenta?{' '}
        <Link href="/register" className="font-bold text-earn underline underline-offset-4">
          Regístrate
        </Link>
      </p>
    </AuthScreen>
  );
};

export default LoginPage;
