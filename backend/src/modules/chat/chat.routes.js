import { chatController } from "./chat.contoller.js";
// define the chat routes for the fastify server
export async function chatRoutes(fastify) {
    // the upcoming HTTP POST request to the /chat endpoint will be handled by the chatController function, which processes the incoming chat message and returns a response
    fastify.post('/chat', chatController);
}