import { run } from "@openai/agents";
import { directAnswerAgent } from "./directAnswer.agent.js";

// execute the direct answer agent with the provided message and return the final output
export async function directAnswerService(message) {
    const result = await run(directAnswerAgent, message);
    return result.finalOutput;
}
