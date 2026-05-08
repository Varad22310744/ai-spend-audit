import { ToolInput, AuditRecommendation, AuditResult, UseCase } from "./types";
import * as pricingData from "./pricing-data";
import { nanoid } from "nanoid";

type PlanInfo = { price: number; name: string };
type PricingMap = Record<string, Record<string, PlanInfo>>;

const pricingModule = pricingData as unknown as {
  PRICING?: PricingMap;
  TOOL_PRICING?: unknown;
};

const PRICING = pricingModule.PRICING ?? (pricingModule.TOOL_PRICING as PricingMap);

function auditCursor(tool: ToolInput): AuditRecommendation {
  const plans = PRICING.cursor;
  const pricePerSeat = tool.monthlySpend / Math.max(tool.seats, 1);

  if (tool.plan === "business" && tool.seats <= 2) {
    const savings = (plans.business.price - plans.pro.price) * tool.seats;
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Downgrade to Pro",
      recommendedPlan: "pro",
      monthlySavings: savings,
      reason: `With only ${tool.seats} seat(s), Pro plan saves $${savings}/mo with no meaningful capability loss.`,
      status: "overspending",
    };
  }

  if (tool.plan === "pro" && pricePerSeat > plans.pro.price * 1.1) {
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Verify seat count",
      monthlySavings: 0,
      reason: "Your spend per seat seems higher than standard Pro rate. Verify you are not paying for unused seats.",
      status: "overspending",
    };
  }

  return {
    tool: tool.tool,
    currentPlan: tool.plan,
    currentSpend: tool.monthlySpend,
    recommendedAction: "No change needed",
    monthlySavings: 0,
    reason: "You are on the right plan for your team size.",
    status: "optimal",
  };
}

function auditCopilot(tool: ToolInput, useCase: UseCase): AuditRecommendation {
  const plans = PRICING["github-copilot"];

  if (tool.plan === "enterprise" && tool.seats <= 5) {
    const savings = (plans.enterprise.price - plans.business.price) * tool.seats;
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Downgrade to Business",
      recommendedPlan: "business",
      monthlySavings: savings,
      reason: `Enterprise features are overkill for ${tool.seats} seats. Business plan saves $${savings}/mo.`,
      status: "overspending",
    };
  }

  if (useCase !== "coding" && tool.plan !== "individual") {
    const savings = (plans.business.price - plans.individual.price) * tool.seats;
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Downgrade to Individual or switch tool",
      recommendedPlan: "individual",
      monthlySavings: savings,
      reason: `Copilot is optimized for coding. For ${useCase} use cases, a general tool like Claude Pro may be more cost-effective.`,
      status: "overspending",
    };
  }

  return {
    tool: tool.tool,
    currentPlan: tool.plan,
    currentSpend: tool.monthlySpend,
    recommendedAction: "No change needed",
    monthlySavings: 0,
    reason: "Plan matches your team size and use case.",
    status: "optimal",
  };
}

function auditClaude(tool: ToolInput): AuditRecommendation {
  const plans = PRICING.claude;

  if (tool.plan === "team" && tool.seats <= 2) {
    const savings = (plans.team.price - plans.pro.price) * tool.seats;
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Switch to individual Pro plans",
      recommendedPlan: "pro",
      monthlySavings: savings,
      reason: `Team plan requires minimum 5 seats billed. With ${tool.seats} users, individual Pro plans save $${savings}/mo.`,
      status: "overspending",
    };
  }

  if (tool.plan === "max" && tool.seats >= 3) {
    const savings = (plans.max.price - plans.team.price) * tool.seats;
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Switch to Team plan",
      recommendedPlan: "team",
      monthlySavings: savings,
      reason: `For ${tool.seats} users, Team plan provides collaboration features at $${plans.team.price}/seat vs Max at $${plans.max.price}/seat.`,
      status: "overspending",
    };
  }

  return {
    tool: tool.tool,
    currentPlan: tool.plan,
    currentSpend: tool.monthlySpend,
    recommendedAction: "No change needed",
    monthlySavings: 0,
    reason: "Your Claude plan is well-matched to your usage.",
    status: "optimal",
  };
}

