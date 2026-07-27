'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Suspense } from 'react';
import { useRegister } from '@/hooks/useAuth';
import { registerSchema, RegisterInput } from '@/lib/validations';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const register_ = useRegister();
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: (params.get('role') as any) || 'STUDENT' },
  });

  const onSubmit = (data: RegisterInput) => {
    register_.mutate(data, {
      onSuccess: () => { toast.success('Account created!'); router.push('/dashboard/student'); },
      onError: (e: any) => toast.error(e.response?.data?.error || 'Registration failed'),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm space-y-4">
      <Input label="Full Name" id="name" {...register('name')} error={errors.name?.message} />
      <Input label="Email" type="email" id="email" {...register('email')} error={errors.email?.message} />
      <Input label="Password" type="password" id="password" {...register('password')} error={errors.password?.message} />
      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">I want to</label>
        <select {...register('role')} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="STUDENT">Learn (Student)</option>
          <option value="INSTRUCTOR">Teach (Instructor)</option>
        </select>
      </div>
      <Button type="submit" loading={register_.isPending} className="w-full">Create Account</Button>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="mt-1 text-sm text-gray-500">Start learning today</p>
        </div>
        <Suspense><RegisterForm /></Suspense>
        <p className="text-center text-sm text-gray-500">
          Already have an account? <Link href="/login" className="text-primary-600 hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
