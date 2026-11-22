import { describe, it, expect } from "vitest";
import {
  projectProgressData,
  calculateOverallProgress,
  calculatePhaseProgress,
  getAllMilestones,
  type ProjectProgressData,
} from "@/config/project-progress";

describe("Project Progress Calculation Engine", () => {
  it("should calculate correct overall progress from current milestone data", () => {
    const summary = calculateOverallProgress(projectProgressData);

    expect(summary.projectName).toBe("Acadexa");
    expect(summary.totalMilestones).toBe(32);
    expect(summary.completedMilestones).toBe(4); // P0-M1, P1-M1, P1-M2, P1-M3
    expect(summary.inProgressMilestones).toBe(0);
    expect(summary.upcomingMilestones).toBe(28);

    // 4 / 32 * 100 = 12.5 -> rounds to 13%
    expect(summary.percentage).toBe(13);
    expect(summary.currentPhase.id).toBe("phase-1");
    expect(summary.nextMilestone?.id).toBe("P1-M4");
    expect(summary.nextMilestone?.status).toBe("upcoming");
  });

  it("should calculate correct phase-level progress", () => {
    const phase0 = projectProgressData.phases.find((p) => p.id === "phase-0")!;
    const p0Summary = calculatePhaseProgress(phase0);
    expect(p0Summary.totalMilestones).toBe(1);
    expect(p0Summary.completedMilestones).toBe(1);
    expect(p0Summary.percentage).toBe(100);

    const phase1 = projectProgressData.phases.find((p) => p.id === "phase-1")!;
    const p1Summary = calculatePhaseProgress(phase1);
    expect(p1Summary.totalMilestones).toBe(6);
    expect(p1Summary.completedMilestones).toBe(3);
    // 3 / 6 * 100 = 50%
    expect(p1Summary.percentage).toBe(50);

    const phase2 = projectProgressData.phases.find((p) => p.id === "phase-2")!;
    const p2Summary = calculatePhaseProgress(phase2);
    expect(p2Summary.totalMilestones).toBe(6);
    expect(p2Summary.completedMilestones).toBe(0);
    expect(p2Summary.percentage).toBe(0);
  });

  it("should dynamically recalculate progress when milestone status changes", () => {
    const modifiedData: ProjectProgressData = JSON.parse(
      JSON.stringify(projectProgressData)
    );

    // Simulate completing P1-M4
    const m4 = getAllMilestones(modifiedData).find((m) => m.id === "P1-M4");
    expect(m4).toBeDefined();
    if (m4) {
      m4.status = "completed";
    }

    const updatedSummary = calculateOverallProgress(modifiedData);
    expect(updatedSummary.completedMilestones).toBe(5);
    // 5 / 32 * 100 = 15.625 -> 16%
    expect(updatedSummary.percentage).toBe(16);

    const updatedP1 = modifiedData.phases.find((p) => p.id === "phase-1")!;
    const updatedP1Summary = calculatePhaseProgress(updatedP1);
    // 4 / 6 * 100 = 66.666 -> 67%
    expect(updatedP1Summary.percentage).toBe(67);
  });
});
