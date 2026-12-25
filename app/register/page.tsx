"use client"

import { useState } from 'react';
import Link from 'next/link';

import { useFieldErrors } from "@/lib/use-field-errors";
import { AuthScreen, PasswordField } from "@/components/auth-screen";
import { Action } from "@/components/kit/action";
import { Field } from "@/components/kit/field";
import { Notice } from "@/components/kit/notice";

// La API responde en inglés; aquí se muestra en el idioma de la interfaz.
const API_ERRORS: Record<string, string> = {
  'User already exists': 'Ya existe una cuenta con ese correo. Inicia sesión o usa otro.',
  'Email and password are required': 'Escribe tu correo y una contraseña.',
};

const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { errors, validate, clear } = useFieldErrors();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!validate(e.currentTarget)) return;
    setLoading(true);

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Tu cuenta está lista.');
      } else {
        setError(API_ERRORS[data.error] || data.error || 'No pudimos crear tu cuenta. Intenta de nuevo.');
      }
    } catch (err) {
      setError('No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.');
      console.error('Client-side register fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen title="Crea tu cuenta" lead="Solo necesitas un correo y una contraseña.">
      <form onSubmit={handleSubmit} onInput={clear} noValidate className="space-y-5">
        {error && <Notice tone="error">{error}</Notice>}
        {success && (
          <Notice tone="success">
            {success}{' '}
            <Link href="/login" className="underline underline-offset-4">
              Inicia sesión
            </Link>{' '}
            para empezar.
          </Notice>
        )}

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
          autoComplete="new-password"
        />

        <Action type="submit" busy={loading} busyLabel="Creando tu cuenta…" className="w-full">
          Crear cuenta
        </Action>
      </form>

      <p className="mt-6 border-t border-line pt-5">
        ¿Ya tienes una cuenta?{' '}
        <Link href="/login" className="font-bold text-earn underline underline-offset-4">
          Inicia sesión
        </Link>
      </p>
    </AuthScreen>
  );
};

export default RegisterPage;
