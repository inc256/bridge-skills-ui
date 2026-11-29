import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboardPreview } from "./admin.index";

export const Route = createFileRoute("/admin/dashboard")({
  component: AdminDashboardPreview,
});
