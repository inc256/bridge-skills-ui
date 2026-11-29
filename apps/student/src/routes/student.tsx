// apps/student/src/routes/student.tsx
import { createFileRoute, useRouterState, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BarChart3, FileText, LayoutDashboard, Library, MessageCircle, User } from "lucide-react";
import { PortalShell } from "@/components/portal-shell";
import { StudentAuthPage } from "@/components/student-auth-page";
import { getProfile, logout as apiLogout } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { countryDisplayName } from "../../../countries";
import { StudentDashboardSkeleton } from "@/components/student-dashboard-skeleton";

export const Route = createFileRoute("/student")({
  head: () => ({
    meta: [
      { title: "Student — TechBridge" },
      { name: "description", content: "Student dashboard for TechBridge Skills Hub." },
    ],
  }),
  component: StudentLayout,
});

const ALLOWED_ROLES = ["student", "user"];

const NAV_SECTIONS = [
  {
    label: "",
    items: [
      {
        label: "Dashboard",
        to: "/student/dashboard",
        icon: <LayoutDashboard className="h-4 w-4" />,
      },
      { label: "Courses", to: "/student/explore", icon: <Library className="h-4 w-4" /> },
    ],
  },
  {
    label: "Courses",
    dividerBefore: true,
    items: [
      { label: "Forums", to: "/student/forum", icon: <MessageCircle className="h-4 w-4" /> },
      { label: "Assignments", to: "/student/assignments", icon: <FileText className="h-4 w-4" /> },
    ],
  },
  {
    label: "Profile",
    dividerBefore: true,
    items: [
      {
        label: "Stats & Activities",
        to: "/student/achievements",
        icon: <BarChart3 className="h-4 w-4" />,
      },
      { label: "Profile", to: "/student/profile", icon: <User className="h-4 w-4" /> },
    ],
  },
];

function StudentLayout() {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const normalizedPath =
    pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  const { user, isLoading } = useAuth();
  const [checking, setChecking] = useState(true);

  const onLoginPage = normalizedPath === "/student";

  useEffect(() => {
    // No need to check auth on the login page itself.
    if (onLoginPage) {
      setChecking(false);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        // If user is already loaded from auth context, use it
        if (user) {
          // Check if user has the correct role
          if (!ALLOWED_ROLES.includes(user.role?.toLowerCase() ?? "")) {
            await router.navigate({ to: "/student" });
          }
          if (!cancelled) setChecking(false);
          return;
        }

        // Otherwise fetch from API
        try {
          const me = await getProfile();
          if (cancelled) return;

          if (!me || !ALLOWED_ROLES.includes(String(me.role ?? "").toLowerCase())) {
            await router.navigate({ to: "/student" });
            return;
          }
        } catch (error) {
          console.error("Auth check failed:", error);
          if (!cancelled) {
            await router.navigate({ to: "/student" });
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        if (!cancelled) {
          await router.navigate({ to: "/student" });
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [onLoginPage, router, user]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await apiLogout();
    } catch (error) {
      console.error("Logout error:", error);
    }
    await router.navigate({ to: "/student" });
  };

  // If at /student, show login page
  if (onLoginPage) {
    return <StudentAuthPage />;
  }

  // Still verifying the session
  if (checking || isLoading) {
    return (
      <div className="min-h-screen bg-card p-4 sm:p-6">
        <StudentDashboardSkeleton />
      </div>
    );
  }

  // Auth check failed and redirect is in flight
  if (!user) {
    return null;
  }

  // Prepare user data for PortalShell
  const studentName =
    user.full_name ||
    [user.first_name, user.second_name ?? user.last_name].filter(Boolean).join(" ") ||
    user.username ||
    user.email ||
    "Student";
  const studentUser = {
    name: studentName,
    role: user.role || "Student",
    initials: studentName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("")
      .toUpperCase(),
    email: user.email,
    avatar: user.avatar,
    country: countryDisplayName(String(user.country ?? "")),
  };

  // For all other /student/* routes, show the PortalShell
  return (
    <PortalShell
      accent="student"
      title="Dashboard"
      user={studentUser}
      nav={NAV_SECTIONS.flatMap((section) => section.items)}
      navSections={NAV_SECTIONS}
      onLogout={handleLogout}
    />
  );
}

export default StudentLayout;
