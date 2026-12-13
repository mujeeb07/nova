import { ChevronDown, LogOut } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useLogout } from "../../features/auth/hooks/useLogout";
import { ProfileAvatar } from "../../features/common_components/ProfileAvatar";

export function UserMenu() {
    const session = useAuthStore((s) => s.session);
    const { mutate: logout, isPending } = useLogout();

    return (
        <div className="relative group">
            <button type="button" className="flex items-center gap-2 cursor-pointer">
                <ProfileAvatar
                    src={session?.profileImage}
                    name={session?.name}
                    role='user'
                    size='md'
                />
                <ChevronDown className="w-3 h-3 text-[#414754] transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
            </button>

            <div className="absolute right-0 top-full pt-2 hidden group-hover:block group-focus-within:block z-50">
                <div className="w-48 bg-white border border-[#E6F2FF] rounded-xl shadow-lg overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#E6F2FF]">
                        <p className="text-xs font-bold text-[#181C23] truncate">
                            {session?.name ?? "Account"}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => logout()}
                        disabled={isPending}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-30 transition-colors disabled:opacity-60"
                    >
                        <LogOut className="w-4 h-4" />
                        {isPending ? "Logging out..." : "Log out"}
                    </button>
                </div>
            </div>
        </div>
    );
}