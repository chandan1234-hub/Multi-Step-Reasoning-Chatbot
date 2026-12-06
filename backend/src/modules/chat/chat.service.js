import { directAnswerService } from "../../ai/agents/directAnswer.service.js";

// call the direct answer service to generate a direct answer for the provided message and return the answer
export default async function processChatMessage(message) {
    const answer = await directAnswerService(message);

    return {
        message: answer,
    }
}

import  {prisma } from "../../config/prisma.config.js";

export async function saveUserMessage({ conversationId, message }) {
    return prisma.$transaction(async (prisma) => {
        let conversation;

        if (conversationId !== undefined) {
            conversation = await prisma.conversation.findUnique({
                where: { id: conversationId },
                select: { id: true }
            });
            if (!conversation) {
                const error = new Error(`Conversation with id  not found`);
                error.statusCode = 404;
                throw error;
            }
        } else {
            conversation = await prisma.conversation.create({
                data: {},
                select: { id: true }
            });
        }

        await prisma.message.create({
            data: {
                conversationId: conversation.id,
                content: message,
                role: 'user'
            }
        })
        return {
            conversationId: conversation.id,
        }
    })
}