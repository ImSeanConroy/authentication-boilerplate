import { createContext, useCallback, useContext, useState } from "react";
import type { ReactNode } from "react";
import { type Task } from "@/lib/api/tasks"
import type { AdminUser } from "@/lib/auth/admin"

export type SettingsTab = "account" | "security" | "social" | "sessions" | "billing" | "appearance" | "notifications"

/** Admin modals that act on a user picked from the users table. */
export type AdminUserModalType =
  | "editUser"
  | "resetUserPassword"
  | "userSessions"
  | "banUser"
  | "unbanUser"
  | "impersonateUser"
  | "deleteUser";

export type ModalType =
  | "createTask"
  | "editTask"
  | "deleteTask"
  | "settings"
  | "onboarding"
  | "createUser"
  | AdminUserModalType;

interface ModalDataType {
  taskId?: Task["id"];
  settingPage?: SettingsTab;
  user?: AdminUser;
}

/**
 * Modal Context Type
 * */
interface ModalContextType {
  type: ModalType | null;
  isOpen: boolean;
  data: ModalDataType | null;
  onOpen: (type: ModalType, data?: ModalDataType) => void;
  onClose: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const [type, setType] = useState<ModalType | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [data, setData] = useState<ModalDataType>({});

  const onOpen = useCallback((type: ModalType, data: ModalDataType = {}) => {
    setIsOpen(true);
    setType(type);
    setData(data)
  }, []);

  const onClose = useCallback(() => {
    setIsOpen(false);
    setType(null);
    setData({})
  }, []);

  return (
    <ModalContext.Provider value={{ type, isOpen, data, onOpen, onClose }}>
      {children}
    </ModalContext.Provider>
  );
};

export const useModal = () => {
  const context = useContext(ModalContext);

  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  }

  return context;
};
