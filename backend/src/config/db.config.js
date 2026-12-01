import prisma from "../lib/prisma.js";

const connectDB = async () => {
    try {
        await prisma.$connect();
        console.log("PostgreSQL connected");
    } catch (error) {
        console.error("Error connecting to PostgreSQL:", error);
        throw error;
    }
};

const disconnectDB = async () => {
    await prisma.$disconnect();
};

export { connectDB, disconnectDB };