import { createFileRoute } from "@tanstack/react-router";
import UniversityDashboardPage from "./dashboard/university";

export const Route = createFileRoute("/college-lab")({
  component: UniversityDashboardPage,
});
