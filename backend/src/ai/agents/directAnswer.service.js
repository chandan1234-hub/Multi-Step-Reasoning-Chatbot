import { run } from "@openai/agents";
import { directAnswerAgent } from "./directAnswer.agent.js";


// execute the direct answer agent with the provided message and return the final output
export async function directAnswerService({

    message,
    history = []

}) {
    const conversationHistroy = history.map((item) => {
        const role = item.role.toLowerCase();
        return {
            role,
            content: role === "assistant"
                ? [{ type: "output_text", text: item.content }]
                : item.content
        }
    })

    conversationHistroy.push({
        role: "user",
        content: message
    })

    const result = await run(
        directAnswerAgent,
        conversationHistroy
    )
    return result.finalOutput
}
