'use client';
import { use, useState } from 'react';
import { CheckCircle, Circle, ChevronLeft, ChevronRight, FileText, MessageSquare, Loader2 } from 'lucide-react';
import { useCourse } from '@/hooks/useCourses';
import { useLessons, useProgress, useUpdateProgress, useIssueCertificate, useDiscussions, useCreateDiscussion } from '@/hooks/useLearning';
import VideoPlayer from '@/components/course/VideoPlayer';
import ProgressBar from '@/components/ui/ProgressBar';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

export default function LearnPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: courseId } = use(params);
  const [activeLesson, setActiveLesson] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'discussions'>('overview');
  const [discussionForm, setDiscussionForm] = useState({ title: '', body: '' });

  const { data: course } = useCourse(courseId);
  const { data: lessons, isLoading } = useLessons(courseId);
  const { data: progressData } = useProgress(courseId);
  const updateProgress = useUpdateProgress();
  const issueCert = useIssueCertificate(courseId);
  const { data: discussions } = useDiscussions(courseId);
  const createDiscussion = useCreateDiscussion(courseId);

  const currentLesson = lessons?.find((l: any) => l.id === activeLesson) || lessons?.[0];
  const completedIds = new Set(progressData?.progress?.filter((p: any) => p.completed).map((p: any) => p.lessonId));

  const handleProgress = (seconds: number) => {
    if (!currentLesson) return;
    updateProgress.mutate({ lessonId: currentLesson.id, courseId, watchedSeconds: seconds });
  };

  const handleComplete = () => {
    if (!currentLesson) return;
    updateProgress.mutate({ lessonId: currentLesson.id, courseId, completed: true }, {
      onSuccess: () => toast.success('Lesson completed! ✅'),
    });
  };

  const handleCertificate = () => {
    issueCert.mutate(undefined, {
      onSuccess: () => toast.success('Certificate issued! 🎉'),
      onError: (e: any) => toast.error(e.response?.data?.error || 'Not completed yet'),
    });
  };

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>;

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 shrink-0 border-r border-gray-200 bg-white overflow-y-auto">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900 text-sm line-clamp-2">{course?.title}</h2>
          {progressData && <ProgressBar value={progressData.percentage} className="mt-2" />}
        </div>
        <div className="p-2">
          {lessons?.map((lesson: any, i: number) => (
            <button
              key={lesson.id}
              onClick={() => setActiveLesson(lesson.id)}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                currentLesson?.id === lesson.id ? 'bg-primary-50 text-primary-700' : 'hover:bg-gray-50 text-gray-700'
              }`}
            >
              {completedIds.has(lesson.id)
                ? <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                : <Circle className="h-4 w-4 text-gray-300 shrink-0" />
              }
              <span className="line-clamp-2">{i + 1}. {lesson.title}</span>
            </button>
          ))}
        </div>
        {progressData?.percentage === 100 && (
          <div className="p-4 border-t border-gray-200">
            <Button onClick={handleCertificate} loading={issueCert.isPending} className="w-full" size="sm">
              🎓 Get Certificate
            </Button>
          </div>
        )}
      </aside>

      {/* Main */}
      <div className="flex-1 overflow-y-auto">
        {currentLesson ? (
          <div className="max-w-4xl mx-auto p-6 space-y-6">
            {currentLesson.videoUrl && (
              <VideoPlayer
                url={currentLesson.videoUrl}
                onProgress={handleProgress}
                onComplete={handleComplete}
                initialTime={progressData?.progress?.find((p: any) => p.lessonId === currentLesson.id)?.watchedSeconds}
              />
            )}

            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-gray-900">{currentLesson.title}</h1>
              {!completedIds.has(currentLesson.id) && (
                <Button onClick={handleComplete} size="sm" variant="outline">
                  <CheckCircle className="h-4 w-4" /> Mark Complete
                </Button>
              )}
            </div>

            {currentLesson.description && <p className="text-gray-600">{currentLesson.description}</p>}

            {currentLesson.pdfUrl && (
              <a href={currentLesson.pdfUrl} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 text-primary-600 hover:underline text-sm">
                <FileText className="h-4 w-4" /> Download PDF Resource
              </a>
            )}

            {/* Navigation */}
            <div className="flex justify-between pt-4 border-t border-gray-200">
              <Button
                variant="outline" size="sm"
                onClick={() => {
                  const idx = lessons.findIndex((l: any) => l.id === currentLesson.id);
                  if (idx > 0) setActiveLesson(lessons[idx - 1].id);
                }}
                disabled={lessons?.findIndex((l: any) => l.id === currentLesson.id) === 0}
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  const idx = lessons.findIndex((l: any) => l.id === currentLesson.id);
                  if (idx < lessons.length - 1) setActiveLesson(lessons[idx + 1].id);
                }}
                disabled={lessons?.findIndex((l: any) => l.id === currentLesson.id) === lessons?.length - 1}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
              <div className="flex gap-4">
                {(['overview', 'discussions'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`pb-2 text-sm font-medium capitalize border-b-2 transition-colors ${
                      activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}>
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'discussions' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <input value={discussionForm.title} onChange={e => setDiscussionForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Discussion title..." className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  <textarea value={discussionForm.body} onChange={e => setDiscussionForm(f => ({ ...f, body: e.target.value }))}
                    placeholder="Ask a question or start a discussion..." rows={3}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  <Button size="sm" onClick={() => createDiscussion.mutate(discussionForm, { onSuccess: () => setDiscussionForm({ title: '', body: '' }) })}>
                    <MessageSquare className="h-4 w-4" /> Post
                  </Button>
                </div>
                {discussions?.map((d: any) => (
                  <div key={d.id} className="rounded-lg border border-gray-200 bg-white p-4">
                    <p className="font-medium text-sm">{d.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{d.body}</p>
                    <p className="text-xs text-gray-400 mt-2">by {d.user?.name} · {d._count?.replies} replies</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Select a lesson to start learning
          </div>
        )}
      </div>
    </div>
  );
}
