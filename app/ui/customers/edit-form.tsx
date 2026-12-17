'use client';

import { useActionState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AtSymbolIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { Button } from '@/app/ui/button';
import { Customer } from '@/app/lib/definitions';
import { updateCustomer, type CustomerState } from '@/app/lib/actions';

const AVATAR_OPTIONS = [
  { label: 'Avatar 1', value: '/customers/amy-burns.png' },
  { label: 'Avatar 2', value: '/customers/balazs-orban.png' },
  { label: 'Avatar 3', value: '/customers/delba-de-oliveira.png' },
  { label: 'Avatar 4', value: '/customers/evil-rabbit.png' },
  { label: 'Avatar 5', value: '/customers/lee-robinson.png' },
  { label: 'Avatar 6', value: '/customers/michael-novotny.png' },
];

export default function EditCustomerForm({ customer }: { customer: Customer }) {
  const initialState: CustomerState = { message: null, errors: {} };
  const updateCustomerWithId = updateCustomer.bind(null, customer.id);
  const [state, formAction, isPending] = useActionState(
    updateCustomerWithId,
    initialState,
  );

  const hasMatchingAvatar = AVATAR_OPTIONS.some(
    (opt) => opt.value === customer.image_url,
  );

  return (
    <form action={formAction}>
      <div className="rounded-md bg-gray-50 p-4 md:p-6">
        {/* Customer Name */}
        <div className="mb-4">
          <label htmlFor="name" className="mb-2 block text-sm font-medium">
            Customer name
          </label>
          <div className="relative">
            <input
              id="name"
              name="name"
              type="text"
              defaultValue={customer.name}
              placeholder="Enter customer full name"
              className="peer block w-full rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500"
              aria-describedby="name-error"
              required
            />
            <UserCircleIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
          </div>
          <div id="name-error" aria-live="polite" aria-atomic="true">
            {state.errors?.name?.map((error) => (
              <p className="mt-2 text-sm text-red-500" key={error}>
                {error}
              </p>
            ))}
          </div>
        </div>

        {/* Customer Email */}
        <div className="mb-4">
          <label htmlFor="email" className="mb-2 block text-sm font-medium">
            Customer email
          </label>
          <div className="relative">
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={customer.email}
              placeholder="Enter customer email address"
              className="peer block w-full rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500"
              aria-describedby="email-error"
              required
            />
            <AtSymbolIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
          </div>
          <div id="email-error" aria-live="polite" aria-atomic="true">
            {state.errors?.email?.map((error) => (
              <p className="mt-2 text-sm text-red-500" key={error}>
                {error}
              </p>
            ))}
          </div>
        </div>

        {/* Customer Avatar */}
        <fieldset>
          <legend className="mb-2 block text-sm font-medium">
            Choose profile avatar
          </legend>
          <div className="rounded-md border border-gray-200 bg-white px-[14px] py-3">
            <div className="flex flex-wrap gap-4">
              {AVATAR_OPTIONS.map((avatar, idx) => (
                <label
                  key={avatar.value}
                  htmlFor={`avatar-${idx}`}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  <input
                    id={`avatar-${idx}`}
                    name="image_url"
                    type="radio"
                    value={avatar.value}
                    defaultChecked={
                      hasMatchingAvatar
                        ? customer.image_url === avatar.value
                        : idx === 0
                    }
                    className="h-4 w-4 cursor-pointer border-gray-300 text-blue-600 focus:ring-2"
                    aria-describedby="avatar-error"
                  />
                  <Image
                    src={avatar.value}
                    alt={avatar.label}
                    width={28}
                    height={28}
                    className="rounded-full"
                  />
                  <span>{avatar.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div id="avatar-error" aria-live="polite" aria-atomic="true">
            {state.errors?.image_url?.map((error) => (
              <p className="mt-2 text-sm text-red-500" key={error}>
                {error}
              </p>
            ))}
          </div>
        </fieldset>

        {state.message && (
          <p className="mt-4 text-sm text-red-500" aria-live="polite">
            {state.message}
          </p>
        )}
      </div>

      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/dashboard/customers"
          className="flex h-10 items-center rounded-lg bg-gray-100 px-4 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-200"
        >
          Cancel
        </Link>
        <Button type="submit" aria-disabled={isPending} disabled={isPending}>
          {isPending ? 'Saving...' : 'Edit Customer'}
        </Button>
      </div>
    </form>
  );
}
