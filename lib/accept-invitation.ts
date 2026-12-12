"use server";
import { db } from "@/db";
import { invitation, member, user } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "./auth";
import { headers } from "next/headers";

export async function acceptInvitation({
  token,
  name,
  password,
}: {
  token: string;
  name: string;
  password: string;
}) {
  //   first check if the invitation is correct
  const [invite] = await db
    .select()
    .from(invitation)
    .where(eq(invitation.token, token));
  if (!invite) return { error: "This invitation link is not valid." };
  if (invite.status !== "pending")
    return { error: "This invitation was already used." };
  if (invite.expiresAt < new Date())
    return { error: "This invitation has expired." };

  if (name.trim().length < 5 || password.length < 8) {
    return { error: "Please check your name and password." };
  }

  // signUpEmail returns a fake success for duplicates, so i must check it here
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, invite.email));

  if (existing) return { error: "This email already has a Documind account." };

  // email comes from the invitation, never from the form for security purpose
  try {
    const result = await auth.api.signUpEmail({
      body: { name, email: invite.email, password },
    });
    const newUserId = result.user.id;

    await db
      .update(user)
      .set({ emailVerified: true })
      .where(eq(user.id, newUserId));

    await db.insert(member).values({
      organizationId: invite.organizationId,
      userId: newUserId,
      role: invite.role,
    });

    await db
      .update(invitation)
      .set({ status: "accepted" })
      .where(eq(invitation.id, invite.id));

    // last — requireEmailVerification is on, so this only works
    // after emailVerified was set above
    await auth.api.signInEmail({
      body: { email: invite.email, password },
      headers: await headers(),
    });

    return { error: null };
  } catch (error) {
    return { error: "Could not complete your invitation. Please try again." };
  }
}
