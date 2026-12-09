import React from "react";
import UserProfileData from "./_components/show-data";
import { db } from "@/db";
import { account, user } from "@/db/schema";
import { getUser } from "@/lib/actions/get-user";
import { and, eq } from "drizzle-orm";

const UserProfile = async () => {
  const getUserData = await getUser();
  const user_data = await db
    .select({
      name: user.name,
      email: user.email,
      image: user.image,
      password: account.password,
      email_verified: user.emailVerified,
    })
    .from(user)
    .leftJoin(
      account,
      and(eq(user.id, account.userId), eq(account.providerId, "credential")),
    )
    .where(eq(user.id, getUserData.id));

  return <UserProfileData user_data={user_data} />;
};

export default UserProfile;