function auditChatGPT(tool: ToolInput): AuditRecommendation {
  const plans = PRICING.chatgpt;

  if (tool.plan === "team" && tool.seats <= 2) {
    const savings = (plans.team.price - plans.plus.price) * tool.seats;
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Switch to individual Plus plans",
      recommendedPlan: "plus",
      monthlySavings: savings,
      reason: `Team plan overhead not justified for ${tool.seats} users. Individual Plus saves $${savings}/mo total.`,
      status: "overspending",
    };
  }

  return {
    tool: tool.tool,
    currentPlan: tool.plan,
    currentSpend: tool.monthlySpend,
    recommendedAction: "No change needed",
    monthlySavings: 0,
    reason: "Plan is appropriate for your team size.",
    status: "optimal",
  };
}

function auditAPITool(tool: ToolInput): AuditRecommendation {
  if (tool.monthlySpend > 200) {
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Review API usage and set spend limits",
      monthlySavings: Math.round(tool.monthlySpend * 0.2),
      reason: `$${tool.monthlySpend}/mo on API is high. Set token limits, cache repeated prompts, and consider a fixed-seat plan if usage is consistent.`,
      status: "overspending",
    };
  }

  if (tool.monthlySpend > 50 && tool.seats >= 5) {
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Consider a Team plan instead",
      monthlySavings: Math.round(tool.monthlySpend * 0.15),
      reason: "At this usage level with your team size, a fixed Team plan may be more predictable and cheaper than API billing.",
      status: "overspending",
    };
  }

  return {
    tool: tool.tool,
    currentPlan: tool.plan,
    currentSpend: tool.monthlySpend,
    recommendedAction: "No change needed",
    monthlySavings: 0,
    reason: "API usage is within a reasonable range for your team.",
    status: "optimal",
  };
}

function auditGemini(tool: ToolInput, useCase: UseCase): AuditRecommendation {
  const plans = PRICING.gemini;

  if (tool.plan === "ultra" && useCase === "coding") {
    const savings = (plans.ultra.price - plans.pro.price) * tool.seats;
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Downgrade to Pro or switch to Cursor",
      recommendedPlan: "pro",
      monthlySavings: savings,
      reason: `For coding tasks, Cursor or GitHub Copilot are purpose-built and cheaper. Gemini Ultra for coding is overkill at $${plans.ultra.price}/seat.`,
      status: "switch-tool",
    };
  }

  return {
    tool: tool.tool,
    currentPlan: tool.plan,
    currentSpend: tool.monthlySpend,
    recommendedAction: "No change needed",
    monthlySavings: 0,
    reason: "Gemini plan looks appropriate for your use case.",
    status: "optimal",
  };
}

function auditWindsurf(tool: ToolInput): AuditRecommendation {
  const plans = PRICING.windsurf;

  if (tool.plan === "team" && tool.seats <= 2) {
    const savings = (plans.team.price - plans.pro.price) * tool.seats;
    return {
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      recommendedAction: "Downgrade to Pro",
      recommendedPlan: "pro",
      monthlySavings: savings,
      reason: `Team plan not justified for ${tool.seats} seat(s). Pro plan covers individual usage at $${savings}/mo less.`,
      status: "overspending",
    };
  }

  return {
    tool: tool.tool,
    currentPlan: tool.plan,
    currentSpend: tool.monthlySpend,
    recommendedAction: "No change needed",
    monthlySavings: 0,
    reason: "Windsurf plan matches your team size.",
    status: "optimal",
  };
}

export function runAudit(
  tools: ToolInput[],
  teamSize: number,
  useCase: UseCase
): AuditResult {
  const recommendations: AuditRecommendation[] = tools.map((tool) => {
    switch (tool.tool) {
      case "cursor": return auditCursor(tool);
      case "github-copilot": return auditCopilot(tool, useCase);
      case "claude": return auditClaude(tool);
      case "chatgpt": return auditChatGPT(tool);
      case "anthropic-api":
      case "openai-api": return auditAPITool(tool);
      case "gemini": return auditGemini(tool, useCase);
      case "windsurf": return auditWindsurf(tool);
      default: return {
        tool: tool.tool,
        currentPlan: tool.plan,
        currentSpend: tool.monthlySpend,
        recommendedAction: "No change needed",
        monthlySavings: 0,
        reason: "No audit rules available for this tool yet.",
        status: "optimal" as const,
      };
    }
  });

  const totalMonthlySavings = recommendations.reduce(
    (sum, r) => sum + r.monthlySavings, 0
  );

  return {
    id: nanoid(10),
    tools,
    teamSize,
    useCase,
    recommendations,
    totalMonthlySavings,
    totalAnnualSavings: totalMonthlySavings * 12,
    createdAt: new Date().toISOString(),
  };
}