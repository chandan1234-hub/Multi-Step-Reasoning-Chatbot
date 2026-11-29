import { directAnswerService } from "../../ai/agents/directAnswer.service.js";

// call the direct answer service to generate a direct answer for the provided message and return the answer
export default async function processChatMessage(message) {
    const answer = await directAnswerService(message);

    return {
        message: answer,
    }
}