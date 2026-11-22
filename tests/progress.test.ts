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
    expect(summary.completedMilestones).toBe(5); // P0-M1, P1-M1, P1-M2, P1-M3, P1-M4
    expect(summary.inProgressMilestones).toBe(0);
    expect(summary.upcomingMilestones).toBe(27);

    // 5 / 32 * 100 = 15.625 -> rounds to 16%
    expect(summary.percentage).toBe(16);
    expect(summary.currentPhase.id).toBe("phase-1");
    expect(summary.nextMilestone?.id).toBe("P1-M5");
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
    expect(p1Summary.completedMilestones).toBe(4);
    // 4 / 6 * 100 = 66.666 -> 67%
    expect(p1Summary.percentage).toBe(67);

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

    // Simulate completing P1-M5
    const m5 = getAllMilestones(modifiedData).find((m) => m.id === "P1-M5");
    expect(m5).toBeDefined();
    if (m5) {
      m5.status = "completed";
    }

    const updatedSummary = calculateOverallProgress(modifiedData);
    expect(updatedSummary.completedMilestones).toBe(6);
    // 6 / 32 * 100 = 18.75 -> 19%
    expect(updatedSummary.percentage).toBe(19);

    const updatedP1 = modifiedData.phases.find((p) => p.id === "phase-1")!;
    const updatedP1Summary = calculatePhaseProgress(updatedP1);
    // 5 / 6 * 100 = 83.333 -> 83%
    expect(updatedP1Summary.percentage).toBe(83);
  });
});
