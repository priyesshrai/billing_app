import {
  HomeIcon,
  LucideIcon,
  SettingsIcon,
  UserCheck,
  UserRoundPlus,
} from "lucide-react";

type SidebarItem = {
  name: string;
  page: string;
  icon: LucideIcon;
};
export const ADMIN_TAB: SidebarItem[] = [
  {
    name: "Dashboard",
    page: "/admin/dashboard",
    icon: HomeIcon,
  },
  {
    name: "Customers",
    page: "/admin/customer",
    icon: UserCheck,
  },
  {
    name: "Add Customer",
    page: "/admin/add_customer",
    icon: UserRoundPlus,
  },
  {
    name: "Setting",
    page: "/admin/setting",
    icon: SettingsIcon,
  },
] as const;
