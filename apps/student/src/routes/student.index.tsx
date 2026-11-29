import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, ArrowRight, Bookmark, BookOpen, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { CourseCard } from "@/components/course-card";
import { CourseThumb } from "@/components/course-thumb";
import { getCourses, getMe, getMyEnrollments, getLocalWishlistCourses } from "@/lib/api";
import type { Course } from "@/lib/api";
import { StudentDashboardSkeleton } from "@/components/student-dashboard-skeleton";

export const Route = createFileRoute("/student/")({
  component: StudentDashboard,
  pendingComponent: StudentDashboardSkeleton,
});

type StudentEnrollment = {
  id?: string | number;
  course: Course | null;
  status: string;
  progress?: number;
};

type StudentProfile = {
  first_name?: string;
  full_name?: string;
};

function StudentDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<StudentEnrollment[]>([]);
  const [user, setUser] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [courseList, userData] = await Promise.all([getCourses(), getMe()]);
        const enrollmentList = await getMyEnrollments(courseList);
        if (!active) return;
        setCourses(courseList);
        setEnrollments(enrollmentList);
        setUser(userData);
      } catch (loadError) {
        if (!active) return;
        console.error("Failed to load student dashboard:", loadError);
        setError("Could not load your dashboard. Please try again.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const activeEnrollments = enrollments.filter(
    (enrollment) => String(enrollment.status).toLowerCase() === "active",
  );
  const completedCount = enrollments.filter(
    (enrollment) => String(enrollment.status).toLowerCase() === "completed",
  ).length;
  const savedCoursesCount = getLocalWishlistCourses().length;
  const enrolledCourseIds = new Set(
    enrollments.map((enrollment) => enrollment.course?.id).filter(Boolean),
  );
  const recommended = courses.filter((course) => !enrolledCourseIds.has(course.id));
  const showRecommendedFirst = enrollments.length === 0;

  const recommendedSection = (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-[20px] font-semibold tracking-tight">Recommended for you</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Based on your current learning progress.
          </p>
        </div>
        <Link to="/student/explore" className="text-sm font-medium text-primary hover:underline">
          Explore all →
        </Link>
      </div>
      <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recommended.length > 0 ? (
          recommended.slice(0, 2).map((course) => <CourseCard key={course.id} course={course} />)
        ) : (
          <div className="col-span-full rounded-xl border border-dashed border-border p-6 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium">No recommended courses yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              There are no other published courses to show right now.
            </p>
            <Link
              to="/student/explore"
              className="mt-3 inline-flex text-sm font-medium text-primary hover:underline"
            >
              Browse courses
            </Link>
          </div>
        )}
      </div>
    </section>
  );

  if (isLoading) {
    return <StudentDashboardSkeleton />;
  }

  if (error) {
    return (
      <div role="alert" className="card-surface flex flex-col items-center gap-3 p-8 text-center">
        <AlertCircle className="h-8 w-8 text-destructive" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">{error}</p>
        <button
          type="button"
          onClick={() => setLoadAttempt((attempt) => attempt + 1)}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-secondary"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h2 className="mt-1 text-[28px] font-semibold tracking-tight">
            Welcome back, {user?.first_name ?? user?.full_name?.split(" ")[0] ?? "Learner"}.
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your courses and enrollments, all in one place.
          </p>
        </div>
        <Link
          to="/student/explore"
          className="inline-flex items-center gap-1.5 rounded-[14px] bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Explore courses <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <section
        aria-label="Learning overview"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
      >
        {[
          {
            icon: Trophy,
            label: "Completed",
            value: completedCount,
            unit: "courses",
            to: "/student/my-learning",
            accent: "text-amber-600",
            bg: "bg-amber-500/10",
          },
          {
            icon: BookOpen,
            label: "Active",
            value: activeEnrollments.length,
            unit: "courses",
            to: "/student/my-learning",
            accent: "text-primary",
            bg: "bg-primary/10",
          },
          {
            icon: BookOpen,
            label: "Enrolled",
            value: enrollments.length,
            unit: "courses",
            to: "/student/my-learning",
            accent: "text-emerald-600",
            bg: "bg-emerald-500/10",
          },
          {
            icon: Bookmark,
            label: "Saved",
            value: savedCoursesCount,
            unit: "courses",
            to: "/student/bookmarks",
            accent: "text-sky-600",
            bg: "bg-sky-500/10",
          },
        ].map((s) => (
          <Link
            key={s.label}
            to={s.to}
            className="card-surface group p-4 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-soft sm:p-5"
          >
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${s.bg} ${s.accent}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 text-[28px] font-semibold tracking-tight">
              {s.value}
              <span className="ml-1 text-sm font-normal text-muted-foreground">{s.unit}</span>
            </div>
            <div className="text-xs font-medium text-muted-foreground">{s.label}</div>
          </Link>
        ))}
      </section>

      {showRecommendedFirst && recommendedSection}

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <section className="card-surface p-5 sm:p-6">
          <SectionHead
            title="Active enrollments"
            href="/student/my-learning"
            hrefLabel="View all"
          />
          <div className="mt-4 space-y-3">
            {activeEnrollments.length > 0 ? (
              activeEnrollments.slice(0, 3).map((enrollment, index) => {
                const course = enrollment.course;
                return course ? (
                  <Link
                    key={enrollment.id ?? course.id ?? index}
                    to="/student/course/$slug"
                    params={{ slug: course.slug }}
                    className="group flex items-center gap-4 rounded-2xl border border-border p-3 hover:border-primary/40 hover:bg-secondary/40 transition-colors"
                  >
                    <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl">
                      <CourseThumb
                        variant={course.image}
                        color={course.color}
                        thumbnail={course.thumbnail}
                        title={course.title}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold group-hover:text-primary transition-colors">
                        {course.title}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {course.instructor} · Active enrollment
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                  </Link>
                ) : null;
              })
            ) : (
              <p className="text-sm text-muted-foreground">You have no active enrollments yet.</p>
            )}
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-muted-foreground uppercase tracking-widest">
            <BookOpen className="h-4 w-4 text-primary" />
            Learning progress
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            The connected API provides course enrollments, but does not expose lesson progress,
            study time, or certificates yet.
          </p>
          <Link
            to="/student/explore"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Browse courses <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      </div>

      {!showRecommendedFirst && recommendedSection}
    </div>
  );
}

function SectionHead({
  title,
  href,
  hrefLabel,
}: {
  title: string;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="flex items-center gap-2 text-[16px] font-semibold">{title}</h3>
      {href && (
        <Link to={href} className="text-xs font-medium text-primary hover:underline">
          {hrefLabel} →
        </Link>
      )}
    </div>
  );
}
