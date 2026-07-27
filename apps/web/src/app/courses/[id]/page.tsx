'use client';
import { use } from 'react';
import Image from 'next/image';
import { Clock, Users, Globe, BookOpen, Star, Heart, Play, CheckCircle, Loader2 } from 'lucide-react';
import { useCourse } from '@/hooks/useCourses';
import { useEnroll, useCheckout, useEnrollments, useToggleWishlist, useWishlist, useReviews } from '@/hooks/useLearning';
import { useAuthStore } from '@/store/auth';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import StarRating from '@/components/ui/StarRating';
import { formatPrice, formatDuration, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuthStore();
  const { data: course, isLoading } = useCourse(id);
  const { data: enrollments } = useEnrollments();
  const { data: wishlist } = useWishlist();
  const { data: reviewData } = useReviews(id);
  const enroll = useEnroll(id);
  const checkout = useCheckout(id);
  const toggleWishlist = useToggleWishlist(id);

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>;
  if (!course) return <div className="text-center py-20">Course not found</div>;

  const isEnrolled = enrollments?.some((e: any) => e.courseId === id);
  const isWishlisted = wishlist?.some((w: any) => w.courseId === id);

  const handleEnroll = async () => {
    if (!user) { toast.error('Please login to enroll'); return; }
    if (course.price > 0) {
      checkout.mutate(undefined, { onError: () => toast.error('Checkout failed') });
    } else {
      enroll.mutate(undefined, {
        onSuccess: () => toast.success('Enrolled successfully!'),
        onError: () => toast.error('Enrollment failed'),
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex gap-2 mb-3">
              <Badge variant="info">{course.category?.name}</Badge>
              <Badge variant={course.difficulty === 'BEGINNER' ? 'success' : course.difficulty === 'INTERMEDIATE' ? 'warning' : 'danger'}>
                {course.difficulty}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
            <p className="mt-3 text-gray-600">{course.description}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {course._count?.enrollments} students</span>
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {formatDuration(course.duration)}</span>
              <span className="flex items-center gap-1"><Globe className="h-4 w-4" /> {course.language}</span>
              <span className="flex items-center gap-1"><BookOpen className="h-4 w-4" /> {course._count?.lessons} lessons</span>
            </div>
            <p className="mt-2 text-sm text-gray-500">By <span className="font-medium text-gray-700">{course.instructor?.name}</span></p>
          </div>

          {/* Curriculum */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Course Curriculum</h2>
            <div className="space-y-2">
              {course.lessons?.map((lesson: any, i: number) => (
                <div key={lesson.id} className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-400 w-6">{i + 1}</span>
                    {lesson.isFree ? <Play className="h-4 w-4 text-primary-600" /> : <CheckCircle className="h-4 w-4 text-gray-300" />}
                    <span className="text-sm text-gray-700">{lesson.title}</span>
                    {lesson.isFree && <Badge variant="success" className="text-xs">Free</Badge>}
                  </div>
                  <span className="text-xs text-gray-400">{formatDuration(lesson.duration)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Reviews {reviewData?.avgRating ? `(${reviewData.avgRating} ⭐)` : ''}
            </h2>
            {reviewData?.data?.length === 0 ? (
              <p className="text-gray-500 text-sm">No reviews yet.</p>
            ) : (
              <div className="space-y-4">
                {reviewData?.data?.map((review: any) => (
                  <div key={review.id} className="rounded-lg border border-gray-200 bg-white p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-xs">
                        {review.student?.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{review.student?.name}</p>
                        <StarRating rating={review.rating} />
                      </div>
                      <span className="ml-auto text-xs text-gray-400">{formatDate(review.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-600">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden">
            {course.thumbnail && (
              <div className="relative h-48">
                <Image src={course.thumbnail} alt={course.title} fill className="object-cover" />
              </div>
            )}
            <div className="p-6 space-y-4">
              <div className="text-3xl font-bold text-gray-900">{formatPrice(course.price)}</div>
              {isEnrolled ? (
                <Link href={`/courses/${id}/learn`}>
                  <Button className="w-full" size="lg">
                    <Play className="h-5 w-5" /> Continue Learning
                  </Button>
                </Link>
              ) : (
                <Button onClick={handleEnroll} loading={enroll.isPending || checkout.isPending} className="w-full" size="lg">
                  {course.price > 0 ? `Enroll for ${formatPrice(course.price)}` : 'Enroll for Free'}
                </Button>
              )}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => toggleWishlist.mutate()}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                {isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </Button>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-gray-400" /> {formatDuration(course.duration)} total</li>
                <li className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-gray-400" /> {course._count?.lessons} lessons</li>
                <li className="flex items-center gap-2"><Globe className="h-4 w-4 text-gray-400" /> {course.language}</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-gray-400" /> Certificate of completion</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
