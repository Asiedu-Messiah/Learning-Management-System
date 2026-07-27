'use client';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useResetPassword } from '@/hooks/useAuth';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const reset = useResetPassword();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reset.mutate({ token, password }, {
      onSuccess: () => { toast.success('Password reset!'); router.push('/login'); },
      onError: (e: any) => toast.error(e.response?.data?.error || 'Reset failed'),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm space-y-4">
      <Input label="New Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
      <Button type="submit" loading={reset.isPending} className="w-full">Reset Password</Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Reset Password</h1>
        </div>
        <Suspense><ResetForm /></Suspense>
      </div>
    </div>
  );
}
