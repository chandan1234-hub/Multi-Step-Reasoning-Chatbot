dotenv.config({
    path: './.env'
});

import dotenv from 'dotenv';
import { connectDB } from './config/db.config.js';
import { BuildServer } from './app.js';

await connectDB().then(() => {
    const server = BuildServer();
    server.listen({ port: 3000 }, (err, address) => {
        server.log.info(`Server listening at ${process.env.PORT || 3000}`)
    })
}).catch((err) => {
    console.error('Error starting the server:', err);
    process.exit(1);
})

