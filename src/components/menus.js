import {
  LayoutDashboard, FilePlus2, FileText, Wallet, UserRound,
  ClipboardList, PackageCheck, Users, Receipt, Banknote,
  ScrollText, ChartNoAxesCombined, Settings, FolderOpen,
} from "lucide-react";

// `soon: true` = page not built yet (shown greyed out in the sidebar).
// When you build a page: remove `soon` and add its <Route> in App.jsx.
export const MENUS = {
  student: [
    { label: "Overview", to: "/student", icon: LayoutDashboard, end: true },
    { label: "New Request", to: "/student/new", icon: FilePlus2, soon: true },
    { label: "My Requests", to: "/student/requests", icon: FileText, soon: true },
    { label: "Payments", to: "/student/payments", icon: Wallet, soon: true },
    { label: "Profile", to: "/student/profile", icon: UserRound, soon: true },
  ],
  registrar: [
    { label: "Overview", to: "/registrar", icon: LayoutDashboard, end: true },
    { label: "Request Queue", to: "/registrar/queue", icon: ClipboardList, soon: true },
    { label: "Release Log", to: "/registrar/releases", icon: PackageCheck, soon: true },
    { label: "Student Records", to: "/registrar/students", icon: FolderOpen, soon: true },
  ],
  cashier: [
    { label: "Overview", to: "/cashier", icon: LayoutDashboard, end: true },
    { label: "Verify Payments", to: "/cashier/verify", icon: Receipt, soon: true },
    { label: "All Payments", to: "/cashier/payments", icon: Banknote, soon: true },
    { label: "Daily Report", to: "/cashier/report", icon: ChartNoAxesCombined, soon: true },
  ],
  admin: [
    { label: "Overview", to: "/admin", icon: LayoutDashboard, end: true },
    { label: "User Management", to: "/admin/users", icon: Users, soon: true },
    { label: "Documents & Fees", to: "/admin/documents", icon: FileText, soon: true },
    { label: "Reports", to: "/admin/reports", icon: ChartNoAxesCombined, soon: true },
    { label: "Audit Logs", to: "/admin/logs", icon: ScrollText, soon: true },
    { label: "Settings", to: "/admin/settings", icon: Settings, soon: true },
  ],
};

export const ROLE_LABEL = {
  student: "Student",
  registrar: "Registrar",
  cashier: "Cashier",
  admin: "Head Admin",
};
