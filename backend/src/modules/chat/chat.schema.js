import mongoose from 'mongoose';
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
        .max(500, { message: "Message must be at most 500 characters long" })
})

// mongoose schema for the chat model
// const chatSchema = new mongoose.Schema({
//     id: {
//         type: String,
//         required: true,
//         trim: true,
//         unique: true
//     },
//     message: {
//         type: String,
//         required: true,
//         trim: true,
//         maxlength: 500,
//         minlength: 2
//     },
// },
//     {
//         timestamps: true
//     }
// )

// export const Chat = mongoose.model('Chat', chatSchema);
export { chatSchemaValidation };