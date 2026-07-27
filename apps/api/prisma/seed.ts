import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const categories = await Promise.all([
    prisma.category.upsert({ where: { slug: 'web-development' }, update: {}, create: { name: 'Web Development', slug: 'web-development' } }),
    prisma.category.upsert({ where: { slug: 'data-science' }, update: {}, create: { name: 'Data Science', slug: 'data-science' } }),
    prisma.category.upsert({ where: { slug: 'mobile-development' }, update: {}, create: { name: 'Mobile Development', slug: 'mobile-development' } }),
    prisma.category.upsert({ where: { slug: 'design' }, update: {}, create: { name: 'Design', slug: 'design' } }),
    prisma.category.upsert({ where: { slug: 'devops' }, update: {}, create: { name: 'DevOps', slug: 'devops' } }),
  ]);

  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@lms.com' },
    update: {},
    create: { name: 'Admin User', email: 'admin@lms.com', password: adminPassword, role: 'ADMIN', emailVerified: true },
  });

  const instructorPassword = await bcrypt.hash('instructor123', 12);
  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@lms.com' },
    update: {},
    create: { name: 'Jane Instructor', email: 'instructor@lms.com', password: instructorPassword, role: 'INSTRUCTOR', emailVerified: true, bio: 'Senior software engineer with 10 years of experience.' },
  });

  const studentPassword = await bcrypt.hash('student123', 12);
  const student = await prisma.user.upsert({
    where: { email: 'student@lms.com' },
    update: {},
    create: { name: 'John Student', email: 'student@lms.com', password: studentPassword, role: 'STUDENT', emailVerified: true },
  });

  const course = await prisma.course.upsert({
    where: { id: 'seed-course-1' },
    update: {},
    create: {
      id: 'seed-course-1',
      title: 'Complete Web Development Bootcamp',
      description: 'Learn HTML, CSS, JavaScript, React, Node.js and more in this comprehensive bootcamp.',
      price: 49.99,
      difficulty: 'BEGINNER',
      language: 'English',
      duration: 3600,
      published: true,
      instructorId: instructor.id,
      categoryId: categories[0].id,
    },
  });

  const lessons = await Promise.all([
    prisma.lesson.upsert({ where: { id: 'seed-lesson-1' }, update: {}, create: { id: 'seed-lesson-1', title: 'Introduction to HTML', order: 1, duration: 600, isFree: true, courseId: course.id } }),
    prisma.lesson.upsert({ where: { id: 'seed-lesson-2' }, update: {}, create: { id: 'seed-lesson-2', title: 'CSS Fundamentals', order: 2, duration: 900, courseId: course.id } }),
    prisma.lesson.upsert({ where: { id: 'seed-lesson-3' }, update: {}, create: { id: 'seed-lesson-3', title: 'JavaScript Basics', order: 3, duration: 1200, courseId: course.id } }),
  ]);

  console.log('✅ Seed complete');
  console.log('Admin:', admin.email, '/ admin123');
  console.log('Instructor:', instructor.email, '/ instructor123');
  console.log('Student:', student.email, '/ student123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
