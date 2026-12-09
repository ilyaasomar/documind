"use server";
import { headers } from "next/headers";
import { auth } from "./auth";

export async function setPassword(newPassword: string) {
  try {
    await auth.api.setPassword({
      body: {
        newPassword,
      },
      headers: await headers(),
    });
    return { error: null };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not set a password",
    };
  }
}
