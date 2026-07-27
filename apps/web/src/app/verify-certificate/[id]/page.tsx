'use client';
import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import Card from '@/components/ui/Card';

export default function VerifyCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, isError } = useQuery({
    queryKey: ['verify-cert', id],
    queryFn: () => api.get(`/certificates/verify/${id}`).then(r => r.data.data),
  });

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md text-center space-y-4">
        {isError || !data ? (
          <>
            <XCircle className="h-16 w-16 text-red-500 mx-auto" />
            <h1 className="text-xl font-bold text-gray-900">Certificate Not Found</h1>
            <p className="text-gray-500 text-sm">This certificate ID is invalid or does not exist.</p>
          </>
        ) : (
          <>
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            <h1 className="text-xl font-bold text-gray-900">Certificate Verified ✅</h1>
            <div className="space-y-2 text-sm text-gray-600">
              <p><span className="font-medium">Student:</span> {data.student?.name}</p>
              <p><span className="font-medium">Course:</span> {data.course?.title}</p>
              <p><span className="font-medium">Issued:</span> {formatDate(data.issuedAt)}</p>
              <p className="text-xs text-gray-400 break-all">ID: {data.certificateId}</p>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
