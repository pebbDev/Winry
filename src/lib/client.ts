import "server-only";
import { PrismaClient } from "../generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";

if (!process.env.DATABASE_URL?.trim())
  throw new Error("DATABASE_URL is required.");
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
export const prisma = new PrismaClient({ adapter });
