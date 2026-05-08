import { describe, it, expect } from "vitest";
import { runAudit } from "../lib/audit-engine";
import { ToolInput } from "../lib/types";

describe("Audit Engine", () => {
  it("flags Cursor Business as overspending for 1 user", () => {
    const tools: ToolInput[] = [
      { tool: "cursor", plan: "business", monthlySpend: 40, seats: 1 },
    ];
    const result = runAudit(tools, 1, "coding");
    expect(result.recommendations[0].status).toBe("overspending");
    expect(result.recommendations[0].monthlySavings).toBeGreaterThan(0);
  });

  it("marks Cursor Pro for 1 user as optimal", () => {
    const tools: ToolInput[] = [
      { tool: "cursor", plan: "pro", monthlySpend: 20, seats: 1 },
    ];
    const result = runAudit(tools, 1, "coding");
    expect(result.recommendations[0].status).toBe("optimal");
    expect(result.recommendations[0].monthlySavings).toBe(0);
  });

  it("flags Claude Team for 2 users as overspending", () => {
    const tools: ToolInput[] = [
      { tool: "claude", plan: "team", monthlySpend: 60, seats: 2 },
    ];
    const result = runAudit(tools, 2, "writing");
    expect(result.recommendations[0].status).toBe("overspending");
  });

  it("calculates total monthly and annual savings correctly", () => {
    const tools: ToolInput[] = [
      { tool: "cursor", plan: "business", monthlySpend: 80, seats: 2 },
      { tool: "claude", plan: "team", monthlySpend: 60, seats: 2 },
    ];
    const result = runAudit(tools, 2, "coding");
    expect(result.totalAnnualSavings).toBe(result.totalMonthlySavings * 12);
  });

  it("flags high API spend as overspending", () => {
    const tools: ToolInput[] = [
      { tool: "openai-api", plan: "api-direct", monthlySpend: 300, seats: 1 },
    ];
    const result = runAudit(tools, 3, "coding");
    expect(result.recommendations[0].status).toBe("overspending");
  });

  it("returns an id and createdAt for every audit", () => {
    const tools: ToolInput[] = [
      { tool: "gemini", plan: "pro", monthlySpend: 20, seats: 1 },
    ];
    const result = runAudit(tools, 1, "research");
    expect(result.id).toBeTruthy();
    expect(result.createdAt).toBeTruthy();
  });
});