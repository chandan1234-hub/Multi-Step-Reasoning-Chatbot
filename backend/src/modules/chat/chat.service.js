import { directAnswerService } from "../../ai/agents/directAnswer.service.js";

// call the direct answer service to generate a direct answer for the provided message and return the answer
export async function processChatMessage(message) {
    const answer = await directAnswerService(message);

    return {
        message: answer,
    }
}

import { prisma } from "../../config/prisma.config.js";

export async function saveConversation({ conversationId, userMessage, assistantMessage }) {
    return prisma.$transaction(async (prisma) => {
        let conversation;

        if (conversationId !== undefined) {
            conversation = await prisma.conversation.findUnique({
                where: { id: conversationId },
                select: { id: true }
            });
            if (!conversation) {
                const error = new Error(`Conversation with id ${conversationId} not found`);
                error.statusCode = 404;
                throw error;
            }
        } else {
            conversation = await prisma.conversation.create({
                data: {},
                select: { id: true }
            });
        }

        // If either insert fails, Prisma rolls back the transaction.
        await prisma.message.create({
            data: {
                conversationId: conversation.id,
                content: userMessage,
                role: 'USER'
            }
        })
        await prisma.message.create({
            data: {
                conversationId: conversation.id,
                content: assistantMessage,
                role: 'ASSISTANT'
            }
        })
        return {
            conversationId: conversation.id,
        }
    })
}

// import { chatSchemaValidation } from "../chat/chat.schema.js";
export async function registerChatRequest({
    message,
    conversationId,
    idempotencyKey
}) {
    try {
        const request = await prisma.ChatRequest.create({
            data: {
                message,
                conversationId,
                idempotencyKey,
                status: 'PROCESSING'
            },
        });
        return {
            isNew: true,
            request,
        }
    } catch (error) {
        //    postgres unique constraint violation error code is 'P2002'
        if (error.code === 'P2002') {
            throw error;
        }
        const existingRequest = await prisma.ChatRequest.findUnique({
            where: {
                idempotencyKey
            },
        });
        if (!existingRequest) {
            throw error;
        }
        // prevent reuse of a key for a different request
        if (
            existingRequest.message !== message || existingRequest.conversationId !== (conversationId ?? null)
        ) {
            const conflict = new Error(
                `Idempotency key ${idempotencyKey} has already been used for a different request`
            );
            conflict.statusCode = 409; // Conflict
            throw conflict;
        }
        return {
            isNew: false,
            request: existingRequest,
        }
    }
}