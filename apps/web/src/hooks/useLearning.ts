import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useEnrollments() {
  return useQuery({
    queryKey: ['enrollments'],
    queryFn: () => api.get('/enrollments/mine').then(r => r.data.data),
  });
}

export function useEnroll(courseId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post(`/enrollments/${courseId}`).then(r => r.data.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['enrollments'] }),
  });
}

export function useCheckout(courseId: string) {
  return useMutation({
    mutationFn: () => api.post(`/enrollments/${courseId}/checkout`).then(r => r.data.data),
    onSuccess: ({ url }) => { if (url) window.location.href = url; },
  });
}

export function useLessons(courseId: string) {
  return useQuery({
    queryKey: ['lessons', courseId],
    queryFn: () => api.get(`/courses/${courseId}/lessons`).then(r => r.data.data),
    enabled: !!courseId,
  });
}

export function useProgress(courseId: string) {
  return useQuery({
    queryKey: ['progress', courseId],
    queryFn: () => api.get(`/progress/course/${courseId}`).then(r => r.data.data),
    enabled: !!courseId,
  });
}

export function useUpdateProgress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { lessonId: string; courseId: string; completed?: boolean; watchedSeconds?: number }) =>
      api.post('/progress', data).then(r => r.data.data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['progress', vars.courseId] }),
  });
}

export function useReviews(courseId: string) {
  return useQuery({
    queryKey: ['reviews', courseId],
    queryFn: () => api.get(`/reviews/${courseId}`).then(r => r.data),
    enabled: !!courseId,
  });
}

export function useSubmitReview(courseId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { rating: number; comment: string }) => api.post(`/reviews/${courseId}`, data).then(r => r.data.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reviews', courseId] }),
  });
}

export function useWishlist() {
  return useQuery({
    queryKey: ['wishlist'],
    queryFn: () => api.get('/wishlist').then(r => r.data.data),
  });
}

export function useToggleWishlist(courseId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post(`/wishlist/${courseId}`).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['wishlist'] }),
  });
}

export function useCertificates() {
  return useQuery({
    queryKey: ['certificates'],
    queryFn: () => api.get('/certificates/mine').then(r => r.data.data),
  });
}

export function useIssueCertificate(courseId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post(`/certificates/${courseId}`).then(r => r.data.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['certificates'] }),
  });
}

export function useDiscussions(courseId: string) {
  return useQuery({
    queryKey: ['discussions', courseId],
    queryFn: () => api.get(`/courses/${courseId}/discussions`).then(r => r.data.data),
    enabled: !!courseId,
  });
}

export function useCreateDiscussion(courseId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; body: string }) => api.post(`/courses/${courseId}/discussions`, data).then(r => r.data.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['discussions', courseId] }),
  });
}

export function useQuizzes(courseId: string) {
  return useQuery({
    queryKey: ['quizzes', courseId],
    queryFn: () => api.get(`/courses/${courseId}/quizzes`).then(r => r.data.data),
    enabled: !!courseId,
  });
}

export function useQuiz(courseId: string, quizId: string) {
  return useQuery({
    queryKey: ['quiz', quizId],
    queryFn: () => api.get(`/courses/${courseId}/quizzes/${quizId}`).then(r => r.data.data),
    enabled: !!quizId,
  });
}

export function useSubmitQuiz(courseId: string, quizId: string) {
  return useMutation({
    mutationFn: (answers: Record<string, string>) =>
      api.post(`/courses/${courseId}/quizzes/${quizId}/attempt`, { answers }).then(r => r.data.data),
  });
}
