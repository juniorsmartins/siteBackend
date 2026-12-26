export const AGENT_ROUTES = ["db", "web", "direct", "about"] as const;
export type AgentRoute = (typeof AGENT_ROUTES)[number];
