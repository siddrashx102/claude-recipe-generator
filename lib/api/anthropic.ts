import Anthropic from "@anthropic-ai/sdk";
import { validateEnvironment } from "../utils/errors";

validateEnvironment(['ANTHROPIC_API_KEY'])

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function generateFromClaude(prompt: string, maxTokens = 800) {
    const res = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: maxTokens,
        messages: [{ role: 'user', content: prompt }]
    })

    return { raw: res }
}