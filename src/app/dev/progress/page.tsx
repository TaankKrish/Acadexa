import { notFound } from "next/navigation";
import { projectProgressData, calculateOverallProgress } from "@/config/project-progress";
import { ProgressDashboardView } from "./components/ProgressDashboardView";

export const metadata = {
  title: "Development Progress Dashboard — Acadexa",
  description:
    "Internal developer milestone tracking and development roadmap progress for Acadexa.",
};

export default function DevProgressPage() {
  // In production, hide this internal developer tool and return 404
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const progressSummary = calculateOverallProgress(projectProgressData);

  return (
    <ProgressDashboardView
      data={projectProgressData}
      summary={progressSummary}
    />
  );
}
