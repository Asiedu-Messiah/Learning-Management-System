import Link from 'next/link';
import { BookOpen } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-primary-600 text-lg">
              <BookOpen className="h-5 w-5" /> LearnHub
            </Link>
            <p className="mt-2 text-sm text-gray-500">Learn anything, anywhere, anytime.</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Learn</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-500">
              <li><Link href="/courses" className="hover:text-gray-900">All Courses</Link></li>
              <li><Link href="/courses?category=web-development" className="hover:text-gray-900">Web Dev</Link></li>
              <li><Link href="/courses?category=data-science" className="hover:text-gray-900">Data Science</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Teach</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-500">
              <li><Link href="/register?role=INSTRUCTOR" className="hover:text-gray-900">Become Instructor</Link></li>
              <li><Link href="/dashboard/instructor" className="hover:text-gray-900">Instructor Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Company</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-500">
              <li><Link href="/about" className="hover:text-gray-900">About</Link></li>
              <li><Link href="/contact" className="hover:text-gray-900">Contact</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-200 pt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} LearnHub. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
