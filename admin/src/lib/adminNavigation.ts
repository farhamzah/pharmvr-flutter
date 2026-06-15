import {
  Award,
  BarChart3,
  BookOpen,
  Bot,
  ClipboardCheck,
  FileQuestion,
  FileText,
  GraduationCap,
  History,
  LayoutDashboard,
  Library,
  Newspaper,
  ScrollText,
  Settings,
  ShieldCheck,
  SquareStack,
  UserCog,
  Users,
  Video,
  Vibrate,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { AdminRole } from "./api";

export type AdminNavigationItem = {
  label: string;
  path: string;
  icon: LucideIcon;
  allowedRoles: AdminRole[];
  group: "Overview" | "Learning" | "Assessment" | "VR Monitoring" | "Content" | "System";
  disabled?: boolean;
};

const allAdminRoles: AdminRole[] = ["super_admin", "admin", "instructor"];
const operatorRoles: AdminRole[] = ["super_admin", "admin"];

export const adminNavigation: AdminNavigationItem[] = [
  {
    label: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    allowedRoles: allAdminRoles,
    group: "Overview",
  },
  {
    label: "Users",
    path: "/admin/users",
    icon: Users,
    allowedRoles: allAdminRoles,
    group: "Learning",
  },
  {
    label: "Cohorts / Classes",
    path: "/admin/cohorts",
    icon: GraduationCap,
    allowedRoles: allAdminRoles,
    group: "Learning",
  },
  {
    label: "Roles & Permissions",
    path: "/admin/roles",
    icon: ShieldCheck,
    allowedRoles: ["super_admin"],
    group: "System",
    disabled: true,
  },
  {
    label: "Modules",
    path: "/admin/modules",
    icon: BookOpen,
    allowedRoles: allAdminRoles,
    group: "Learning",
  },
  {
    label: "Scenes",
    path: "/admin/scenes",
    icon: Library,
    allowedRoles: allAdminRoles,
    group: "Learning",
  },
  {
    label: "VR Scene Content",
    path: "/admin/vr-scene-contents",
    icon: SquareStack,
    allowedRoles: operatorRoles,
    group: "Content",
  },
  {
    label: "Question Bank",
    path: "/admin/questions",
    icon: FileQuestion,
    allowedRoles: allAdminRoles,
    group: "Assessment",
  },
  {
    label: "Assessments",
    path: "/admin/assessments",
    icon: ClipboardCheck,
    allowedRoles: allAdminRoles,
    group: "Assessment",
  },
  {
    label: "Attempts & Scores",
    path: "/admin/attempts",
    icon: ClipboardCheck,
    allowedRoles: allAdminRoles,
    group: "Assessment",
  },
  {
    label: "VR Sessions",
    path: "/admin/vr-sessions",
    icon: Vibrate,
    allowedRoles: allAdminRoles,
    group: "VR Monitoring",
    disabled: true,
  },
  {
    label: "VR Event Logs",
    path: "/admin/vr-event-logs",
    icon: ScrollText,
    allowedRoles: operatorRoles,
    group: "VR Monitoring",
    disabled: true,
  },
  {
    label: "Documents",
    path: "/admin/documents",
    icon: FileText,
    allowedRoles: operatorRoles,
    group: "Content",
    disabled: true,
  },
  {
    label: "Videos",
    path: "/admin/videos",
    icon: Video,
    allowedRoles: operatorRoles,
    group: "Content",
    disabled: true,
  },
  {
    label: "News",
    path: "/admin/news",
    icon: Newspaper,
    allowedRoles: operatorRoles,
    group: "Content",
    disabled: true,
  },
  {
    label: "AI Knowledge Base",
    path: "/admin/ai-knowledge-base",
    icon: Bot,
    allowedRoles: operatorRoles,
    group: "Content",
    disabled: true,
  },
  {
    label: "Reports",
    path: "/admin/reports",
    icon: BarChart3,
    allowedRoles: allAdminRoles,
    group: "Assessment",
  },
  {
    label: "Completions",
    path: "/admin/completions",
    icon: ClipboardCheck,
    allowedRoles: allAdminRoles,
    group: "Assessment",
  },
  {
    label: "Certificates",
    path: "/admin/certificates",
    icon: Award,
    allowedRoles: allAdminRoles,
    group: "Assessment",
  },
  {
    label: "Settings",
    path: "/admin/settings",
    icon: Settings,
    allowedRoles: ["super_admin"],
    group: "System",
    disabled: true,
  },
  {
    label: "Audit Logs",
    path: "/admin/audit-logs",
    icon: History,
    allowedRoles: operatorRoles,
    group: "System",
  },
  {
    label: "Admin Profile",
    path: "/admin/profile",
    icon: UserCog,
    allowedRoles: allAdminRoles,
    group: "System",
    disabled: true,
  },
];

export function getNavigationForRole(role: AdminRole): AdminNavigationItem[] {
  return adminNavigation.filter((item) => item.allowedRoles.includes(role));
}
