import React, { useState } from "react";
import { User } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { roleConfigs, type Role } from "../../config/roleConfig";

interface ProfileAvatarProps {
    src?: string | null;
    name?: string;
    role?: Role;
    size?: "sm" | "md" | "lg";
    className?: string;
}

const SIZE_CLASSES = {
    sm: "w-7 h-7 text-[11px]",
    md: "w-9 h-9 text-xs",
    lg: "w-11 h-11 text-sm",
};

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
    src,
    name,
    role,
    size = "sm",
    className = "",
}) => {
    const session = useAuthStore((s) => s.session);
    const [imgError, setImgError] = useState(false);

    const activeRole = role ?? session?.role ?? "user";
    const displayName = name ?? session?.name ?? "";
    const theme = roleConfigs[activeRole].theme;

    const initials = displayName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");

    if (src && !imgError) {
        return (
            <img
                src={src}
                alt={displayName || "Profile Avatar"}
                onError={() => setImgError(true)}
                className={`${SIZE_CLASSES[size]} rounded-full object-cover border ${className}`}
                style={{ borderColor: `${theme.primary}30` }}
            />
        );
    }

    return (
        <div
            aria-label={displayName || "Profile Avatar"}
            className={`${SIZE_CLASSES[size]} rounded-full flex items-center justify-center font-bold select-none border ${className}`}
            style={{
                backgroundColor: `${theme.primary}15`, // Soft role-themed tint
                color: theme.primary,
                borderColor: `${theme.primary}30`,
            }}
        >
            {initials || <User className="w-3.5 h-3.5" />}
        </div>
    );
};