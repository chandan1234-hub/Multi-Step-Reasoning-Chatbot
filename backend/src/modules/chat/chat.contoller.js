import { chatSchemaValidation } from "./chat.schema.js";
import  processChatMessage  from "./chat.service.js";


export async function chatController(request, reply) {
    // validation of the request body using zod schema and parse method which returns an error if the validation fails, otherwise returns the validated data
    const validation = chatSchemaValidation.parse(request.body);

    if (!validation.success) {
        return {
            success: false,
            error: {
                message: validation.error.errors.map((err) => err.message).join(", ")
            }
        };
    }
    const { message } = validation.data;

    const answer = await processChatMessage(message);

    return reply.status(200).send({
        success: true,
        message: answer.message
    }
    )
}
