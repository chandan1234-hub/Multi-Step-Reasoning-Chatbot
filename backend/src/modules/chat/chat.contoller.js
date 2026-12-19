import { chatSchemaValidation } from "./chat.schema.js";
import {
    registerChatRequest,
    handleExistingChatRequest,
    processChatMessage,
    completeChatRequest,
    failChatRequest,
} from "./chat.service.js";


export async function chatController(request, reply) {
    // validation of the request body using zod schema and parse method which returns an error if the validation fails, otherwise returns the validated data
    const validation = chatSchemaValidation.safeParse(request.body);

    if (!validation.success) {
        return {
            success: false,
            error: {
                message: "validation failed",
                issues: validation.error.issues
            }
        };
    }
    // extract the message from the validated data
    const { message, conversationId, idempotencyKey } = validation.data;
    let registration;
    try {

        registration = await registerChatRequest({
            idempotencyKey,
            message,
            conversationId
        });
    } catch (error) {
        if (error.statusCode === 409) {
            return reply.status(409).send({
                success: false,
                error: {
                    message: error.message
                }
            })
        }
        throw error;
    }
    if (!registration.isNew) {
        const result = await handleExistingChatRequest(registration.request);
        if (!request.shouldProcess) {
            return reply.status(result.statusCode).send(result.data)
            // The controller will now continue into your existing processing block when shouldProcess is true.
        }
    }
    // generate the ai response
    try {
        const answer = await processChatMessage({
            message,
            conversationId
        }
        )
        const result = await completeChatRequest({
            requestId: registration.request.id,
            requestedConversationId: conversationId,
            userMessage: message,
            assistantMessage: answer.message
        })
        return reply.status(200).send({
            success: true,
            conversationId: result.conversationId,
            message: result.response
        })
    } catch (error) {
        request.log.error(error)
        try {
            await failChatRequest(registration.request.id)
        } catch (failureerror) {
            request.log.error(failureerror)
        }

        throw error;
    }
}

