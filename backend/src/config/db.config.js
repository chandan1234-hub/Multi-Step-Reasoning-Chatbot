import prisma from "../lib/prisma.js";

const connectDB = async () => {
    try {
        await prisma.$connect();
        console.log("PostgreSQL connected");
        const result = await prisma.$queryRaw`SELECT 1`;
        // $queryRaw is used to execute raw SQL queries. In this case, it executes a simple query to test the connection to the PostgreSQL database. If the query is successful, it will log a success message along with the result of the query. If there is an error during the connection or query execution, it will log the error and throw it for further handling.
        console.log("PostgreSQL query successful");
        console.log("PostgreSQL connection test result:", result);
    } catch (error) {
        console.error("Error connecting to PostgreSQL:", error);
        throw error;
    }
};

const disconnectDB = async () => {
    await prisma.$disconnect();
};

export { connectDB, disconnectDB };