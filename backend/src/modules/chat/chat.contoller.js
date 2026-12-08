import { chatSchemaValidation } from "./chat.schema.js";
import {
    processChatMessage,
    saveConversation
} from "./chat.service.js";


export async function chatController(request, reply) {
    // validation of the request body using zod schema and parse method which returns an error if the validation fails, otherwise returns the validated data
    const validation = chatSchemaValidation.safeParse(request.body);

    if (!validation.success) {
        return {
            success: false,
            error: { 
                message: validation.error.errors
            }
        };
    }
    // extract the message from the validated data
    const { message, conversationId } = validation.data;

    // generate the ai response
    const answer = await processChatMessage(message);

    // save the user and assistant messages to the database
    const converstation = await saveConversation({ 
        conversationId, 
        userMessage: message,
        assistantMessage: answer.message
    });

    // return the response 
    return reply.status(200).send({
        success: true,
        conversationId: conversation.conversationId,
        message: answer.message
    }
    )
}
