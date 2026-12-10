import CreateTaskModal from "@/components/modals/task/create-task-modal";
import EditTaskModal from "@/components/modals/task/edit-task-modal";
import SettingsModal from "@/components/modals/settings-modal";
import DeleteTaskModal from "./task/delete-task-modal";
import OnboardingModal from "./onboarding-modal";
import CreateUserModal from "./admin/create-user-modal";
import EditUserModal from "./admin/edit-user-modal";
import SendPasswordResetModal from "./admin/send-password-reset-modal";
import UserSessionsModal from "./admin/user-sessions-modal";
import BanUserModal from "./admin/ban-user-modal";
import UnbanUserModal from "./admin/unban-user-modal";
import ImpersonateUserModal from "./admin/impersonate-user-modal";
import DeleteUserModal from "./admin/delete-user-modal";

const Modals = () => {
  return (
    <>
      <SettingsModal />
      <OnboardingModal />
      
      <CreateTaskModal />
      <EditTaskModal />
      <DeleteTaskModal />

      {/* Admin user management (opened from the admin users table) */}
      <CreateUserModal />
      <EditUserModal />
      <SendPasswordResetModal />
      <UserSessionsModal />
      <BanUserModal />
      <UnbanUserModal />
      <ImpersonateUserModal />
      <DeleteUserModal />
    </>
  );
};

export default Modals;