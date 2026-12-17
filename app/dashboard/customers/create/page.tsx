import Form from '@/app/ui/customers/create-form';
import Breadcrumbs from '@/app/ui/invoices/breadcrumbs';
import { fetchProvinces } from '@/app/lib/data';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const provinces = await fetchProvinces();

  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Customers', href: '/dashboard/customers' },
          {
            label: 'Create Customer',
            href: '/dashboard/customers/create',
            active: true,
          },
        ]}
      />
      <Form provinces={provinces} />
    </main>
  );
}
