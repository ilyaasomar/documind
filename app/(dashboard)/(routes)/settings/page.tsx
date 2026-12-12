import ShowSettingsData from "./_components/show-data";
import { db } from "@/db";
import { invitation, member, organization, plans, user } from "@/db/schema";
import { getMembership } from "@/lib/actions/get-membership";
import { getUser } from "@/lib/actions/get-user";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
const Settings = async () => {
  const membership = await getMembership();
  if (!membership) redirect("/signin");

  const orgId = membership.member.organizationId;

  const workspace = await db
    .select({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      uploaded_bytes: organization.uploadedBytes,
      questions_used: organization.questionsUsed,
      plan: plans.name,
      upload_bytes_limit: plans.uploadBytesLimit,
      questions_limit: plans.questionsLimit,
    })
    .from(organization)
    .innerJoin(plans, eq(organization.planId, plans.id))
    .where(eq(organization.id, orgId));

  // real members
  const memberRows = await db
    .select({
      id: member.id,
      userId: member.userId,
      name: user.name,
      email: user.email,
      role: member.role,
      createdAt: member.createdAt,
    })
    .from(member)
    .innerJoin(user, eq(member.userId, user.id))
    .where(eq(member.organizationId, orgId));

  // const inviteRows = await db
  //   .select({
  //     id: invitation.id,
  //     email: invitation.email,
  //     role: invitation.role,
  //     expiresAt: invitation.expiresAt,
  //     createdAt: invitation.createdAt,
  //   })
  //   .from(invitation)
  //   .where(
  //     and(
  //       eq(invitation.organizationId, orgId),
  //       eq(invitation.status, "pending"),
  //     ),
  //   );

  // const members = [
  //   ...memberRows.map((m) => ({
  //     id: m.id,
  //     userId: m.userId,
  //     name: m.name,
  //     email: m.email,
  //     role: m.role,
  //     status: "accepted",
  //     createdAt: m.createdAt,
  //   })),
  //   ...inviteRows.map((i) => ({
  //     id: i.id,
  //     userId: null,
  //     name: null,
  //     email: i.email,
  //     role: i.role,
  //     status: i.expiresAt < new Date() ? "expired" : "pending",
  //     createdAt: i.createdAt,
  //   })),
  // ];

  // console.log("invitation", inviteRows);
  // console.log("members", members);

  const formatName = (name: string) => {
    const output = name
      .split(" ")
      .map((word) => word[0])
      .slice(0, 3)
      .join("")
      .toUpperCase();

    return output;
  };

  const formattedMembers = memberRows.map((row) => ({
    id: row.id,
    userId: row.userId,
    name: row.name,
    initials: formatName(row.name),
    email: row.email,
    role: row.role,
    createdAt: row.createdAt,
  }));
  return <ShowSettingsData workspace={workspace} members={formattedMembers} />;
};

export default Settings;
