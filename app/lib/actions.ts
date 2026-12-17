'use server';

import { signIn, signOut } from '@/auth';
import { AuthError } from 'next-auth';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import postgres from 'postgres';
import crypto from 'crypto';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

export type RegisterState = {
  errors?: {
    name?: string[];
    email?: string[];
    password?: string[];
    confirmPassword?: string[];
  };
  message?: string | null;
};

const RegisterSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { message: 'Nama minimal terdiri dari 2 karakter.' }),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email({ message: 'Format email tidak valid.' }),
    password: z
      .string()
      .min(6, { message: 'Kata sandi minimal terdiri dari 6 karakter.' }),
    confirmPassword: z
      .string()
      .min(6, { message: 'Konfirmasi kata sandi minimal 6 karakter.' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Konfirmasi kata sandi tidak cocok.',
    path: ['confirmPassword'],
  });

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  const rawRedirect = formData.get('redirectTo')?.toString() || '/dashboard';
  const redirectTo =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '/dashboard';

  try {
    await signIn('credentials', {
      email: formData.get('email')?.toString() ?? '',
      password: formData.get('password')?.toString() ?? '',
      redirectTo,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      const authError = error as { type?: string };
      switch (authError.type) {
        case 'CredentialsSignin':
          return 'Email atau kata sandi salah.';
        default:
          return 'Terjadi kesalahan saat masuk. Silakan coba lagi.';
      }
    }
    throw error;
  }
}

export async function register(
  prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const validatedFields = RegisterSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Mohon periksa kembali data yang dimasukkan.',
    };
  }

  const { name, email, password } = validatedFields.data;

  try {
    const existingUsers = await sql`
      SELECT id FROM users WHERE LOWER(email) = ${email}
    `;

    if (existingUsers.length > 0) {
      return {
        errors: {
          email: ['Email sudah terdaftar.'],
        },
        message: 'Email sudah terdaftar. Silakan gunakan email lain atau masuk.',
      };
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const id = crypto.randomUUID();

    await sql`
      INSERT INTO users (id, name, email, password)
      VALUES (${id}, ${name}, ${email}, ${hashedPassword})
    `;
  } catch (error) {
    console.error('Database Error during registration:', error);
    return {
      message: 'Gagal mendaftarkan akun. Silakan coba lagi.',
    };
  }

  redirect('/login?registered=1');
}

export async function logout() {
  await signOut({ redirectTo: '/login' });
}
