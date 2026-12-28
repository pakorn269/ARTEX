"use client";

import { createContext } from "react";

export const taskTimeZoneKey = "artex.taskTimeZone";
export const TaskTimeZoneContext = createContext<string | undefined>(undefined);

export function validTaskTimeZone(value: string | null): string {
  if (!value) return "";
  try {
    new Intl.DateTimeFormat(undefined, { timeZone: value });
    return value;
  } catch {
    return "";
  }
}
