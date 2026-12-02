
import bcrypt from "bcryptjs";
import type { infer as ZodInfer } from "zod";

import prisma from "../lib/prisma.js";
import { registerSchema } from "../validations/auth.validation.js";
import { loginSchema } from "../validations/auth.validation.js";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

type RegisterInput = ZodInfer<typeof registerSchema>;

export const registerUser = async (data: RegisterInput) => {
    // checking email exists or not 
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });


  if (existingUser) {
    throw new Error("Email is already registered");
  }

  // 2. Hash the password
  const passwordHash = await bcrypt.hash(data.password, 12);

  // 3. Create user, organization and membership together
  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
      },
    });

    const organization = await tx.organization.create({
      data: {
        name: data.organizationName,
      },
    });

    const membership = await tx.organizationMembership.create({
      data: {
        userId: user.id,
        organizationId: organization.id,
        role: "ORG_OWNER",
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      organization: {
        id: organization.id,
        name: organization.name,
      },
      membership: {
        id: membership.id,
        role: membership.role,
      },
    };
  });

  return result;
};



 /// login service 

 type LoginInput = ZodInfer<typeof loginSchema>;

export const loginUser = async (data: LoginInput) => {
 
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  
  if (!user) {
    throw new Error("Invalid email or password");
  }

  
  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }


  //  user account status
if (user.status !== "ACTIVE") {
  throw new Error("Your account is not active");
}


   //users active organization memberships
const memberships = await prisma.organizationMembership.findMany({
  where: {
    userId: user.id,
    status: "ACTIVE",
  },
  include: {
    organization: {
      select: {
        id: true,
        name: true,
      },
    },
  },
});
// create access token
const accessToken = jwt.sign(
  {
    userId: user.id,
    email: user.email,
  },
  env.JWT_SECRET,
  {
    expiresIn: "45m",
  }
);
return {
  accessToken,
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
    platformRole: user.platformRole,
  },
  memberships: memberships.map((membership) => ({
    organizationId: membership.organization.id,
    organizationName: membership.organization.name,
    role: membership.role,
  })),
};


};
 
export const getCurrentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      platformRole: true,
      status: true,
      memberships: {
        where: {
          status: "ACTIVE",
        },
        include: {
          organization: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!user || user.status !== "ACTIVE") {
    throw new Error("User not found or inactive");
  }

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      platformRole: user.platformRole,
    },
    memberships: user.memberships.map((membership) => ({
      organizationId: membership.organization.id,
      organizationName: membership.organization.name,
      role: membership.role,
    })),
  };
};




