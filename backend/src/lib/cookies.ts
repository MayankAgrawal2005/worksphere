import type { CookieOptions, Response } from "express";

export const ACCESS_TOKEN_TTL = "15m";
export const ACCESS_TOKEN_MAX_AGE_MS = 15 * 60 * 1000;
export const REFRESH_TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export const getAuthCookieBaseOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

export const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken?: string
) => {
  const base = getAuthCookieBaseOptions();

  res.cookie("accessToken", accessToken, {
    ...base,
    maxAge: ACCESS_TOKEN_MAX_AGE_MS,
  });

  if (refreshToken) {
    res.cookie("refreshToken", refreshToken, {
      ...base,
      maxAge: REFRESH_TOKEN_MAX_AGE_MS,
    });
  }
};

export const clearAuthCookies = (res: Response) => {
  const base = getAuthCookieBaseOptions();

  res.clearCookie("accessToken", base);
  res.clearCookie("refreshToken", base);
};
