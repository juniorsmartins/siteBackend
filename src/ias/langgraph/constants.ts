export const AGENT_ROUTES = ["db", "web", "direct", "about"] as const;
export type AgentRoute = (typeof AGENT_ROUTES)[number];

export const MEMORY_KEYS = ["name", "age", "profession", "favoriteSection", "favoriteTopics", "hobbies"] as const;
export type MemoryKey = (typeof MEMORY_KEYS)[number];
