'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLogin } from '@/hooks/useAuth';
import { loginSchema, LoginInput } from '@/lib/validations';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (data: LoginInput) => {
    login.mutate(data, {
      onSuccess: () => { toast.success('Welcome back!'); router.push('/dashboard/student'); },
      onError: (e: any) => toast.error(e.response?.data?.error || 'Login failed'),
    });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="mt-1 text-sm text-gray-500">Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm space-y-4">
          <Input label="Email" type="email" id="email" {...register('email')} error={errors.email?.message} />
          <Input label="Password" type="password" id="password" {...register('password')} error={errors.password?.message} />
          <div className="text-right">
            <Link href="/forgot-password" className="text-xs text-primary-600 hover:underline">Forgot password?</Link>
          </div>
          <Button type="submit" loading={login.isPending} className="w-full">Sign In</Button>
        </form>
        <p className="text-center text-sm text-gray-500">
          Don't have an account? <Link href="/register" className="text-primary-600 hover:underline font-medium">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
