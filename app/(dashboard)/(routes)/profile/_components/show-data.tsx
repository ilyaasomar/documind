import { Header } from "@/components/header";
import ProfilePhoto from "./profile-photo";
import ProfileInfo from "./profile-info";
import ChangePassword from "./change-password";

type UserProfileDataProps = {
  user_data: {
    name: string;
    email: string;
    image: string | null;
    password: string | null;
    email_verified: boolean;
  }[];
};
const UserProfileData = ({ user_data }: UserProfileDataProps) => {
  console.log("user_data", user_data);

  const user = user_data[0];

  return (
    <div className="flex-1 sm:p-2 overflow-auto">
      <div className="mx-auto w-full max-w-180">
        <Header
          title="User Profile"
          description="Manage your profile information and account settings."
        />

        <div className="mt-4 flex flex-col gap-3.5">
          <ProfilePhoto
            name={user.name}
            email={user.email}
            image={user.image}
          />
          <ProfileInfo name={user.name} email={user.email} />
          <ChangePassword hasPassword={!!user.password} />
        </div>
      </div>
    </div>
  );
};

export default UserProfileData;
