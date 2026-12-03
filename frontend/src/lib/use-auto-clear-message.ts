"use client";

import { useEffect } from "react";

export const useAutoClearMessage = (
  value: string,
  clear: () => void,
  delayMs = 2000
) => {
  useEffect(() => {
    if (!value) return;
    const timer = setTimeout(() => {
      clear();
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, clear, delayMs]);
};
