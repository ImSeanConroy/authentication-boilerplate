import CreateTaskModal from "@/components/modals/create-task-modal";
import EditTaskModal from "@/components/modals/edit-task-modal";
import SettingsModal from "@/components/modals/settings-modal";
import DeleteTaskModal from "./delete-task-modal";
import OnboardingModal from "./onbaording-modal";

const Modals = () => {
  return (
    <>
      <CreateTaskModal />
      <EditTaskModal />
      <DeleteTaskModal />
      <SettingsModal />
      <OnboardingModal />
    </>
  );
};

export default Modals;