
import prisma from "./lib/prisma";

async function testDatabaseConnection() {
  try {
    await prisma.$connect();

    const result = await prisma.$queryRaw`SELECT 1`;

    console.log("Supabase PostgreSQL connected successfully!");
    console.log("Test query result:", result);
  } catch (error) {
    console.error("Database connection failed.");

    if (error instanceof Error) {
      console.error(error.message);
    }

    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

testDatabaseConnection();
