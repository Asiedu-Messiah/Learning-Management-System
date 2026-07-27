'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCourses } from '@/hooks/useCourses';
import CourseCard from '@/components/course/CourseCard';
import CourseFilters from '@/components/course/CourseFilters';
import { Loader2 } from 'lucide-react';

function CourseGrid() {
  const params = useSearchParams();
  const filters = Object.fromEntries(params.entries());
  const { data, isLoading } = useCourses(filters);

  if (isLoading) return (
    <div className="flex justify-center py-20">
      <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
    </div>
  );

  const courses = data?.data || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">{data?.total || 0} courses found</p>
      </div>
      {courses.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg">No courses found.</p>
          <p className="text-sm mt-1">Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course: any) => <CourseCard key={course.id} course={course} />)}
        </div>
      )}
    </div>
  );
}

export default function CoursesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">All Courses</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-64 shrink-0">
          <div className="rounded-xl border border-gray-200 bg-white p-5 sticky top-20">
            <h2 className="font-semibold text-gray-900 mb-4">Filters</h2>
            <Suspense><CourseFilters /></Suspense>
          </div>
        </aside>
        <div className="flex-1">
          <Suspense fallback={<div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>}>
            <CourseGrid />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
