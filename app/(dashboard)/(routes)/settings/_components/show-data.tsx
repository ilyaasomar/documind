import { Header } from "@/components/header";
import React from "react";
import WorkspaceSetting from "./workspace-setting";
import TeamMembers from "./team-members";

type WorkspaceProps = {
  id: string;
  name: string;
  slug: string;
  uploaded_bytes: number;
  questions_used: number;
  plan: string;
  upload_bytes_limit: number;
  questions_limit: number;
}[];

export type MemberProps = {
  id: string;
  userId: string;
  name: string;
  initials: string;
  email: string;
  role: string;
  createdAt: Date;
}[];
const ShowSettingsData = ({
  workspace,
  members,
}: {
  workspace: WorkspaceProps;
  members: MemberProps;
}) => {
  return (
    <div className="flex-1 sm:p-2 overflow-auto">
      <Header title="Settings" description="Workspace, plan and team access" />
      <div className="mt-4 sm:px-2 flex flex-col gap-4">
        {/* workspace component */}
        <div>
          <WorkspaceSetting workspace={workspace} />
        </div>
        {/* Team members component */}
        <div className="mb-3">
          <TeamMembers members={members} />
        </div>
      </div>
    </div>
  );
};

export default ShowSettingsData;
