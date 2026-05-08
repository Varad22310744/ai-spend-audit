// All prices in USD per user per month
// Sources: verified from official pricing pages — see PRICING_DATA.md

export const PRICING = {
  cursor: {
    hobby: { price: 0, name: "Hobby" },
    pro: { price: 20, name: "Pro" },
    business: { price: 40, name: "Business" },
    enterprise: { price: 100, name: "Enterprise" }, // estimated, contact sales
  },
  "github-copilot": {
    individual: { price: 10, name: "Individual" },
    business: { price: 19, name: "Business" },
    enterprise: { price: 39, name: "Enterprise" },
  },
  claude: {
    free: { price: 0, name: "Free" },
    pro: { price: 20, name: "Pro" },
    max: { price: 100, name: "Max" },
    team: { price: 30, name: "Team" },
    enterprise: { price: 60, name: "Enterprise" }, // estimated
  },
  chatgpt: {
    free: { price: 0, name: "Free" },
    plus: { price: 20, name: "Plus" },
    team: { price: 30, name: "Team" },
    enterprise: { price: 60, name: "Enterprise" }, // contact sales
  },
  "anthropic-api": {
    "api-direct": { price: 0, name: "API Direct (pay per use)" },
  },
  "openai-api": {
    "api-direct": { price: 0, name: "API Direct (pay per use)" },
  },
  gemini: {
    free: { price: 0, name: "Free" },
    pro: { price: 20, name: "Pro" },
    ultra: { price: 30, name: "Ultra" },
  },
  windsurf: {
    free: { price: 0, name: "Free" },
    pro: { price: 15, name: "Pro" },
    team: { price: 35, name: "Team" },
  },
} as const;

export const TOOL_PRICING: Record<string, number> = {
  slack: 8,
  zoom: 15,
  zapier: 20,
  aws: 100,
  gcp: 120,
  openai: 0.02,
  anthropic: 0.02,
  "google-ads": 0,
};