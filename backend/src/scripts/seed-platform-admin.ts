
import "dotenv/config";
import bcrypt from "bcryptjs";

import prisma from "../lib/prisma.js";

const seedPlatformAdmin = async () => {
  try {
    const name = process.env.PLATFORM_ADMIN_NAME;
    const email = process.env.PLATFORM_ADMIN_EMAIL;
    const password = process.env.PLATFORM_ADMIN_PASSWORD;

    // 1. Check required environment variables
    if (!name || !email || !password) {
      throw new Error(
        "Platform admin environment variables are missing"
      );
    }

    // 2. Check whether this email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error(
        "A user with this email already exists. Seed stopped without changing the existing account."
      );
    }

    // 3. Hash the password
    const passwordHash = await bcrypt.hash(password, 12);

    // 4. Create the platform admin
    const admin = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        platformRole: "PLATFORM_ADMIN",
      },
    });

    console.log("Platform admin created successfully:", admin.email);
  } catch (error) {
    console.error("Platform admin seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

seedPlatformAdmin();
