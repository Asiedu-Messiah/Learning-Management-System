'use client';
import Link from 'next/link';
import { BookOpen, Award, Heart, Clock, Play, Loader2 } from 'lucide-react';
import { useEnrollments, useCertificates, useWishlist } from '@/hooks/useLearning';
import { useAuthStore } from '@/store/auth';
import Card from '@/components/ui/Card';
import ProgressBar from '@/components/ui/ProgressBar';
import { formatDate } from '@/lib/utils';

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const { data: enrollments, isLoading } = useEnrollments();
  const { data: certificates } = useCertificates();
  const { data: wishlist } = useWishlist();

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}! 👋</h1>
        <p className="text-gray-500 mt-1">Continue your learning journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: 'Enrolled', value: enrollments?.length || 0, color: 'text-blue-600 bg-blue-50' },
          { icon: Award, label: 'Certificates', value: certificates?.length || 0, color: 'text-green-600 bg-green-50' },
          { icon: Heart, label: 'Wishlist', value: wishlist?.length || 0, color: 'text-red-600 bg-red-50' },
          { icon: Clock, label: 'In Progress', value: enrollments?.length || 0, color: 'text-purple-600 bg-purple-50' },
        ].map(({ icon: Icon, label, value, color }) => (
          <Card key={label}>
            <div className="flex items-center gap-3">
              <div className={`rounded-lg p-2 ${color}`}><Icon className="h-5 w-5" /></div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* My Courses */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">My Courses</h2>
          <Link href="/courses" className="text-sm text-primary-600 hover:underline">Browse more</Link>
        </div>
        {enrollments?.length === 0 ? (
          <Card>
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>You haven't enrolled in any courses yet.</p>
              <Link href="/courses" className="mt-3 inline-block text-primary-600 hover:underline text-sm">Browse courses</Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrollments?.map((enrollment: any) => (
              <Card key={enrollment.id} padding={false} className="overflow-hidden">
                <div className="p-4 space-y-3">
                  <h3 className="font-semibold text-gray-900 line-clamp-2">{enrollment.course?.title}</h3>
                  <p className="text-xs text-gray-500">by {enrollment.course?.instructor?.name}</p>
                  <ProgressBar value={0} />
                  <Link href={`/courses/${enrollment.courseId}/learn`}>
                    <button className="flex items-center gap-2 text-sm text-primary-600 hover:underline">
                      <Play className="h-4 w-4" /> Continue Learning
                    </button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Certificates */}
      {certificates && certificates.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">My Certificates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map((cert: any) => (
              <Card key={cert.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{cert.course?.title}</p>
                    <p className="text-xs text-gray-500 mt-1">Issued {formatDate(cert.issuedAt)}</p>
                  </div>
                  <a href={`/api/certificates/${cert.certificateId}/download`} target="_blank"
                    className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                    <Award className="h-4 w-4" /> Download
                  </a>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
