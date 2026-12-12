import { db } from "@/db";
import InviteMessage from "./_components/invite-message";
import { invitation, organization } from "@/db/schema";
import { eq } from "drizzle-orm";
import AcceptInviteForm from "./_components/accept-invite-form";

const AcceptInvitePage = async ({
  searchParams,
}: {
  searchParams: { token: string };
}) => {
  const { token } = await searchParams;

  if (!token)
    return <InviteMessage text="This invitation link is not valid." />;

  const [row] = await db
    .select({
      email: invitation.email,
      status: invitation.status,
      expiresAt: invitation.expiresAt,
      organization_name: organization.name,
    })
    .from(invitation)
    .innerJoin(organization, eq(invitation.organizationId, organization.id))
    .where(eq(invitation.token, token));

  if (!row) {
    return <InviteMessage text="This invitation link is not valid." />;
  }

  if (row.status !== "pending") {
    return <InviteMessage text="This invitation was already used." />;
  }

  if (row.expiresAt < new Date()) {
    return (
      <InviteMessage text="This invitation has expired. Ask for a new one." />
    );
  }

  // if valid — show the form in order to accept the invitation
  return (
    <AcceptInviteForm
      token={token}
      email={row.email}
      organizationName={row.organization_name}
    />
  );
};

export default AcceptInvitePage;
