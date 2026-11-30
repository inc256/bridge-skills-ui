import { Skeleton } from "@/components/ui/skeleton";

export function StudentDashboardSkeleton() {
  return (
    <div
      className="student-dashboard-skeleton"
      aria-busy="true"
      aria-label="Loading student dashboard"
    >
      <div className="student-skeleton-welcome">
        <Skeleton className="student-skeleton-title" />
        <Skeleton className="student-skeleton-subtitle" />
      </div>

      <div className="student-skeleton-stats">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="student-skeleton-stat">
            <div className="flex items-start justify-between">
              <Skeleton className="h-8 w-12" />
              <Skeleton className="h-6 w-6 rounded-full" />
            </div>
            <Skeleton className="h-4 w-[70%]" />
          </div>
        ))}
      </div>

      <div className="student-skeleton-tabs">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-5 w-36" />
        ))}
      </div>

      <div className="student-skeleton-course">
        <div className="student-skeleton-course-top">
          <Skeleton className="student-skeleton-course-image" />
          <div className="student-skeleton-course-details">
            <Skeleton className="h-5 w-[48%]" />
            <Skeleton className="h-3.5 w-[28%]" />
            <Skeleton className="h-5 w-20 rounded" />
          </div>
        </div>
        <div className="student-skeleton-progress">
          <Skeleton className="h-2.5 flex-1 rounded-full" />
          <Skeleton className="h-4 w-10 rounded" />
        </div>
        <div className="student-skeleton-actions">
          <Skeleton className="h-12 flex-1 rounded-lg" />
          <Skeleton className="h-12 w-12 rounded-lg" />
        </div>
      </div>

      <div className="student-skeleton-section">
        <div className="student-skeleton-section-header">
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
        </div>
        <div className="space-y-3">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="grid gap-3 rounded-lg border border-border bg-card p-3 sm:p-4 md:grid-cols-[minmax(13rem,0.7fr)_minmax(0,1.3fr)]"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-5 w-40 max-w-[70%]" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <Skeleton className="h-3.5 w-36 max-w-full" />
                <Skeleton className="h-3.5 w-48 max-w-full" />
              </div>
              <div className="space-y-2 border-t border-border pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
                <Skeleton className="h-3.5 w-28" />
                <div className="grid gap-2 rounded-lg border border-border p-2.5 sm:grid-cols-2">
                  <Skeleton className="h-4 w-36 max-w-full" />
                  <Skeleton className="h-4 w-32 max-w-full" />
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-[85%]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="student-skeleton-section">
        <div className="student-skeleton-section-header">
          <div className="space-y-2">
            <Skeleton className="h-6 w-44" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="student-skeleton-recommended">
          {[0, 1, 2].map((item) => (
            <div key={item} className="student-skeleton-recommended-card">
              <Skeleton className="h-36 w-full rounded-t-xl" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-5 w-[70%]" />
                <Skeleton className="h-3.5 w-[45%]" />
                <Skeleton className="h-9 w-full rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
