'use client';
import { useQuery } from '@tanstack/react-query';
import { Users, BookOpen, Award, TrendingUp, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => api.get('/admin/analytics').then(r => r.data.data),
  });

  const { data: usersData } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/admin/users').then(r => r.data),
  });

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Total Users', value: data?.totalUsers || 0, color: 'text-blue-600 bg-blue-50' },
          { icon: BookOpen, label: 'Total Courses', value: data?.totalCourses || 0, color: 'text-green-600 bg-green-50' },
          { icon: Award, label: 'Enrollments', value: data?.totalEnrollments || 0, color: 'text-purple-600 bg-purple-50' },
          { icon: TrendingUp, label: 'Paid Enrollments', value: data?.totalRevenue || 0, color: 'text-yellow-600 bg-yellow-50' },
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="font-bold text-gray-900 mb-4">Top Courses</h2>
          <div className="space-y-3">
            {data?.topCourses?.map((course: any) => (
              <div key={course.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900 line-clamp-1">{course.title}</p>
                  <p className="text-xs text-gray-500">{course.instructor?.name}</p>
                </div>
                <Badge variant="info">{course._count?.enrollments} students</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-bold text-gray-900 mb-4">Recent Enrollments</h2>
          <div className="space-y-3">
            {data?.recentEnrollments?.map((e: any) => (
              <div key={e.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-gray-900">{e.student?.name}</p>
                  <p className="text-xs text-gray-500 line-clamp-1">{e.course?.title}</p>
                </div>
                <span className="text-xs text-gray-400">{formatDate(e.enrolledAt)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="font-bold text-gray-900 mb-4">Users ({usersData?.total})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs text-gray-500">
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Email</th>
                <th className="pb-2 font-medium">Role</th>
                <th className="pb-2 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {usersData?.data?.map((user: any) => (
                <tr key={user.id}>
                  <td className="py-2 font-medium text-gray-900">{user.name}</td>
                  <td className="py-2 text-gray-500">{user.email}</td>
                  <td className="py-2">
                    <Badge variant={user.role === 'ADMIN' ? 'danger' : user.role === 'INSTRUCTOR' ? 'warning' : 'default'}>
                      {user.role}
                    </Badge>
                  </td>
                  <td className="py-2 text-gray-400">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
