export type Role = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type QuestionType = 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_BLANK';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  bio?: string;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
  price: number;
  difficulty: Difficulty;
  category: string;
  language: string;
  duration: number;
  instructorId: string;
  instructor?: User;
  published: boolean;
  createdAt: string;
  _count?: { enrollments: number; lessons: number };
  avgRating?: number;
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  videoUrl?: string;
  pdfUrl?: string;
  duration: number;
  order: number;
  courseId: string;
  isFree: boolean;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
  course?: Course;
}

export interface Progress {
  id: string;
  studentId: string;
  lessonId: string;
  courseId: string;
  completed: boolean;
  watchedSeconds: number;
  lastWatched: string;
}

export interface Quiz {
  id: string;
  title: string;
  courseId: string;
  timeLimit?: number;
  questions?: Question[];
}

export interface Question {
  id: string;
  quizId: string;
  text: string;
  type: QuestionType;
  options?: string[];
  answer: string;
  order: number;
}

export interface QuizAttempt {
  id: string;
  studentId: string;
  quizId: string;
  score: number;
  total: number;
  answers: Record<string, string>;
  completedAt: string;
}

export interface Certificate {
  id: string;
  studentId: string;
  courseId: string;
  certificateId: string;
  issuedAt: string;
  student?: User;
  course?: Course;
}

export interface Review {
  id: string;
  studentId: string;
  courseId: string;
  rating: number;
  comment: string;
  createdAt: string;
  student?: User;
}

export interface Wishlist {
  id: string;
  studentId: string;
  courseId: string;
  course?: Course;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

export interface CourseFilters {
  category?: string;
  difficulty?: Difficulty;
  minPrice?: number;
  maxPrice?: number;
  language?: string;
  search?: string;
  page?: number;
  limit?: number;
}
