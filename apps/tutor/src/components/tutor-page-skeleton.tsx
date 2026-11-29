import { Skeleton } from "@/components/ui/skeleton";

export function TutorPageSkeleton({
  variant = "table",
}: {
  variant?: "table" | "students" | "certificates" | "builder";
}) {
  if (variant === "builder") {
    return (
      <div
        className="tutor-page-skeleton mx-auto w-full max-w-[1200px] px-1 pb-24 sm:px-2 lg:pb-8"
        aria-busy="true"
        aria-label="Loading course builder"
      >
        <div className="mb-6 flex gap-2 overflow-hidden rounded-xl border border-border bg-card p-2">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-10 w-32 shrink-0 rounded-lg" />
          ))}
        </div>
        <section className="rounded-xl border border-border bg-card p-4 sm:p-8">
          <Skeleton className="mb-6 h-6 w-24" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const isCertificates = variant === "certificates";
  const isStudents = variant === "students";

  return (
    <div
      className="tutor-page-skeleton mx-auto w-full max-w-[1200px] space-y-6 px-1 pb-24 sm:px-2 lg:pb-8"
      aria-busy="true"
      aria-label={isCertificates ? "Loading certificates" : "Loading students"}
    >
      <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5">
        <div className="space-y-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-64 max-w-[70%]" />
        </div>
        {isStudents && <Skeleton className="h-10 w-16 rounded-lg" />}
      </div>
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 md:flex-row md:items-center">
        <Skeleton className="h-12 flex-1 rounded-lg" />
        <div className="flex gap-4">
          <Skeleton className="h-12 w-full rounded-lg md:w-[180px]" />
          <Skeleton className="h-12 w-full rounded-lg md:w-[180px]" />
        </div>
      </div>
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="grid grid-cols-[1.4fr_2fr_1.5fr_1fr] gap-6 border-b border-border px-6 py-[18px]">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-4 w-[70%]" />
          ))}
        </div>
        {[0, 1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="grid grid-cols-[1.4fr_2fr_1.5fr_1fr] items-center gap-6 border-b border-border px-6 py-5 last:border-b-0"
          >
            {isCertificates ? (
              <>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-[70%]" />
                <Skeleton className="h-4 w-[60%]" />
                <Skeleton className="h-5 w-16 rounded" />
              </>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                  <Skeleton className="h-4 w-28" />
                </div>
                <Skeleton className="h-4 w-[70%]" />
                <Skeleton className="h-4 w-[75%]" />
                <Skeleton className="h-4 w-10" />
              </>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
