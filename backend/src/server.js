dotenv.config({
    path: './.env'
});

import dotenv from 'dotenv';
import { BuildServer } from './app.js';

const server = BuildServer();

try {
    const address = await server.listen({ port: 3000 });
    server.log.info(`Server listening at ${address}`);
} catch (err) {
    server.log.error(err, 'Error starting the server');
    process.exit(1);
}

