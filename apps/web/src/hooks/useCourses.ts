import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CourseFilters } from '@lms/types';

export function useCourses(filters: CourseFilters = {}) {
  return useQuery({
    queryKey: ['courses', filters],
    queryFn: () => api.get('/courses', { params: filters }).then(r => r.data),
    staleTime: 2 * 60 * 1000,
  });
}

export function useCourse(id: string) {
  return useQuery({
    queryKey: ['course', id],
    queryFn: () => api.get(`/courses/${id}`).then(r => r.data.data),
    enabled: !!id,
  });
}

export function useInstructorCourses() {
  return useQuery({
    queryKey: ['instructor-courses'],
    queryFn: () => api.get('/courses/instructor/mine').then(r => r.data.data),
  });
}

export function useCreateCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.post('/courses', data).then(r => r.data.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['instructor-courses'] }),
  });
}

export function useUpdateCourse(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.put(`/courses/${id}`, data).then(r => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['course', id] });
      qc.invalidateQueries({ queryKey: ['instructor-courses'] });
    },
  });
}

export function usePublishCourse(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.patch(`/courses/${id}/publish`).then(r => r.data.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['instructor-courses'] }),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/admin/categories').then(r => r.data.data),
    staleTime: 10 * 60 * 1000,
  });
}
