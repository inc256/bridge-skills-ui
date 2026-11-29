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
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-5 w-36" />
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
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="student-skeleton-empty">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3.5 w-64 max-w-[80%]" />
          <Skeleton className="h-4 w-28" />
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
