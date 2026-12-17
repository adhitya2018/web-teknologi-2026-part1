import Image from 'next/image';
import RegisterForm from '@/app/ui/register-form';

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col p-6">
      <div className="flex h-20 shrink-0 items-end rounded-lg bg-blue-500 p-4 md:h-52">
        <Image
          src="/logo/uia-logo.png"
          width={500}
          height={360}
          className="hidden md:block"
          alt="Banner UIA"
        />
      </div>
      <div className="m-auto w-full py-6 md:w-2/5">
        <RegisterForm />
      </div>
    </main>
  );
}
