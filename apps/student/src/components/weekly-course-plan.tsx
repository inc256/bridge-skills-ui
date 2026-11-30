import { useEffect, useState } from "react";
import { enrollInCourse, setWeeklyTaskProgress, type StudentEnrollment } from "@/lib/api";

type WeeklyCoursePlanProps = {
  enrollments: StudentEnrollment[];
  onRefresh: () => void;
};

function formatDate(value: string | undefined) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function WeeklyCoursePlan({ enrollments, onRefresh }: WeeklyCoursePlanProps) {
  const [completedTasks, setCompletedTasks] = useState<Record<string, Set<string>>>({});
  const [busyTask, setBusyTask] = useState<string | null>(null);
  const [retaking, setRetaking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCompletedTasks(
      Object.fromEntries(
        enrollments.map((enrollment) => [enrollment.id, new Set(enrollment.completedTaskIds)]),
      ),
    );
  }, [enrollments]);

  async function toggleTask(enrollment: StudentEnrollment, taskId: string) {
    const key = `${enrollment.id}:${taskId}`;
    const wasCompleted = completedTasks[enrollment.id]?.has(taskId) ?? false;
    setBusyTask(key);
    setError(null);
    try {
      await setWeeklyTaskProgress(enrollment.id, taskId, !wasCompleted);
      setCompletedTasks((current) => {
        const next = new Set(current[enrollment.id] ?? []);
        if (wasCompleted) next.delete(taskId);
        else next.add(taskId);
        return { ...current, [enrollment.id]: next };
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update this weekly task.");
    } finally {
      setBusyTask(null);
    }
  }

  async function retake(enrollment: StudentEnrollment) {
    if (!enrollment.course) return;
    setRetaking(enrollment.id);
    setError(null);
    try {
      await enrollInCourse(enrollment.course.id);
      onRefresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not start a new course attempt.");
    } finally {
      setRetaking(null);
    }
  }

  function renderWeek(
    enrollment: StudentEnrollment,
    week: StudentEnrollment["weeklyPlan"][number],
    current: boolean,
  ) {
    return (
      <section
        key={`${enrollment.id}-${week.week_number}`}
        className={`rounded-lg p-2.5 ${
          current ? "border border-primary/30 bg-primary/5" : "bg-secondary/40"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-semibold sm:text-sm">
            Week {week.week_number}: {week.title}
          </h4>
          {current && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
              Current week
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{week.focus}</p>
        {week.tasks.length > 0 && (
          <p className="mt-1 text-[11px] text-muted-foreground">
            {week.tasks.filter((task) => completedTasks[enrollment.id]?.has(task.id)).length}
            /{week.tasks.length} tasks complete
          </p>
        )}
        {week.tasks.some((task) => task.module_id || task.lesson_id) && (
          <p className="mt-1 text-[11px] text-muted-foreground">
            Curriculum-linked tasks are checked automatically when completed.
          </p>
        )}
        <ul className="mt-2 grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
          {week.tasks.map((task) => {
            const checked = completedTasks[enrollment.id]?.has(task.id) ?? false;
            const key = `${enrollment.id}:${task.id}`;
            const autoCompleted = Boolean(task.module_id || task.lesson_id);
            return (
              <li key={task.id}>
                <label className="flex items-start gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={
                      enrollment.status.toLowerCase() === "expired" ||
                      busyTask === key ||
                      autoCompleted
                    }
                    onChange={() => void toggleTask(enrollment, task.id)}
                    className="mt-0.5 h-3.5 w-3.5 accent-primary"
                  />
                  <span className={checked ? "text-muted-foreground line-through" : ""}>
                    {task.title}
                    {autoCompleted && (
                      <span className="ml-1 text-[10px] text-muted-foreground">(automatic)</span>
                    )}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  return (
    <section
      className="mt-8 rounded-xl border border-border bg-card p-3 sm:p-4"
      aria-labelledby="weekly-plan-heading"
    >
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 id="weekly-plan-heading" className="text-base font-semibold">
          Weekly learning plan
        </h2>
        <p className="text-xs text-muted-foreground">
          One new week unlocks every seven days. Each course has its own plan and progress.
        </p>
      </div>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      {enrollments.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-4 text-center text-sm text-muted-foreground">
          Enroll in a course to see its weekly learning plan here.
        </p>
      ) : (
        <div className="space-y-3">
          {enrollments.map((enrollment) => {
            const status = enrollment.status.toLowerCase();
            const expired = status === "expired";
            const extension = status === "extension";
            const expiryDate = enrollment.expiresAt ? new Date(enrollment.expiresAt) : null;
            const extensionDaysRemaining =
              expiryDate && !Number.isNaN(expiryDate.getTime())
                ? Math.max(0, Math.ceil((expiryDate.getTime() - Date.now()) / 86400000))
                : null;
            const originalDeadline = enrollment.originalDeadlineAt
              ? new Date(enrollment.originalDeadlineAt)
              : null;
            const courseDaysRemaining =
              originalDeadline && !Number.isNaN(originalDeadline.getTime())
                ? Math.max(0, Math.ceil((originalDeadline.getTime() - Date.now()) / 86400000))
                : null;
            const currentWeek = enrollment.weeklyPlan.at(-1);
            const previousWeeks = enrollment.weeklyPlan.slice(0, -1);
            const totalWeeks =
              enrollment.weeklyPlanTotalWeeks ?? enrollment.weeklyPlan.length;

            return (
              <article key={enrollment.id} className="rounded-lg border border-border p-3 sm:p-4">
                <div className="grid gap-3 md:grid-cols-[minmax(13rem,0.7fr)_minmax(0,1.3fr)] md:gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">{enrollment.course?.title ?? "Course"}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          expired
                            ? "bg-destructive/10 text-destructive"
                            : extension
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                              : status === "completed"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                                : "bg-secondary text-secondary-foreground"
                        }`}
                      >
                        {enrollment.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Attempt {enrollment.attemptNumber ?? 1}
                      {enrollment.originalDeadlineAt && (
                        <> · Due {formatDate(enrollment.originalDeadlineAt)}</>
                      )}
                    </p>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {expired
                        ? "This attempt has ended. Start over to regain access."
                        : extension
                          ? `${extensionDaysRemaining ?? 0} extension days remain.`
                          : status === "completed"
                            ? `Completed on ${formatDate(enrollment.completedAt ?? undefined)}.`
                            : `${courseDaysRemaining ?? 0} days remain in your initial course period.`}
                    </p>
                    {expired && enrollment.course && (
                      <button
                        type="button"
                        onClick={() => void retake(enrollment)}
                        disabled={retaking === enrollment.id}
                        className="mt-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
                      >
                        {retaking === enrollment.id ? "Starting…" : "Start course again"}
                      </button>
                    )}
                  </div>
                  <div className="min-w-0 border-t border-border pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
                    {totalWeeks === 0 ? (
                      <p className="rounded-lg bg-secondary/40 p-2.5 text-xs text-muted-foreground">
                        The tutor has not added a weekly plan for this course yet.
                      </p>
                    ) : enrollment.weeklyPlan.length === 0 ? (
                      <p className="rounded-lg bg-secondary/40 p-2.5 text-xs text-muted-foreground">
                        Your first weekly plan item will appear here when it is available.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-[11px] font-medium text-muted-foreground">
                          Week {currentWeek?.week_number ?? 1} of {totalWeeks}
                        </p>
                        {currentWeek && renderWeek(enrollment, currentWeek, true)}
                        {previousWeeks.length > 0 && (
                          <details className="rounded-lg border border-border px-2.5 py-1.5">
                            <summary className="cursor-pointer text-xs font-medium">
                              Review {previousWeeks.length} previous{" "}
                              {previousWeeks.length === 1 ? "week" : "weeks"}
                            </summary>
                            <div className="mt-2 space-y-2">
                              {previousWeeks.map((week) => renderWeek(enrollment, week, false))}
                            </div>
                          </details>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
