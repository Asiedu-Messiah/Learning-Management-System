'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Plus, BookOpen, Users, Star, Eye, EyeOff, Loader2, Edit } from 'lucide-react';
import { useInstructorCourses, useCreateCourse, usePublishCourse } from '@/hooks/useCourses';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { courseSchema, CourseInput } from '@/lib/validations';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';

function CreateCourseModal({ onClose }: { onClose: () => void }) {
  const createCourse = useCreateCourse();
  const { register, handleSubmit, formState: { errors } } = useForm<CourseInput>({ resolver: zodResolver(courseSchema) });

  const onSubmit = (data: CourseInput) => {
    createCourse.mutate(data, {
      onSuccess: () => { toast.success('Course created!'); onClose(); },
      onError: () => toast.error('Failed to create course'),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 space-y-4">
        <h2 className="text-lg font-bold">Create New Course</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Title" {...register('title')} error={errors.title?.message} />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea {...register('description')} rows={3} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            {errors.description && <p className="text-xs text-red-600">{errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Price ($)" type="number" step="0.01" {...register('price')} error={errors.price?.message} />
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Difficulty</label>
              <select {...register('difficulty')} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
          </div>
          <Input label="Language" {...register('language')} defaultValue="English" />
          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={createCourse.isPending}>Create Course</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CourseRow({ course }: { course: any }) {
  const publish = usePublishCourse(course.id);
  return (
    <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 bg-white hover:shadow-sm transition-shadow">
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 truncate">{course.title}</p>
        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
          <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {course._count?.enrollments} students</span>
          <span>{formatPrice(course.price)}</span>
          <Badge variant={course.published ? 'success' : 'warning'}>{course.published ? 'Published' : 'Draft'}</Badge>
        </div>
      </div>
      <div className="flex items-center gap-2 ml-4">
        <Link href={`/courses/${course.id}`}>
          <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
        </Link>
        <Button variant="outline" size="sm" onClick={() => publish.mutate()} loading={publish.isPending}>
          {course.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {course.published ? 'Unpublish' : 'Publish'}
        </Button>
      </div>
    </div>
  );
}

export default function InstructorDashboard() {
  const { data: courses, isLoading } = useInstructorCourses();
  const [showCreate, setShowCreate] = useState(false);

  const totalStudents = courses?.reduce((s: number, c: any) => s + c._count.enrollments, 0) || 0;

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Instructor Dashboard</h1>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" /> New Course
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { icon: BookOpen, label: 'Total Courses', value: courses?.length || 0, color: 'text-blue-600 bg-blue-50' },
          { icon: Users, label: 'Total Students', value: totalStudents, color: 'text-green-600 bg-green-50' },
          { icon: Star, label: 'Published', value: courses?.filter((c: any) => c.published).length || 0, color: 'text-yellow-600 bg-yellow-50' },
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

      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">My Courses</h2>
        {courses?.length === 0 ? (
          <Card>
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No courses yet. Create your first course!</p>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {courses?.map((course: any) => <CourseRow key={course.id} course={course} />)}
          </div>
        )}
      </div>

      {showCreate && <CreateCourseModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
