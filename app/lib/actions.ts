'use server';

import { signIn, signOut } from '@/auth';
import { AuthError } from 'next-auth';
import { revalidatePath } from 'next/cache';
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

export type InvoiceState = {
  errors?: {
    customerId?: string[];
    amount?: string[];
    status?: string[];
  };
  message?: string | null;
};

export type CustomerState = {
  errors?: {
    name?: string[];
    email?: string[];
    image_url?: string[];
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

const InvoiceFormSchema = z.object({
  id: z.string(),
  customerId: z.string({
    invalid_type_error: 'Please select a customer.',
  }).min(1, { message: 'Please select a customer.' }),
  amount: z.coerce
    .number()
    .gt(0, { message: 'Please enter an amount greater than $0.' }),
  status: z.enum(['pending', 'paid'], {
    invalid_type_error: 'Please select an invoice status.',
  }),
  date: z.string(),
});

const CreateInvoiceSchema = InvoiceFormSchema.omit({ id: true, date: true });
const UpdateInvoiceSchema = InvoiceFormSchema.omit({ id: true, date: true });

const CustomerFormSchema = z.object({
  id: z.string(),
  name: z
    .string()
    .trim()
    .min(2, { message: 'Please enter a customer name (at least 2 characters).' }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: 'Please enter a valid email address.' }),
  image_url: z
    .string()
    .trim()
    .startsWith('/customers/', { message: 'Please choose a valid profile avatar.' }),
});

const CreateCustomerSchema = CustomerFormSchema.omit({ id: true });
const UpdateCustomerSchema = CustomerFormSchema.omit({ id: true });

// ==================== AUTH ACTIONS ====================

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

// ==================== INVOICES CRUD ====================

export async function createInvoice(
  prevState: InvoiceState,
  formData: FormData,
): Promise<InvoiceState> {
  const validatedFields = CreateInvoiceSchema.safeParse({
    customerId: formData.get('customerId') ?? '',
    amount: formData.get('amount'),
    status: formData.get('status'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Invoice.',
    };
  }

  const { customerId, amount, status } = validatedFields.data;
  const amountInCents = Math.round(amount * 100);
  const date = new Date().toISOString().split('T')[0];

  try {
    await sql`
      INSERT INTO invoices (customer_id, amount, status, date)
      VALUES (${customerId}, ${amountInCents}, ${status}, ${date})
    `;
  } catch (error) {
    console.error('Database Error:', error);
    return {
      message: 'Database Error: Failed to Create Invoice.',
    };
  }

  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard/customers');
  revalidatePath('/dashboard');
  redirect('/dashboard/invoices');
}

export async function updateInvoice(
  id: string,
  prevState: InvoiceState,
  formData: FormData,
): Promise<InvoiceState> {
  const validatedFields = UpdateInvoiceSchema.safeParse({
    customerId: formData.get('customerId') ?? '',
    amount: formData.get('amount'),
    status: formData.get('status'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Update Invoice.',
    };
  }

  const { customerId, amount, status } = validatedFields.data;
  const amountInCents = Math.round(amount * 100);

  try {
    await sql`
      UPDATE invoices
      SET customer_id = ${customerId}, amount = ${amountInCents}, status = ${status}
      WHERE id = ${id}
    `;
  } catch (error) {
    console.error('Database Error:', error);
    return {
      message: 'Database Error: Failed to Update Invoice.',
    };
  }

  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard/customers');
  revalidatePath('/dashboard');
  redirect('/dashboard/invoices');
}

export async function deleteInvoice(id: string): Promise<void> {
  try {
    await sql`DELETE FROM invoices WHERE id = ${id}`;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to Delete Invoice.');
  }

  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard/customers');
  revalidatePath('/dashboard');
}

// ==================== CUSTOMERS CRUD ====================

export async function createCustomer(
  prevState: CustomerState,
  formData: FormData,
): Promise<CustomerState> {
  const validatedFields = CreateCustomerSchema.safeParse({
    name: formData.get('name') ?? '',
    email: formData.get('email') ?? '',
    image_url: formData.get('image_url') ?? '/customers/amy-burns.png',
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Customer.',
    };
  }

  const { name, email, image_url } = validatedFields.data;
  const id = crypto.randomUUID();

  try {
    await sql`
      INSERT INTO customers (id, name, email, image_url)
      VALUES (${id}, ${name}, ${email}, ${image_url})
    `;
  } catch (error) {
    console.error('Database Error:', error);
    return {
      message: 'Database Error: Failed to Create Customer.',
    };
  }

  revalidatePath('/dashboard/customers');
  revalidatePath('/dashboard/invoices/create');
  revalidatePath('/dashboard');
  redirect('/dashboard/customers');
}

export async function updateCustomer(
  id: string,
  prevState: CustomerState,
  formData: FormData,
): Promise<CustomerState> {
  const validatedFields = UpdateCustomerSchema.safeParse({
    name: formData.get('name') ?? '',
    email: formData.get('email') ?? '',
    image_url: formData.get('image_url') ?? '/customers/amy-burns.png',
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Update Customer.',
    };
  }

  const { name, email, image_url } = validatedFields.data;

  try {
    await sql`
      UPDATE customers
      SET name = ${name}, email = ${email}, image_url = ${image_url}
      WHERE id = ${id}
    `;
  } catch (error) {
    console.error('Database Error:', error);
    return {
      message: 'Database Error: Failed to Update Customer.',
    };
  }

  revalidatePath('/dashboard/customers');
  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard');
  redirect('/dashboard/customers');
}

export async function deleteCustomer(id: string): Promise<void> {
  try {
    await sql`DELETE FROM invoices WHERE customer_id = ${id}`;
    await sql`DELETE FROM customers WHERE id = ${id}`;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to Delete Customer.');
  }

  revalidatePath('/dashboard/customers');
  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard');
}
