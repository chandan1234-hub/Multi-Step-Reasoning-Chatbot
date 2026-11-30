import fastify from "fastify";
import { chatRoutes } from "./modules/chat/chat.routes.js";

export function BuildServer() {

    const app = fastify({
        logger: true
    });


    app.register(chatRoutes, {
        prefix: '/api/chat'
    })

    app.get('/', async (request, reply) => {
        return { hello: 'world' }
    })

    // Health check endpoint for monitoring service status
    app.get('/health', async (_, __) => {
        return { status: 'healthy' }
    })

    app.setErrorHandler((error, request, reply) => {
        request.log.error(error);

        if (reply.statusCode >= 400 && reply.statusCode < 500) {
            return reply.status(reply.statusCode).send({
                success: false,
                error: {
                    message: error.message
                }
            })
        }
        return reply.status(500).send({
            success: false,
            error: {
                message: 'Internal Server Error'
            }
        })

    })
    return app;
}
