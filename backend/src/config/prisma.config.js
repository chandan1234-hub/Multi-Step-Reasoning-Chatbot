import "dotenv/config";

import {PrismaClient} from "../../generated/client/client.d.ts";
import {PrismaPg} from "@prisma/adapter-pg";

const connectionString = process.env.DATEBASE_URL;

if(!connectionString) {
    throw new Error("DATABASE_URL is not defined in the environment variables.");
}

const adaper = new PrismaPg({
    connectionString,
});

export const prisma = new PrismaClient({\
    adapter,
})