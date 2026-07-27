import Link from 'next/link';
import Image from 'next/image';
import { Clock, Users, Star } from 'lucide-react';
import { Course } from '@lms/types';
import { formatPrice, formatDuration } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface CourseCardProps {
  course: Course;
}

const difficultyVariant = { BEGINNER: 'success', INTERMEDIATE: 'warning', ADVANCED: 'danger' } as const;

export default function CourseCard({ course }: CourseCardProps) {
  return (
    <Link href={`/courses/${course.id}`} className="group block rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="relative h-44 bg-gray-100">
        {course.thumbnail ? (
          <Image src={course.thumbnail} alt={course.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary-100 to-primary-200">
            <span className="text-4xl">📚</span>
          </div>
        )}
        <div className="absolute top-2 left-2">
          <Badge variant={difficultyVariant[course.difficulty]}>{course.difficulty}</Badge>
        </div>
      </div>
      <div className="p-4 space-y-2">
        <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors">
          {course.title}
        </h3>
        <p className="text-xs text-gray-500">{course.instructor?.name}</p>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {course.avgRating !== undefined && (
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              {course.avgRating.toFixed(1)}
            </span>
          )}
          {course._count && (
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" /> {course._count.enrollments}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" /> {formatDuration(course.duration)}
          </span>
        </div>
        <div className="pt-1 font-bold text-primary-600">{formatPrice(course.price)}</div>
      </div>
    </Link>
  );
}
