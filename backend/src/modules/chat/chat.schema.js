import { z } from 'zod';

// zod validation for the chat schema
const chatSchemaValidation = z.object({
    // id: z
    //     .string()
    //     .trim()
    //     .min(1, { message: "Id is required" }),
    message: z
        .string()
        .trim()
        .min(2, { message: "Message must be at least 2 characters long" })
        .max(500, { message: "Message must be at most 500 characters long" }),

    // Optional when creating a conversation; supplied when continuing one.
    conversationId: z
        .number()
        .int()
        .positive()
        .nullable()
        .optional(),

    idempotencyKey: z
        .string()
        .uuid("Invalid idempotency key")

});

export { chatSchemaValidation };