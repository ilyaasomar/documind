"use server";
import { Resend } from "resend";
const resend = new Resend(process.env.RESEND_API_KEY);
import { redirect } from "next/navigation";
import { getMembership } from "./actions/get-membership";
import { getUser } from "./actions/get-user";
import { db } from "@/db";
import { invitation, member, organization, user } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const sendInvitation = async (email: string) => {
  const membership = await getMembership();
  if (!membership) return redirect("/signin");

  // only owners and admins may invite
  if (membership.member.role === "member") {
    return { error: "You don't have permission to invite people." };
  }

  const organizationId = membership.member.organizationId;
  try {
    // get the organization name from the database
    const [org] = await db
      .select({
        name: organization.name,
      })
      .from(organization)
      .where(eq(organization.id, membership.member.organizationId));

    // check if the user is already a member of the organization
    const [alreadyMember] = await db
      .select({
        id: member.id,
        userId: member.userId,
        role: member.role,
        name: user.name,
        email: user.email,
      })
      .from(member)
      .innerJoin(user, eq(member.userId, user.id))
      .where(
        and(
          eq(member.organizationId, membership.member.organizationId),
          eq(user.email, email),
        ),
      );

    if (alreadyMember) {
      return { error: "This person is already in the workspace." };
    }

    // check if the user already exist in the database but not a member of the organization
    const [existingUser] = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
      })
      .from(user)
      .where(eq(user.email, email));

    if (existingUser) {
      return {
        error:
          "This email already has a Documind account. Ask them to use a different email address.",
      };
    }

    // already invited and still waiting
    const [pending] = await db
      .select({ id: invitation.id })
      .from(invitation)
      .where(
        and(
          eq(invitation.organizationId, organizationId),
          eq(invitation.email, email),
          eq(invitation.status, "pending"),
        ),
      );

    if (pending) {
      return { error: "This person was already invited." };
    }

    // save the invitation in the database with a pending status
    const token = crypto.randomUUID(); // Generate a unique token for the invitation
    const expiresAt = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000); // 2 days from now
    await db.insert(invitation).values({
      organizationId,
      email,
      role: "member",
      token,
      inviterId: membership.user.id,
      expiresAt,
    });
    const url = `${process.env.BETTER_AUTH_URL}/accept-invite?token=${token}`;

    // send the invite email to the user
    const from = `${membership.user.name} (${org.name}) <noreply@documind.ilyashaile.com>`;
    const subject = `${membership.user.name} invited you to ${org.name} on Documind`;
    const to = email;
    const html = `<p>Hello,</p>
             <p>${membership.user.name} invited you to join <strong>${org.name}</strong> on Documind.</p>
             <p><a href="${url}">Accept invitation</a></p>
             <p>This link expires in 2 days.</p>`;

    const data = await resend.emails.send({
      from,
      replyTo: membership.user.email,
      to,
      subject,
      html,
    });
    if (data?.error) {
      console.error("Error sending invite email:", data.error);
      return { error: "Failed to send invite email" };
    }

    revalidatePath("/settings");
    return { data };
  } catch (error) {
    return { error: "Failed to send invite email" };
  }
};
