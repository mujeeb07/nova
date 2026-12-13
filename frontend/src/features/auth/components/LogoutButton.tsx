import React, { useState } from "react";
import { LogOut, Loader2 } from "lucide-react";
import { useLogout } from "../hooks/useLogout";
import { useAuthStore } from "../../../store/authStore";
import { roleConfigs, type Role } from "../../../config/roleConfig";

interface LogoutButtonProps {
    role?: Role;
    showLabel?: boolean;
    className?: string;
}

export const LogoutButton: React.FC<LogoutButtonProps> = ({
    role,
    showLabel = false,
    className = "",
}) => {
    const sessionRole = useAuthStore((s) => s.session?.role);
    const { mutate: logout, isPending } = useLogout();
    const [isHovered, setIsHovered] = useState(false);

    const activeRole = role ?? sessionRole ?? "user";
    const theme = roleConfigs[activeRole].theme;

    return (
        <button
            type="button"
            onClick={() => logout(activeRole)}
            disabled={isPending}
            title="Log out"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
                color: isHovered ? theme.primaryHover : undefined,
                backgroundColor: isHovered ? `${theme.primary}12` : undefined, // ~7% tint of role primary color
                outlineColor: theme.ring,
            }}
            className={`inline-flex items-center gap-2 text-slate-500 transition-colors disabled:opacity-50 ${className}`}
        >
            {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" style={{ color: theme.primary }} />
            ) : (
                <LogOut className="w-4 h-4" />
            )}
            {showLabel && (
                <span className="text-xs font-semibold">
                    {isPending ? "Logging out..." : "Log out"}
                </span>
            )}
        </button>
    );
};