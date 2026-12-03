import type { Request, Response } from "express";
import { ZodError } from "zod";

import { registerSchema, loginSchema } from "../validations/auth.validation.js";
import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../services/auth.service.js";
import {
  rotateRefreshToken,
  revokeRefreshToken,
} from "../services/token.service.js";
import { setAuthCookies, clearAuthCookies } from "../lib/cookies.js";
import { AppError } from "../lib/app-error.js";

export const register = async (req: Request, res: Response) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    const result = await registerUser(validatedData);

    const { accessToken, refreshToken, ...registerData } = result as typeof result & {
      accessToken?: string;
      refreshToken?: string;
    };

    if (accessToken) {
      setAuthCookies(res, accessToken, refreshToken);
    }

    return res.status(201).json({
      success: true,
      message: "Organization registered successfully",
      data: registerData,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }

    if (
      error instanceof Error &&
      error.message === "Email is already registered"
    ) {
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
    const validatedData = loginSchema.parse(req.body);
    const result = await loginUser(validatedData);

    const { accessToken, refreshToken, ...loginData } = result as typeof result & {
      refreshToken?: string;
    };

    setAuthCookies(res, accessToken, refreshToken);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: loginData,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }

    if (
      error instanceof Error &&
      (error.message === "Invalid email or password" ||
        error.message === "Your account is not active")
    ) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken;

    if (typeof rawRefreshToken !== "string" || !rawRefreshToken.trim()) {
      clearAuthCookies(res);
      return res.status(401).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    const result = await rotateRefreshToken(rawRefreshToken);
    const { accessToken, refreshToken, ...sessionData } = result;

    setAuthCookies(res, accessToken, refreshToken);

    return res.status(200).json({
      success: true,
      message: "Session refreshed",
      data: sessionData,
    });
  } catch (error) {
    clearAuthCookies(res);

    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Refresh token error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken;

    if (typeof rawRefreshToken === "string" && rawRefreshToken.trim()) {
      await revokeRefreshToken(rawRefreshToken).catch((err) => {
        console.error("Refresh token revocation failed:", err);
      });
    }

    clearAuthCookies(res);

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
