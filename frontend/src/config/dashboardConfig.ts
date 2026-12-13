import {
    LayoutDashboard, 
    Store, 
    Truck, 
    Users, 
    ShoppingBag, 
    CreditCard, 
    Percent,
    FolderTree, 
    Megaphone, 
    Sparkles, 
    CheckSquare, 
    HelpCircle, 
    FileText,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { roleConfigs } from "./roleConfig";
import type { RoleTheme } from "./roleConfig";

export interface NavItem {
    label: string;
    path: string;
    icon: LucideIcon;
}

export interface DashboardConfig {
    title: string;
    theme: RoleTheme;
    logoutRedirect: string;
    nav: NavItem[];
}

export const dashboardConfigs = {
    admin: {
        title: "ADMIN CONSOLE",
        theme: roleConfigs.admin.theme,
        logoutRedirect: "/admin/login",
        nav: [
            { label: "Overview", path: "/admin/overview", icon: LayoutDashboard },
            { label: "Vendors", path: "/admin/vendors", icon: Store },
            { label: "Delivery Partners", path: "/admin/delivery-partners", icon: Truck },
            { label: "Users", path: "/admin/users", icon: Users },
            { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
            { label: "Settlements", path: "/admin/settlements", icon: CreditCard },
            { label: "Commission", path: "/admin/commission", icon: Percent },
            { label: "Catalog", path: "/admin/catalog", icon: FolderTree },
            { label: "Promotions", path: "/admin/promotions", icon: Megaphone },
            { label: "AI/Notifications", path: "/admin/notifications", icon: Sparkles },
            { label: "Verification Queue", path: "/admin/verification", icon: CheckSquare },
            { label: "Support & Complaints", path: "/admin/support", icon: HelpCircle },
            { label: "Audit Log", path: "/admin/audit-log", icon: FileText },
        ],
    }

} satisfies Record<string, DashboardConfig>;