
import type { Request, Response } from "express";
import { ZodError } from "zod";

import { registerSchema } from "../validations/auth.validation.js";
import { registerUser,loginUser,getCurrentUser } from "../services/auth.service.js";
import { loginSchema } from "../validations/auth.validation.js";



export const register = async (req: Request, res: Response) => {
  try {
    // Validate incoming request data
    const validatedData = registerSchema.parse(req.body);

    // Call service to register organization owner
    const result = await registerUser(validatedData);

    return res.status(201).json({
      success: true,
      message: "Organization registered successfully",
      data: result,
    });
} catch (error) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.issues,
    });
  }

  if (error instanceof Error && error.message === "Email is already registered") {
    return res.status(409).json({
      success: false,
      message: error.message,
    });
  }

  console.error("Registration error:", error);

  return res.status(500).json({
    success: false,
    message: "Something went wrong",
  });
}
};



export const login = async (req: Request, res: Response) => {
  try {

    // validate incoming request data
    const validatedData = loginSchema.parse(req.body);


    //  call login service
    const result = await loginUser(validatedData);

    const { accessToken, ...loginData } = result;

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 45 * 60 * 1000,
      path: "/",
    });

  //  send   successful response
    return res.status(200).json({
      success: true,    
      message: "Login successful",
      data: loginData,
    });

  } catch (error) {
    //  handle validation errors
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }

    // handle invalid credentials
    if (
      error instanceof Error &&
      error.message === "Invalid email or password"
    ) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    //  handle other errors
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};



export const logout = async (req: Request, res: Response) => {
  try {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};


export const getMe = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await getCurrentUser(req.user.userId);

    return res.status(200).json({
      success: true,
      message: "User session verified",
      data: result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "User not found or inactive"
    ) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Get current user error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};