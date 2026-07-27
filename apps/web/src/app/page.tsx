import Link from 'next/link';
import { ArrowRight, BookOpen, Award, Users, Star } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20 px-4">
        <div className="mx-auto max-w-4xl text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            Learn Without Limits
          </h1>
          <p className="text-xl text-primary-100 max-w-2xl mx-auto">
            Access thousands of courses taught by expert instructors. Learn at your own pace and earn certificates.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/courses">
              <Button size="lg" className="bg-white text-primary-700 hover:bg-primary-50">
                Browse Courses <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/register?role=INSTRUCTOR">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                Become an Instructor
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white border-b">
        <div className="mx-auto max-w-7xl px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { icon: BookOpen, label: 'Courses', value: '1,000+' },
            { icon: Users, label: 'Students', value: '50,000+' },
            { icon: Award, label: 'Certificates', value: '10,000+' },
            { icon: Star, label: 'Avg Rating', value: '4.8/5' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="space-y-1">
              <Icon className="h-8 w-8 text-primary-600 mx-auto" />
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-sm text-gray-500">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { name: 'Web Development', slug: 'web-development', emoji: '💻' },
              { name: 'Data Science', slug: 'data-science', emoji: '📊' },
              { name: 'Mobile Dev', slug: 'mobile-development', emoji: '📱' },
              { name: 'Design', slug: 'design', emoji: '🎨' },
              { name: 'DevOps', slug: 'devops', emoji: '⚙️' },
            ].map(cat => (
              <Link key={cat.slug} href={`/courses?category=${cat.slug}`}
                className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 bg-white p-6 hover:border-primary-300 hover:shadow-md transition-all text-center">
                <span className="text-3xl">{cat.emoji}</span>
                <span className="text-sm font-medium text-gray-700">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-primary-50">
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <h2 className="text-3xl font-bold text-gray-900">Ready to start learning?</h2>
          <p className="text-gray-600">Join thousands of students already learning on LearnHub.</p>
          <Link href="/register">
            <Button size="lg">Get Started for Free <ArrowRight className="h-5 w-5" /></Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
