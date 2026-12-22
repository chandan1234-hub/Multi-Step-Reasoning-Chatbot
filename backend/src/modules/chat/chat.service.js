import { directAnswerService } from "../../ai/agents/directAnswer.service.js";

// call the direct answer service to generate a direct answer for the provided message and return the answer
export async function processChatMessage({
    message,
    conversationId
}) {
    const history = await getConversationHistory({
        conversationId,
        limit: 10
    })
    const answer = await directAnswerService({
        message,
        history
    })
    return {
        message: answer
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
        await prisma.Message.create({
            data: {
                conversationId: conversation.id,
                content: userMessage,
                role: 'USER'
            }
        })
        await prisma.Message.create({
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
import { randomUUID } from "node:crypto"
// import { chatSchemaValidation } from "../chat/chat.schema.js";
export async function registerChatRequest({
    message,
    conversationId,
    idempotencyKey
}) {
    const processingToken = randomUUID();
    const leaseExpiresAt = new Date(
        Date.now() + 2 * 60 * 1000
    )
    try {
        const request = await prisma.ChatRequest.create({
            data: {
                message,
                requestedConversationId: conversationId ?? null,
                idempotencyKey,
                status: 'PROCESSING',
                processingToken,
                processingVersion,
                leaseExpiresAt
            },
        });
        return {
            isNew: true,
            request,
        }
    } catch (error) {
        //    postgres unique constraint violation error code is 'P2002'
        if (error.code !== 'P2002') {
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
    }
    // prevent reuse of a key for a different request
    const isDifferentRequest = existingRequest.message !== message || existingRequest.requestedConversationId !== (conversationId ?? null);

    if (isDifferentRequest) {
        const conflic = new Error(`Idempotency key ${idempotencyKey} has already been used for a different request`);
        conflic.statusCode = 409;
        throw conflic;
    }
    return {
        isNew: false,
        request: existingRequest,
    }
}

export async function handleExistingChatRequest(request) {

    // Implementation for handling existing chat requests

    if (request.status === 'COMPLETED') {
        return {
            statusCode: 200,
            data: {
                success: true,
                conversationId: request.conversationId,
                message: request.response
            }
        }
    }
    if (request.status === 'PROCESSING') {
        return {
            // HTTP status code 202 (Accepted) means a server has received and understood a request, and has accepted it for processing, though the work is not finished yet.
            statusCode: 202,
            data: {
                success: true,
                message: "Request is still being processed. ",
                status: request.status
            }
        }
    }
    if (request.status === 'FAILED') {
        const claimed = await claimFailedChatRequest(request.id);


        if (claimed) {
            return {
                shouldProcess: true,
                request
            }
        }
        const latestrequest = await prisma.ChatRequest.findUnique({
            where: {
                id: request.id,
            }
        })
        if (!latestrequest) {
            throw new Error("there is no request found")
        }

        // IF THE request still fails
        if (latestrequest.status === "FAILED") {
            throw new Error("unable to claim failed chat request")
        }
        return await handleExistingChatRequest(latestrequest)
        //Understand what's happening
        /*
When the request is FAILED:
1. We attempt the conditional update.
2. If claimed is true, we tell the controller to process the request.
3. If claimed is false, another request may have changed its status.
4. We fetch the latest database state and handle that state instead.
*/
    }
    throw new Error(`Unknown request status: ${request.status}`);
}

export async function completeChatRequest({
    requestId,
    requestedConversationId,
    userMessage,
    assistantMessage
}) {
    return prisma.$transaction(async (prisma) => {
        let conversation;

        // if the conversation exist it will check using the converstaion id 
        if (requestedConversationId !== undefined && requestedConversationId !== null) {
            conversation = await prisma.conversation.findUnique({
                where: {
                    id: requestedConversationId,
                },
                select: {
                    id: true,
                },
            });
            if (!conversation) {
                const error = new Error("conversation Not found")
                error.statusCode = 404;
                throw error;
            }
        } else {
            // if the conversation id not created it creates a new conversation with the conversation id
            conversation = await prisma.conversation.create({
                data: {},
                select: {
                    id: true,
                }
            });
        }

        await prisma.Message.createMany({
            data: [
                {
                    conversationId: conversation.id,
                    content: userMessage,
                    role: "USER",
                },
                {
                    conversationId: conversation.id,
                    content: assistantMessage,
                    role: "ASSISTANT"
                }
            ]
        })
        const updateRequest = await prisma.ChatRequest.updateMany({
            where: {
                id: requestId,
                status: "PROCESSING"
            },
            data: {
                conversationId: conversation.id,
                response: assistantMessage,
                status: "COMPLETED"
            }
        })

        if (updateRequest.count !== 1) {
            throw new Error("Unable to complete chat request")

        }
        return {
            conversationId: conversation.id,
            response: assistantMessage,
        }
    })
}

export async function failChatRequest(requestId) {
    return prisma.ChatRequest.updateMany({
        where: {
            id: requestId,
            status: "PROCESSING"
        },
        data: {
            status: "FAILED"
        },
    });
}

export async function getConversationHistory({
    conversationId,
    limit = 10
}) {
    if (conversationId === undefined || conversationId === null) {
        return [];
    }
    const conversation = await prisma.conversation.findUnique({
        where: {
            id: conversationId
        },
        select: {
            messages: {
                // We limit the number of retrieved messages.
                take: limit,
                orderBy: [
                    // We want the latest messages, not the oldest ones.
                    { createdAt: "desc" },
                    { id: "desc" }
                ],
                select: {
                    role: true,
                    content: true
                }
            }
        }
    })
    if (!conversation) {
        const error = new Error("Conversation not found")
        error.statusCode = 404
        throw error
    }
    // reverse is use for : to arrange the message in chronological order 
    return conversation.messages.reverse()
}

export async function claimFailedChatRequest(requestId) {
    const result = await prisma.ChatRequest.updateMany({
        where: {
            id: requestId,
            status: "FAILED"
        },
        data: {
            status: "PROCESSING",
        },
    })

    return result.count === 1
}
// What does this function return?
// - true: This request successfully changed FAILED to PROCESSING. It owns the retry claim.
// - false: The request was no longer FAILED, so this request did not claim it.