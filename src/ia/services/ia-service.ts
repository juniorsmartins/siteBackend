import { SITE_CONFIG } from '../constants/general-constants.ts';

export interface IIaService {
    chat(message: string): Promise<OpenRouterResponse>;
}

const OPEN_ROUTER_CONFIG = Object.freeze({
    API_KEY: process.env.OPENROUTER_API_KEY,
    SITE_URL: SITE_CONFIG.EMAIL_ADDRESS,
    SITE_NAME: SITE_CONFIG.NAME
});

export class IaService implements IIaService {

    public async chat(question: string): Promise<OpenRouterResponse> {

        const answer = await this.fetchOpenRouter(question);
        return answer;
    }

    private async fetchOpenRouter(question: string): Promise<OpenRouterResponse> {

        const controller = new AbortController();
        const timeoutMs = 80_000; // exemplo: 80s
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        const response = await fetch('https://openrouter.ai/api/v1/responses', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${OPEN_ROUTER_CONFIG.API_KEY}`,
                'HTTP-Referer': `${OPEN_ROUTER_CONFIG.SITE_URL}`, // Optional. Site URL for rankings on openrouter.ai.
                'X-OpenRouter-Title': `${OPEN_ROUTER_CONFIG.SITE_NAME}`, // Optional. Site title for rankings on openrouter.ai.
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'nvidia/nemotron-3.5-lightning:free',
                input: question,
            }),
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        const data = await response.json();
        console.log(JSON.stringify(data, null, 2));

        return data;
    }
}

export interface OutputContentItem {
  type: "output_text" | string;
  text: string;
  annotations: unknown[];
  logprobs: unknown[];
}

export interface OutputMessageItem {
  id: string;
  type: "message" | string;
  role: "assistant" | "user" | "system" | string;
  status: "completed" | "in_progress" | "failed" | string;
  content: OutputContentItem[];
  phase?: string;
}

export interface OpenRouterResponse {
  id: string;
  object: "response" | string;
  created_at: number;
  model: string;
  status: "completed" | "in_progress" | "failed" | string;
  completed_at: number | null;
  output: OutputMessageItem[];
  error: unknown | null;
  incomplete_details: unknown | null;
  access_programs: unknown | null;
  tools: unknown[];
  tool_choice: string;
  parallel_tool_calls: boolean;
  max_output_tokens: number | null;
  temperature: number;
  top_p: number;
  presence_penalty: number;
  frequency_penalty: number;
  top_logprobs: number;
  max_tool_calls: number | null;
  metadata: Record<string, unknown>;
  background: boolean;
  previous_response_id: string | null;
}